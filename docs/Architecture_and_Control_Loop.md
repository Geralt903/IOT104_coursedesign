# 智能睡眠温控设备系统架构说明

本文档详细说明了重构后的系统架构、组件间通信方式以及控制循环逻辑，以便于后续开发与维护。

## 1. 整体目录结构

为了实现前后端分离与硬件代码的独立管理，项目目录结构已重构如下：

```text
IOT104_coursedesign/
├── hardware/              # 硬件端代码 (ESP32 C++)
│   └── sketch_may4a/      # Arduino 工程文件
├── backend/               # 后端服务代码 (Python)
│   ├── backend_main.py    # FastAPI 网关服务
│   ├── backend_mqtt_handler.py # MQTT 通信与控制逻辑
│   ├── backend_calculate.py    # 热舒适度计算核心
│   ├── listenall.py       # (调试用) MQTT 全局监听脚本
│   └── pubhotcold.py      # (调试用) 模拟硬件指令发布脚本
├── frontend/              # 前端页面代码 (React) - 待初始化
└── docs/                  # 项目文档
    ├── 交接文档.md
    ├── Sleep_Thermal_Comfort_Model.md
    └── Architecture_and_Control_Loop.md (本文档)
```

## 2. 核心组件与职责

系统由三个主要部分组成，通过网络协议进行解耦通信：

### 2.1 硬件端 (Hardware - ESP32)
*   **职责**：数据采集与物理执行。
*   **行为**：
    *   定期（如每秒）采集 LM35 温度和 AHT20 温湿度。
    *   将传感器数据打包为 JSON。
    *   通过 MQTT 协议将数据发布到 `sleep/device/data`。
    *   订阅 `sleep/device/led` 和 `sleep/device/core_display`，接收后端或前端发来的指令，改变 LED 颜色或点阵屏显示的数字。

### 2.2 后端控制中枢 (Backend - Python FastAPI + MQTT)
*   **职责**：数据桥接、状态计算、自动控制。
*   **组件**：
    *   **`backend_mqtt_handler.py` (数据收集与底层控制)**：
        *   与公网 MQTT Broker 建立长连接。
        *   订阅 `sleep/device/data` 收集实时数据，并缓存历史记录。
        *   **控制循环执行者**：收到数据后，触发控制逻辑，向硬件下发调节指令（即将实现）。
    *   **`backend_calculate.py` (纯计算引擎)**：
        *   实现 Two-Part Model 的复杂公式。
        *   接收传感器数据和用户个性化设置，返回舒适度评分（QL）及对应的状态（I类、II类、偏冷、偏热）。
    *   **`backend_main.py` (Web API 网关)**：
        *   运行 FastAPI Web 服务器。
        *   提供 RESTful API 供前端查询最新数据、历史记录或手动下发控制指令。

### 2.3 前端用户界面 (Frontend - React)
*   **职责**：数据可视化与用户交互。
*   **行为**：
    *   通过 HTTP 请求调用后端 API，展示实时温湿度和舒适度状态。
    *   提供表单收集用户的年龄、性别等个性化设置，并提交给后端。

## 3. 通信与数据流向

系统通信采用 **MQTT + HTTP 混合架构**：

1.  **硬件 -> 后端/前端 (数据上报)**:
    *   ESP32 `[Publish]` -> MQTT Broker -> `[Subscribe]` 后端 `MQTTHandler`
    *   *Payload: JSON (core_temp, back_temp, env_temp, env_wet)*
2.  **前端 -> 后端 (状态查询与设置)**:
    *   React UI `[GET /api/latest]` -> FastAPI -> 内部调用 `MQTTHandler` & `calculate_thermal_comfort` -> 返回 JSON 结果。
    *   React UI `[POST /api/settings]` -> FastAPI -> 更新全局用户设置（即将实现）。
3.  **后端 -> 硬件 (自动/手动控制下发)**:
    *   **自动控制 (闭环)**: 后端 `MQTTHandler` 计算出新状态后 -> `[Publish]` -> MQTT Broker -> `[Subscribe]` ESP32 (LED/点阵屏)。
    *   **手动控制**: 前端 UI `[POST /api/led]` -> FastAPI -> 调用 `MQTTHandler` 发布指令 -> MQTT Broker -> ESP32。

## 4. 自动控制循环 (Control Loop) 规划

为满足“根据舒适度偏差用一个循环去调整空调输出”的需求，后端的 `MQTTHandler` 将实现以下闭环逻辑：

1.  **数据接收触发**：每次收到 `sleep/device/data` 消息时，触发控制计算。
2.  **状态评估**：将最新数据与全局用户设置传入 `backend_calculate.py`，得到当前舒适度类别和具体的热负荷（$L$）数值。
3.  **虚拟空调比例调节策略 (Proportional Control) 与防震荡机制**：
    *   **核心设定**：硬件上的 **8x8 点阵屏在此系统中代表“虚拟空调设定的目标温度”**。
    *   维护一个内部状态变量 `virtual_ac_temp`（初始值设为 26°C，限制在 16°C ~ 32°C 之间）。
    *   **防震荡冷却期 (Cooldown/Debounce)**：由于硬件每秒上传一次数据（1Hz），而物理降温和人体生理响应是缓慢的，系统**绝不能每秒调节温度**。必须引入 **30秒冷却期** 机制：连续两次空调温度调节指令之间，必须至少间隔 30 秒。在冷却期内，即使检测到偏热/偏冷，也不下发调节指令，以模拟真实空调的响应延迟并防止系统震荡。
    *   **偏差计算**：计算当前热负荷 $L$ 超出“可接受舒适区”边界（$L_{limit}$）的比例。
    *   **动态调节（冷却期结束后触发）**：
        *   **热得多 / 冷得多**（超出边界比例 > 1.5 倍）：强力调节，`virtual_ac_temp` 每次跨步 **2°C**。
        *   **热得少 / 冷得少**（超出边界比例在 1 ~ 1.5 倍之间）：微调，`virtual_ac_temp` 每次跨步 **1°C**。
        *   **舒适区内**（未超出边界）：不调节空调温度。
4.  **硬件状态同步下发**：
    *   将更新后的 `virtual_ac_temp` 发布到 `sleep/device/core_display`，让硬件点阵屏实时显示最新的空调设定温度。
    *   根据偏热、偏冷、舒适状态，向 `sleep/device/led` 分别下发 `hot`（红灯）、`cold`（绿灯）、`ok`（黄灯）指令，提供直观的视觉反馈。

---
*文档更新日期：2026-05-26*