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
2.  **状态评估**：将最新数据与全局用户设置传入 `backend_calculate.py`，得到当前舒适度类别（例如：“偏热预警”）。
3.  **虚拟空调调节策略 (PID/阈值调节)**：
    *   维护一个内部状态变量 `virtual_ac_temp`（初始值可设为 26°C）。
    *   如果状态为“偏热预警”：`virtual_ac_temp` 降低（例如 -1°C），并下发 `hot` (红灯) 指令。
    *   如果状态为“偏冷预警”：`virtual_ac_temp` 升高（例如 +1°C），并下发 `cold` (绿灯) 指令。
    *   如果状态为“I类/II类”：保持当前温度，下发 `ok` (黄灯) 指令。
4.  **指令下发**：将更新后的 `virtual_ac_temp` 发布到 `sleep/device/core_display`，由 ESP32 点阵屏显示，模拟空调设定温度的变化。

---
*文档更新日期：2026-05-26*