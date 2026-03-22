# 化学实验记录本 Pro - Vue 3 重构版

ChemLab Notebook Pro - Vue 3 重构版

一个现代化的化学实验记录本应用，支持Markdown编辑、化学结构式绘制、方程式编辑、数据图表等功能。

## 技术栈

- **Vue 3** - 渐进式JavaScript框架
- **Pinia** - 状态管理
- **Vue Router** - 路由管理
- **Vite** - 构建工具
- **Chart.js** - 数据可视化
- **MathJax** - 数学公式渲染
- **marked** - Markdown解析

## 功能特性

### 📝 实验记录管理
- 创建、编辑、删除实验记录
- 自动保存功能
- 回收站机制
- 模板系统

### ✏️ Markdown编辑器
- 实时预览
- 支持LaTeX数学公式
- 支持化学方程式
- 快捷键支持

### 🧪 化学结构式绘制器
- 可视化分子结构绘制
- 支持多种键类型
- 预设常用分子结构
- 分子式/分子量计算
- SMILES导入导出

### ⚗️ 方程式编辑器
- LaTeX格式输入
- 常用化学符号快捷插入
- 预设常用化学方程式

### 📊 数据图表
- 多种图表类型（折线图、柱状图、饼图等）
- 数据系列管理
- 实时预览

### 🔬 实验流程图
- 流程节点绘制
- 玻璃仪器图标
- 连接线绘制

### 📷 OCR识别
- 图片上传识别
- 纸质记录数字化

### 🧮 化学计算器
- 摩尔计算
- 溶液配制计算
- 稀释计算

### 📚 试剂数据库
- 常用试剂信息
- 快速查询

### ☁️ 云同步
- 数据备份
- 多设备同步

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 项目结构

```
chem-lab-notebook-vue3/
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── main.scss      # 全局样式
│   ├── components/
│   │   ├── calculator/        # 计算器组件
│   │   ├── common/            # 通用组件
│   │   ├── layout/            # 布局组件
│   │   ├── modals/            # 模态框组件
│   │   └── reagent/           # 试剂面板组件
│   ├── composables/
│   │   └── useMarkdown.js     # Markdown处理
│   ├── stores/
│   │   ├── experimenter.js    # 实验员状态
│   │   ├── modal.js           # 模态框状态
│   │   ├── notebook.js        # 笔记本状态
│   │   ├── reagent.js         # 试剂状态
│   │   └── toast.js           # 通知状态
│   ├── views/
│   │   └── EditorView.vue     # 编辑器视图
│   ├── App.vue                # 根组件
│   ├── main.js                # 入口文件
│   └── router/
│       └── index.js           # 路由配置
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| Ctrl+B | 粗体 |
| Ctrl+I | 斜体 |
| Ctrl+S | 保存记录 |
| Ctrl+D | 打开结构式编辑器 |
| Tab | 插入缩进 |

## 数据存储

所有数据存储在浏览器的 localStorage 中：

- `chem-notebook-records` - 实验记录
- `chemlab_templates` - 模板
- `chemlab_experimenters` - 实验员信息
- `chemlab_settings` - 设置

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 许可证

MIT License

## 原版信息

本项目是对 chem-lab-notebook-v3.37 的 Vue 3 重构版本，保留了原有功能并进行了现代化改造。
