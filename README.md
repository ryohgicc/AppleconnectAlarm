# OtterLife App Store Connect 提醒扩展

这是一个 Chrome 浏览器扩展，用于在访问 App Store Connect 的 `/apps` 页面时弹出版本发布提醒。

## 功能特点

- 🔔 自动检测 App Store Connect 页面访问
- 📱 支持多个应用版本提醒（OtterLife、生辰、SnapCare）
- 🎯 智能弹窗，避免频繁打扰
- 🎨 美观的界面设计，包含应用图标

## 安装使用

1. 下载或克隆此仓库
2. 打开 Chrome 浏览器，进入 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"，选择项目文件夹
5. 访问 [App Store Connect](https://appstoreconnect.apple.com/apps) 即可看到提醒

## 文件结构

```
├── manifest.json          # 扩展配置文件
├── content.js             # 内容脚本，实现弹窗逻辑
├── otter_icon.png         # 海獭图标
├── birth_icon.png         # 生辰图标
├── snapcare_icon.png      # SnapCare 图标
└── README.md             # 项目说明
```

## 弹窗内容

扩展会在访问 App Store Connect 时显示提醒：
- 🦦 **OtterLife**
- 📅 **生辰**  
- 💊 **SnapCare**

提醒内容："版本过审后发布前记得开版本号控制&更新日志控制！"

## 技术实现

- 使用 Chrome Extension Manifest V3
- 本地存储实现"今天不弹出"功能
- 动态 DOM 创建弹窗界面
- 资源暴露配置确保图标正确加载

## 更新日志

### v1.0.0
- 初始版本发布
- 基础弹窗提醒功能
- 支持多个应用图标显示
- 智能频率控制