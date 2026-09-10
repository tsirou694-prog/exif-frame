# Exif Frame Lite

独立精简入口：`xhs-lite/index.html`。完整版入口继续独立提供浏览器下载。

## 范围

- 画廊留白、侧边留白两种版式；纯白、纯黑两种底色。
- 相机：Sony、Pentax、Canon、Nikon、FUJIFILM、Ricoh。手机：Apple、Xiaomi / REDMI、Huawei、Honor、OPPO、vivo / iQOO、OnePlus、realme、Samsung、Google Pixel、Motorola。原始官方标志来源见根目录 `js/sources.json`。
- REDMI 使用小米官方 Mi 标志，型号行保留 REDMI；Google 使用官网 G 标志。其余型号保留 EXIF 原文，去除重复品牌前缀，不把内部代码猜成商品名。
- Make 与 Model 联合识别：Ricoh GR 与 Ricoh 厂商字段下的 PENTAX 机身分别使用对应标志。新增单色标志随黑白底切换，源图最大边 1024 像素，防止小尺寸官网标志在导出时模糊。
- JPG / PNG 本地读取、EXIF 展示、裁切、可选签名；JPEG 质量固定 92%。
- 所有资源随包，经典外部脚本，无远程字体、HEIC 转换、Worker 或 WASM。
- 保存操作使用 `window.xhs.miniTool.writeTempFile` → `saveImageToPhotosAlbum`，完整 data URI 原样传入。
- 普通浏览器可预览，保存操作会提示在小红书小工具内执行。完整版网站仍提供浏览器下载。

## 校验版本与结果

使用上传页指定的 [minitool-zip-builder 1.6.0](https://fe-static.xhscdn.com/mini-tool/20260831163932/minitool-zip-builder-1.6.0.skill)，已读取 SKILL.md 及全部七份 reference。

- 按目录、资源、能力、JSBridge、JS、CSS、跨端和性能清单人工核对。
- 移除自建 CSP、网页下载回退及 exifr 中未使用的联网读取分支；补齐系统安全区、视口高度及旧版 CSS 写法。
- 四个 JS 文件均通过 ES2017 语法解析；禁用较新 API 的模拟环境可加载。
- 19 个品牌／系列 × 两版式 × 黑白底色共 76 组 Canvas 检查通过，覆盖标志实际像素对比度和标志／文本边界。原六品牌 24 组含真实格式合成 EXIF 的回归检查通过；另用 Ricoh、Samsung、REDMI、Huawei 四个合成 JPEG EXIF 验证识别。完整版新增与关联品牌另完成 60 组渲染检查。
- SDK 模拟覆盖保存成功、临时文件写入失败、相册权限拒绝、SDK 缺失；错误提示和按钮/预览恢复通过，保存数据为原尺寸 JPEG。
- 相册权限被拒绝时不再展示 Native 英文错误；按 iOS、Android 或未知设备给出系统设置路径，返回小红书后可再次点击保存。官方接口没有主动授权或打开系统设置能力，因此仍需用户手动开启权限。
- 桌面浏览器验证了四种组合、完整预览、EXIF 和 1:1 裁切。测试使用合成图片，不上传私人照片。
- 官方 Python 审计器对产物目录和最终 ZIP 执行体积审计。自动审计器仅检查体积，不能替代上述语义核对和运行测试。

本次新增品牌验证使用 Canvas 模拟环境；实际品牌手机拍摄文件仍受照片是否保留 EXIF 影响。

## 包结构

入口引用带内容哈希的脚本文件名，避免网站更新后复用旧脚本缓存。

压缩 `xhs-lite/` 的内容，ZIP 根目录直接包含 `index.html` 和 `js/`，不包含文档、测试、配置、源映射或外层目录。

## 未实测范围

**Android 8.1 / Chrome 61 JS 与 CSS 兼容性未实测；小红书真机兼容性与性能未实测。** 当前结论来自静态检查、现代桌面浏览器和 SDK 模拟，不表示平台审核通过。

上传后仍需在实际容器确认：系统选图是否保留 EXIF、相册授权成功/拒绝、软键盘和安全区、设备大图内存限制。无法生成超大画布时提示错误，不静默降低导出分辨率。
