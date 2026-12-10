# 假刻 · 中国法定节假日倒计时神器

> 极致性能、零重绘抖动的 **中国法定节假日实时倒计时与年假拼假神器**。内置 2025–2028 放假与调休补班数据，支持 120Hz 丝滑滚轮时钟、打工人脉搏倒计时、智能拼假攻略、全年调休日历、沉浸全屏时钟、1920×1080 高清分享海报及 `.ics` 日历一键导出。

---

## 界面预览

### 宣纸明昼 · 主倒计时舞台与每日脉搏
![假刻主界面 - 宣纸明昼模式](docs/screenshots/hero-light.svg)

### 墨砚静夜 · 沉浸全屏桌面时钟模式（快捷键 `F`）
![假刻沉浸全屏模式 - 墨砚静夜](docs/screenshots/hero-dark.svg)

### 智能年假拼假计算器 & 全年调休日历
![拼假攻略与全年调休日历](docs/screenshots/planner-calendar.svg)

---

## 核心特性

### 1. 极致性能 · 60/120fps 零抖动倒计时引擎
- **零每帧 React 重渲染**：倒计时核心（`OdometerClock`）使用独立的 `requestAnimationFrame` 驱动，毫秒流与秒级进度条直接通过 DOM Ref 与 GPU `scaleX` 更新；React 仅在跨秒边界触发一次最小粒度状态同步。
- **GPU 合成层滚轮数字**：数字翻滚动画采用纯 `transform: translate3d(0, -n%, 0)` 与 `cubic-bezier(0.16, 1, 0.3, 1)` 缓动，零 Layout Reflow，支持 `prefers-reduced-motion` 无障碍降级。
- **全等宽数字排版**：强制 `font-variant-numeric: tabular-nums` + `JetBrains Mono`，高频刷新时数字纹丝不动。
- **强制北京时间（UTC+8）校准**：无论设备身处何地，节假日边界、今日高亮与下班倒计时均严格按 `Asia/Shanghai` 计算。

### 2. 2025–2028 完整法定节假日与调休数据库
- **2025 / 2026**：依据国务院办公厅正式放假通知（含 2024 年底修订后的 13 天法定节假日新规，春节含除夕、五一法定 2 天）。
- **2027 / 2028**：结合国家法定放假办法与农历节气推演，方便提前规划跨年与长途旅行。
- 支持年份切换、筛选（全部 / 尚未结束 / 免调休 / 含调休补班）、实时关键词搜索与一键锁定任意节假日为主倒计时目标。

### 3. 打工人脉搏（可自定义，本地持久化）
- **下班倒计时**：支持自定义每日下班时间（如 `17:30` / `18:00` / `18:30` / `19:00`），自动识别周末、法定假日与调休补班日。
- **下个休息日倒计时**：精准计算距离下一个周末或法定假期的实时剩余时间。
- **发薪日倒计时**：自定义每月发薪日期（1–31 日，自动处理大小月）。
- **年度进度 & 余假统计**：实时显示当年时间流逝百分比与年内剩余法定休假天数。

### 4. 智能年假拼假计算器 & 全年调休日历
- 内置每个节假日的**最优拼假方案**与性价比倍率（例如「请 1 天连休 10 天 · 性价比 10.0×」），可视化展示逐日 `休 / 拼 / 周` 连休链。
- 勾选拼假方案后，自动扣减年假预算、实时在 **12 个月全景日历** 中标注「拼」字，并支持一键同步写入导出的 `.ics` 日历。
- 全年日历采用 `O(1)` 哈希查表，支持「全年 12 月 / 仅看含假月份」切换与点击任意日期查看详情。

### 5. 一键导出 `.ics` 日历 & 高清分享海报
- **RFC 5545 标准 `.ics` 导出**：一键生成包含全年法定假日、调休补班闹钟提醒、以及已选拼假年假的标准日历文件，直接导入 Apple 日历、Google Calendar、Outlook、华为/小米系统日历。
- **1920×1080 高清分享海报**：纯本地 HTML5 Canvas 实时渲染明/暗双主题极简山水倒计时海报，支持一键下载 PNG 与复制分享文案。

---

## 键盘快捷键

| 快捷键 | 功能 |
| :--- | :--- |
| `F` | 开启 / 退出沉浸全屏时钟模式 |
| `T` | 快速切换 宣纸明昼 / 墨砚静夜 主题 |
| `←` / `→` | 切换上一个 / 下一个节假日倒计时 |
| `Esc` | 退出全屏模式或关闭海报弹窗 |

---

## 技术栈

- **框架**：React 19 + TypeScript 5/7 + Vite 8
- **样式**：Tailwind CSS v4（原生 `@custom-variant dark` 零闪屏明暗双主题）
- **图标**：Lucide React
- **核心模块**：纯客户端零后端依赖，所有偏好与拼假方案持久化于 `localStorage`

## 目录结构

```text
├── docs/
│   └── screenshots/              # README 高清矢量预览图
├── src/
│   ├── assets/images/            # 极简水墨山岚明暗背景图
│   ├── components/
│   │   ├── OdometerClock.tsx     # rAF + GPU 合成层零抖动滚轮倒计时引擎
│   │   ├── WorkPulseBar.tsx      # 下班 / 周末 / 发薪日 / 年度进度条
│   │   ├── HolidayListSection.tsx# 2025–2028 法定节假日全览与筛选表
│   │   ├── BridgeLeavePlanner.tsx# 智能年假拼假计算器
│   │   ├── YearlyCalendar.tsx    # 全年 12 月放假与调休日历矩阵
│   │   ├── ZenFullscreenOverlay.tsx # 沉浸全屏桌面时钟
│   │   └── SharePosterModal.tsx  # 1920×1080 Canvas 分享海报弹窗
│   ├── data/
│   │   └── holidays.ts           # 2025–2028 节假日数据与 UTC+8 时间工具
│   ├── utils/
│   │   ├── icsExport.ts          # RFC 5545 .ics 日历文件生成器
│   │   └── posterGenerator.ts    # 高清 Retina Canvas 海报渲染器
│   ├── App.tsx                   # 主应用布局与全局快捷键
│   └── index.css                 # Tailwind v4 与合成层动画样式
├── index.html
└── package.json
```

---

## 本地运行与构建

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认端口 3000）
npm run dev

# 3. 生产环境构建
npm run build
```

## 推送到 GitHub

在本地初始化仓库并推送到你的 GitHub 仓库：

```bash
git init
git add .
git commit -m "feat: 初始化假刻中国法定节假日倒计时神器与完整文档"
git branch -M main
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

---

## License

Apache-2.0
