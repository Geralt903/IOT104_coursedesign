# 睡眠热舒适度监测控制系统 - 前端模块 (Sleep Thermal Comfort Dashboard)

这是基于 IOT104 课程设计开发的“睡眠热舒适度微环境监控与自主控制系统”的前端 Dashboard 模块。旨在为用户提供极简、直观、沉浸式的实时微环境与生理数据可视化体验。

## ✨ 核心特性

- **现代移动端优先设计**：采用类似 Gentler Streak 的极简风格和毛玻璃 UI (Glassmorphism)，配合流畅的微动画和 iOS 风格的交互体验。
- **实时热舒适度可视化 (Comfort Chart)**：
  - 基于 Recharts 构建全屏宽度的无边框动态折线图。
  - 基于用户的身高体重动态计算并展示双层舒适带：“最佳舒适带 (Optimal Zone)”和“可接受舒适带 (Acceptable Zone)”。
  - 自带滑动时间轴与实时数据流刷新机制。
- **全局国际化 (i18n) 支持**：原生内置 Context API 实现的中英文 (EN/ZH) 无缝热切换。
- **原生级多级设置菜单**：高度定制的底层弹出式 (Bottom-Sheet) 设置面板，支持多层级无缝平滑切换，以及基于弹出选择器的细粒度个人生理数据配置。

## 🛠 技术栈

- **核心框架**: React 18, Vite 5
- **样式引擎**: Tailwind CSS v3 (采用自定义主题令牌与配色体系)
- **数据可视化**: Recharts
- **图标库**: Lucide React
- **网络请求**: Axios

## 🚀 快速启动

### 1. 安装依赖
```bash
npm install
```

### 2. 启动开发服务器
```bash
npm run dev
```

### 3. 构建生产环境版本
```bash
npm run build
```

## 📁 目录结构

```text
src/
├── assets/        # 静态资源文件
├── components/    # 核心 UI 组件
│   ├── ComfortChart.jsx      # 实时热舒适度可视化折线图
│   ├── DataGrid.jsx          # 传感器环境数据展示网格
│   ├── Header.jsx            # 顶部欢迎语及头像区域
│   └── UserSettingsModal.jsx # 底部弹出的多级设置表单与配置中心
├── contexts/      # React Context 状态管理
│   └── LanguageContext.jsx   # 国际化多语言全局上下文
├── locales/       # i18n 语言包
│   ├── en.js                 # 英文翻译字典
│   └── zh.js                 # 简体中文翻译字典
├── services/      # 后端 API 接口封装
│   └── api.js                # 基于 Axios 的统一请求实例
├── App.jsx        # 主页面布局与前端状态控制 (含真实后端轮询逻辑)
├── index.css      # Tailwind 全局入口与自定义 CSS 变量
└── main.jsx       # React 应用入口
```

## 🔌 API 交互与物理闭环

目前前端已与后端的 FastAPI 服务完全打通，实现了真实物理环境数据的闭环控制展示：
1. **真实数据轮询**：前端 `App.jsx` 会在“系统运行”状态下，定期向后端的 `/api/comfort` 接口拉取最新的传感器与热负荷计算结果。
2. **动态参数调控**：用户在设置菜单中调整的所有生理与环境参数（身高、体重、睡眠姿势、被子厚度等）都会被实时打包并作为 Query 参数发送给后端，实时参与核心热力学方程计算。
3. **接口配置**：如需更改后端的部署 IP 和端口，请直接修改 `src/services/api.js` 中的 `baseURL` 配置（当前默认指向 `http://127.0.0.1:8000`）。
