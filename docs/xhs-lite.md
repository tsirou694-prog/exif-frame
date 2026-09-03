# Exif Frame Lite

独立精简入口：`xhs-lite/index.html`。完整版入口及资源保持原样。

## 范围

- 画廊留白、侧边留白两种版式；纯白、纯黑两种底色。
- Apple、Sony、Pentax、Canon、Nikon、FUJIFILM 官方标志；来源见根目录 `js/sources.json`。
- JPG / PNG 本地读取、EXIF 展示、裁切、可选签名；JPEG 质量固定 92%。
- 所有资源随包，经典外部脚本，无远程字体、HEIC 转换、Worker 或 WASM。
- 保存操作使用 `window.xhs.miniTool.writeTempFile` → `saveImageToPhotosAlbum`，完整 data URI 原样传入。
- 普通浏览器可预览，保存操作会提示在小红书小工具内执行。完整版网站仍提供浏览器下载。

## 校验版本与结果

使用上传页指定的 [minitool-zip-builder 1.6.0](https://fe-static.xhscdn.com/mini-tool/20260831163932/minitool-zip-builder-1.6.0.skill)，已读取 SKILL.md 及全部七份 reference。

- 按目录、资源、能力、JSBridge、JS、CSS、跨端和性能清单人工核对。
- 移除自建 CSP、网页下载回退及 exifr 中未使用的联网读取分支；补齐系统安全区、视口高度及旧版 CSS 写法。
- 四个 JS 文件均通过 ES2017 语法解析；禁用较新 API 的模拟环境可加载。
- 六品牌 × 两版式 × 黑白底色共 24 组 Canvas 检查通过，含真实格式的合成 EXIF、标志/文本边界、整图比例及背景色。
- SDK 模拟覆盖保存成功、临时文件写入失败、相册权限拒绝、SDK 缺失；错误提示和按钮/预览恢复通过，保存数据为原尺寸 JPEG。
- 桌面浏览器验证了四种组合、完整预览、EXIF 和 1:1 裁切。测试使用合成图片，不上传私人照片。
- 官方 Python 审计器对产物目录和最终 ZIP 执行体积审计。自动审计器仅检查体积，不能替代上述语义核对和运行测试。

## 包结构

压缩 `xhs-lite/` 的内容，ZIP 根目录直接包含 `index.html` 和 `js/`，不包含文档、测试、配置、源映射或外层目录。

## 未实测范围

**Android 8.1 / Chrome 61 JS 与 CSS 兼容性未实测；小红书真机兼容性与性能未实测。** 当前结论来自静态检查、现代桌面浏览器和 SDK 模拟，不表示平台审核通过。

上传后仍需在实际容器确认：系统选图是否保留 EXIF、相册授权成功/拒绝、软键盘和安全区、设备大图内存限制。无法生成超大画布时提示错误，不静默降低导出分辨率。
