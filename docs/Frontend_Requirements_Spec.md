# 前端需求与设计规范 (Frontend Requirements & Design Spec)

本文档记录了智能睡眠温控系统（IOT104）前端应用的核心需求、UI/UX 设计规范以及数据交互逻辑。

## 1. 技术栈选型
*   **核心框架**: React + Vite (构建极速的现代单页应用)
*   **CSS 框架**: Tailwind CSS v3 (实现高效的原子化样式与圆角卡片风)
*   **图表库**: Recharts (实现带有静态边界的实时平滑曲线图)
*   **网络请求**: Axios (与 FastAPI 后端进行 HTTP 通信)

## 2. UI / UX 设计语言
本项目前端抛弃传统的“工业仪表盘”风格，全面拥抱类似 **Gentler Streak** 的现代健康 App 风格：
*   **核心理念**: 柔和、友好、非压力 (Soft, Friendly, Stress-free)。
*   **布局策略**: Mobile-First 响应式布局。在 PC 浏览器上采用窄屏居中（类似手机模拟器）显示，确保高专注度与精致感。
*   **视觉元素**:
    *   **超大圆角 (Large Border Radius)**：所有卡片、按钮使用大圆角（如 `rounded-3xl`）。
    *   **低饱和度色彩 (Low-saturation Colors)**：避免刺眼的纯红纯绿。使用马卡龙色系（薄荷绿代表舒适，浅桃红代表偏热，淡冰蓝代表偏冷）。
    *   **微阴影与留白 (Shadow & Whitespace)**：卡片之间保持充分留白，使用轻微的阴影（`shadow-sm`）营造层次感。

## 3. 核心视图与功能模块

整个 App 采用**单页面架构 (SPA)**，自上而下呈现内容。用户设置通过右上角的悬浮图标触发，不进行页面跳转。

### 3.1 顶部视觉与状态 (Hero & Header)
*   **用户设置入口**：右上角固定一个**悬浮的圆形头像图标**（使用 Lucide-React 的 `User` 图标）。点击后弹出设置面板（Modal 或 Drawer），用于填写身高、体重、睡姿等参数。
*   **主视觉图 (Hero Image)**：页面最顶端放置一张柔和的插画（如一张温馨的床或一个安睡的小人），定下整个 App 友好的基调。
*   **状态标语 (Header)**：紧接在图片下方，用大字号友好问候语显示当前状态（例如：“嗨！当前睡眠环境完美”）。
*   **核心状态区**: 
    *   将**“舒适度状态”**放在视觉最中心。
    *   显示当前虚拟空调的设定温度（如 26°C）。
*   **空状态 (Empty State)**：当后端无数据（未按下硬件启动按钮）时，提示“请在硬件设备上按下启动按钮开始睡眠监测”。

### 3.2 历史图表区 (Comfort History Chart)
*   紧跟在状态区之后。
*   **静态舒适带 (Static Comfort Band)**：
    *   Y 轴为热负荷 ($L$)。
    *   使用 Recharts 的 `ReferenceArea` 画出一条**笔直的、平行的**绿色背景带，代表用户的生理舒适阈值（$\pm L_{limit}$）。
*   **动态曲线 (Organic Line)**：
    *   代表实时 $L$ 值的黑色折线，使用平滑插值 (`type="monotone"`) 渲染。
    *   **微波动处理 (Micro-fluctuations)**：为防止睡眠平稳时出现死板的直线，前端在渲染前可注入极微小的随机底噪（如 $\pm 0.05$），使其呈现“呼吸感”和生命力，且不影响实际控制阈值。
*   **交互意义**：用户可直观看到黑色曲线在绿色带子内波动，一旦曲线突破上下边界，空调即介入调节，随后曲线回落至安全带内。

### 3.3 数据卡片区 (Data Grid)
*   位于页面最下方。
*   **数据网格 (Data Grid)**：使用 2x2 的圆角小卡片，展示实时数值：
    *   环境温度
    *   环境湿度
    *   核心体温
    *   背部温度

### 3.4 用户设置弹窗 (User Settings Modal)
*   由右上角头像点击唤出。
*   **生理参数表单**：
    *   身高 (Height)
    *   体重 (Weight)
    *   性别 (Gender)
*   **环境偏好表单**：
    *   睡姿 (Posture)
    *   床垫类型 (Mattress)
    *   被子厚度 (Quilt)
*   **数据流转**：用户修改后保存，弹窗关闭，前端将数据提交给后端，后端将其纳入下一次舒适度计算与自动控制循环。

## 4. 后续开发操作指南
1.  进入项目根目录：`cd IOT104_coursedesign`
2.  创建 Vite+React 项目：`npm create vite@latest frontend -- --template react`
3.  进入前端目录并安装依赖：`cd frontend && npm install`
4.  安装 Tailwind CSS 及图表库：`npm install -D tailwindcss postcss autoprefixer`，`npx tailwindcss init -p`，`npm install recharts axios`
5.  按照本设计规范进行组件开发。