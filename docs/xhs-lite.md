# Exif Frame Lite

独立精简入口：`xhs-lite/index.html`。完整版入口及资源保持原样。

## 范围

- 画廊留白、侧边留白两种版式；纯白、纯黑两种底色。
- Apple、Sony、Pentax、Canon、Nikon、FUJIFILM 官方标志；来源见根目录 `js/sources.json`。
- JPG / PNG 本地读取、EXIF 展示、裁切、可选签名；JPEG 质量固定 92%。
- 外部本地脚本，无远程字体或资源依赖，无 HEIC 转换、Worker、WASM。
- 小红书环境使用注入的 `window.xhs.miniTool` 写入临时文件并保存相册。普通浏览器入口用于预览和下载。

## 当前验证与边界

按 2026-09-01 更新的[小工具容器能力清单](https://fe-video-qc.xhscdn.com/fe-platform-file/104101b8324ihuc967a06277180ac7t8006ptl0fm199r4.html)适配。实现目标为 ES2017 / Chrome 61；语法和模拟测试不能替代实际 Android 8.1 / 小红书容器测试。

正式提交前，必须取得小红书上传页「第一步：调整为符合小红书规范的代码格式」的完整改写口令，按其中指定版本的 Skill 继续校验、修复、打包。此目录目前是可审阅源码，尚未通过该官方流程。

实际容器仍需验证：系统选图是否保留 EXIF、相册授权成功/拒绝、设备大图内存限制、黑白 Logo 与整图预览。官方口令也将决定浏览器下载回退是否保留在提交包中。
