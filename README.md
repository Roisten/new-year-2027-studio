# 2027 跨年卡片工坊（New Year 2027 Studio）

克制、干净、有呼吸感的纯扁平矢量 SVG 跨年卡片生成器。纯前端 Vue 3 + TypeScript + Vite 构建，零后端与重型导出依赖，支持移动端（含微信内置浏览器长按保存）与桌面端导出 **3:4 竖版 `1080×1440` 高清 PNG**。

## 核心特点

- **克制扁平矢量美学**：无 3D 金属浮雕字、无霓虹光污染、无赛博朋克噪声，保持充足留白与像素级对齐。
- **顶部实时跨年倒计时**：等宽数字实时倒数至 `2027-01-01 00:00:00`，零点后自动切换为「2027 已开启」。
- **共享输入状态**：切换模板自动保留昵称、城市预设、2026 关键词与 2027 寄语（内置 10 条克制温暖短句可随机切换）。
- **6 座城市矢量天际线与坐标**：杭州（雷峰塔 / 大金球 / 杭州之门 / 莲花碗）、上海（东方明珠 / 金茂 / 环球金融中心 / 上海中心）、北京（天坛祈年殿 / 央视大楼 / 中国尊）、成都（安顺廊桥 / 天府熊猫塔 / 金融城双子塔）、深圳（春笋 / 平安金融中心 / 京基 100 / 地王大厦）、通用海滨（灯塔 / 跨海斜拉桥 / 帆船 / 摩天轮）。
- **零依赖高清导出与微信适配**：直接将自包含 SVG 克隆定格并按 3x 分辨率（`1080×1440`）绘制到 Canvas 导出 PNG。点击「生成高清图」后弹出居中预览弹窗，提示「长按下方图片保存到相册」，桌面端同时提供直接下载按钮。

## 三套卡片模板（`src/components/cards/`）

1. **`MiniSkylineCard.vue`（微缩夜景状态卡）**
   - 深空炭黑底色 `#121318`，居中深灰磨砂圆角卡片与晶体霜纹。
   - 卡片顶部边缘呈现城市扁平天际线、缓慢起伏的薄积雪、低饱和多色小烟花、`2027` 矢量年份与零点小钟表。
   - 交互：点击夜空任意位置绽放小烟花；支持切换「飘雪 / 桂花 / 关闭」。
2. **`WindowNightCard.vue`（跨年夜的一扇窗）**
   - 深靛蓝底色 `#131728`，极简圆角窗框内描绘弯月、星点、远景城市剪影与柔和烟花；窗台放置可开关暖光台灯与冒着动态热气的茶杯。
   - 交互：点击台灯开关暖黄光晕；点击窗外夜空放烟花；支持切换「初雪 / 流星 / 静夜」。
3. **`TimeReceiptCard.vue`（2027 时间回执单）**
   - 暖米白微纹理纸张 `#f3efe6`，炭黑文字 `#1c1c1e`，朱砂红 `#c93b2b` 点缀；上下锯齿边缘回执单，瑞士网格虚线排版，基于昵称哈希生成的确定性矢量条形码与微倾斜圆形印章「2027 已启程」。
   - 交互：点击「重新打印回执」，模拟热敏纸自顶部滑出并弹性盖上朱砂红印章。

## 目录结构

```text
src/
├── components/
│   ├── cards/
│   │   ├── MiniSkylineCard.vue
│   │   ├── WindowNightCard.vue
│   │   └── TimeReceiptCard.vue
│   ├── ControlPanel.vue
│   ├── ExportModal.vue
│   └── TopBar.vue
├── data/
│   ├── cities.ts
│   └── quotes.ts
├── styles/
│   └── main.css
├── types/
│   └── card.ts
├── utils/
│   ├── exportImage.ts
│   └── textWrap.ts
├── App.vue
└── main.ts
```

## 本地开发与构建

```bash
npm install
npm run dev      # 本地开发预览
npm run build    # TypeScript 检查 + 生产环境静态构建（输出至 dist/）
npm run preview  # 本地预览生产构建结果
```

`vite.config.ts` 已配置 `base: process.env.VITE_BASE || './'`，可将 `dist/` 直接部署至 GitHub Pages、Cloudflare Pages、Vercel 或任意静态托管服务；如需部署到子路径 `/app/`，执行 `VITE_BASE=/app/ npm run build`。

## 部署到 1Panel / OpenResty（子路径 `/app/`）

1. **一键下载并解压预构建包**（在 Oracle 服务器终端或 1Panel「主机 → 终端」执行，无需安装 Node.js）：

```bash
curl -fsSL https://raw.githubusercontent.com/Roisten/new-year-2027-studio/main/deploy/deploy-1panel.sh | sudo bash
```

脚本会自动探测 1Panel OpenResty 容器挂载的 `/www` 宿主机路径，将最新的 Release 产物部署到 `<www>/sites/khyron.cn/app/`，并打印匹配容器内路径的 OpenResty 配置。可通过环境变量覆盖默认值：`SITE_DOMAIN`、`DEPLOY_DIR`、`RELEASE_URL`。

2. **在 1Panel 添加 OpenResty 路由**：

打开 **1Panel → 网站 → `khyron.cn` → 配置 → 配置文件**，将 [deploy/openresty-khyron-app.conf](deploy/openresty-khyron-app.conf) 中的三段 `location` 粘贴到 `server { ... }` 块内（建议放在 `include /www/sites/khyron.cn/proxy/*.conf;` 之前），保存重载后访问 `https://khyron.cn/app/`。

3. **可选：GitHub Actions 自动部署**

仓库已提供 [`.github/workflows/deploy-oracle.yml`](.github/workflows/deploy-oracle.yml)。如需后续推送自动同步到 Oracle，在仓库 `Settings → Secrets and variables → Actions` 中添加：

- Secrets：`ORACLE_HOST`、`ORACLE_USER`、`ORACLE_SSH_KEY`（以及可选 `ORACLE_PORT`、`ORACLE_DEPLOY_PATH`）
- Repository Variable：`ENABLE_ORACLE_DEPLOY=true`

