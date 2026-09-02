# Exif Frame · 照片水印

纯前端照片水印工具，支持胶片、渐变叠加、拍立得、四边留白、品牌上置、参数分列、画廊留白、侧边留白八种样式，自动识别相机品牌配色。

**特性**
- 纯本地运行，照片不上传任何服务器
- 支持 JPG / HEIC / PNG / TIFF
- 自动识别 EXIF 信息（相机、镜头、快门、光圈、ISO、焦距、日期）
- 品牌色彩化排版（Canon / Nikon / Sony / Fujifilm / Leica 等 15 个品牌）
- 自定义签名文字
- 偏好设置自动保存
- Canon / Nikon / Sony / Pentax / Apple / Fujifilm 使用 `js/brand-logos.js` 内嵌的官方 SVG 数据；Apple、Sony、Pentax 按主题使用黑白单色，Canon 在对比度足够时使用红色否则切换黑白，Nikon 保留黄色方形标识并加细外框，Fujifilm 保留官方红色切口并按主题切换字形黑白。来源记录见 `js/sources.json`，仅记录来源，不代表授权。

## 本地运行

直接用浏览器打开 `index.html` 即可，无需任何构建步骤。

## 部署

推送到 GitHub 后，在仓库 Settings → Pages → Source 选择 `main` 分支根目录，保存即可。
