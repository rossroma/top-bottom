# 从夯到拉 - Tier List 排名工具

一个简洁高效的 Tier List 排名工具，支持拖拽排序、图片上传、暗黑模式和导出图片功能。

## 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/rossroma/top-bottom)

## 功能特性

- 🎯 **拖拽排序** - 支持跨等级自由拖拽排序
- 📷 **图片上传** - 支持批量上传图片到待排区
- 🌓 **暗黑模式** - 自动适配系统主题，支持手动切换
- 📤 **导出图片** - 一键导出排名结果为 PNG 图片
- 📱 **响应式布局** - 图片自适应屏幕高度，全屏展示

## 技术栈

- **框架**: Next.js 14
- **拖拽**: @dnd-kit
- **样式**: Tailwind CSS
- **主题**: next-themes
- **导出**: html2canvas

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 使用说明

1. 点击「选择图片」上传需要排名的图片
2. 从待排区拖拽图片到对应的等级行
3. 在同一行内拖拽可调整顺序
4. 点击「导出图片」保存排名结果

## License

MIT
