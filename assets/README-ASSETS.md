# DeanX 理财 · 位图替换指南

当前 `assets/bitmaps/*.svg` 是香槟金调的“设计型占位”，界面不替换也能成立。用 AI 生图导出后，**保持文件名不变**，存为 `.webp`（或 `.png`），再把 `index.html` / `assets/js/app.js` 里对应的 `.svg` 后缀改掉即可。

桌面预览时，左侧 Demo 栏底部「位图标注」开关会在每个位图位置显示文件名，方便对位。

## 视觉基调

- 主色：香槟金 `#C9A86A`（浅 `#E8D6AC` / 深 `#8F6E35`），辅以墨黑 `#2B2620`、象牙白 `#F6F3ED`、暖灰
- 气质：年轻、轻奢、留白多；不要土豪金箔、不要亮黄、不要紫粉霓虹
- 所有位图**不含可读文字、Logo、人脸、真实钞票**

## 风格分流

| 类型 | 风格 | 文件 |
|------|------|------|
| 背景 / 纹理 / 装饰 | 抽象光影与材质 | `bg-home-wash` `wm-paper` `share-ticket-ornament` `brief-ch2` `brief-ch4` |
| 封面 / 章节 / 空态 | 扁平柔和插画 | `cover-strategy-*` `cover-theme-*` `brief-ch1` `brief-ch3` `illu-*` |

## 规格

| 文件 | 像素 | 出现位置 | 构图要点 |
|------|------|----------|----------|
| `bg-home-wash` | 1170×1500 | 首页财富年轮背后 | 中间偏上要“空”，给年轮留位；整体很淡，会叠白色渐隐 |
| `wm-paper` | 600×600 可平铺 | 卡片纹理、分享卡 | 极低对比纸纹，会以 15–20% 透明度叠加 |
| `share-ticket-ornament` | 800×400 透明底 | 分享卡右下角 | 金色细线/印章感装饰 |
| `cover-strategy-steady` | 1200×750 | 发现页轮播、组合详情头图 | 稳健：地平线、拱门、平静 |
| `cover-strategy-growth` | 1200×750 | 同上 | 成长：上升、阶梯、山脊 |
| `cover-strategy-global` | 1200×750 | 同上 | 全球：星球、轨道、经纬 |
| `cover-strategy-cash` | 1200×750 | 同上 | 现金+：硬币、水流、轻盈 |
| `cover-theme-gold` / `dividend` / `tech` / `global` | 800×800 | 发现页主题方块 | 黄金 / 红利 / 科技 / 全球 |
| `brief-ch1`–`ch4` | 1170×1100 | 财富简报四个章节上半屏 | 下 30% 会被渐变盖住，主体放上半 |
| `illu-empty-msg` | 800×600 透明底 | 消息空态 | 留白多、单主体 |
| `illu-about` | 1000×600 | 关于页头图 | 品牌抽象意象 |

导出建议：WebP 质量 82–88；画面主体避开边缘 8%（会被圆角裁切）。

## 提示词方向

- 背景：`soft abstract champagne gold light wash, ivory paper, airy, minimal, no text, no people, top area mostly empty`
- 封面：`flat soft illustration, young affluent finance, champagne gold and ink black palette, ivory background, generous negative space, {theme}`
- 纸纹：`seamless subtle paper fiber texture, warm ivory, very low contrast`
