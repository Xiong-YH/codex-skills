# 有些批评，值得专门花钱买

[播放当前实时白模](visual-whitebox-v1/逐镜试看.html) · [下载本版 MP4](exports/有些批评，值得专门花钱买-动作与字幕版.mp4) · [此前导出的 MP4](visual-whitebox-v1/visual-whitebox.mp4) · [分镜脚本](分镜脚本.md) · [视频文案](whitebox-r3/原稿.md)

此版保留原稿、13 镜和 3 分 32 秒的时长。人物演出观察、开口和收手的动作。过程图追踪错误究竟卡在哪一步，三处研究各自按原稿的比较条件呈现。44 组原文字幕独立排在画面下方。实时预览在纸签落位、分数锁定和断口复试时安排重音，字幕按句意分为普通、暖金和暖金加下划线三档。

[镜头与文案时间](visual-whitebox-v1/storyboard.json)与[场景绘制](visual-whitebox-v1/stage.mjs)、[柔边字幕绘制](visual-whitebox-v1/captions.mjs)共同驱动实时预览。本版复用 R3 项目中两张人物姿态图。在可解析 `@napi-rs/canvas`、可调用 FFmpeg 的 Node 环境下，进入 `visual-whitebox-v1/`，运行 `node review.cjs` 更新离线预览页。`node build.cjs` 使用 Node Canvas 渲染。要重建本次发布的「动作与字幕版」，在同一目录运行 `node export-preview.cjs`。该脚本通过 `playwright-core` 从预览逐帧编码，将带章节的 MP4 写到 `.tmp/preview-export.mp4`。可用 `WHITEBOX_CHROMIUM` 选择本机 Chromium。

[第 2 镜 · 迷你人物版](review/shot-02-hesitation/第2镜-迷你人物版.mp4) · 18 秒。沿用原片两位像素人物，演出圈错、递纸、伸手和收回。可用 `node review/shot-02-hesitation/render.cjs --mini` 在上述渲染环境重建。

[第 2 镜独立试片《推到一半的纸》](review/shot-02-hesitation/第2镜-推到一半的纸.mp4) · 18 秒。保留第 2 镜的三句原稿，试演圈错、递纸、停住和回收。

## 前版 · 文字节奏试读

[播放纯文字动态白模](text-whitebox-v1/text-whitebox.mp4) · [逐句停留时间](text-whitebox-v1/逐句停留时间.md) · [逐镜工作台](text-whitebox-v1/script-creator.html)

13 镜，3 分 32 秒。44 组文字按[文字试读稿](text-whitebox-v1/分镜脚本.md)显现。第 3、7、9 镜把先出现的研究结果留在屏上，供两组对照阅读。第 6 镜把“尤其值钱的是那个‘先’字”单独留一屏。

本版在 `text-whitebox-v1/` 构建。[排字与时序](text-whitebox-v1/排字.json)的每行依次记录入场秒数、撤下秒数、横坐标、首行中心高度、字号和原文。时间相对镜头起点，坐标与字号按 960 × 540 设计。`|` 表示换行，双星号表示加重。在能解析 `@napi-rs/canvas` 的 Node 环境中运行 `node build.cjs`，使用 FFmpeg 生成带镜头章节的 MP4，并写出同次导演工作台和时间表。可用 `WHITEBOX_CJK_FONT` 指定本机中文字体。

## 前版 R3 · 无口播像素白模 · 1 分 35 秒

[播放 R3](whitebox-r3/exports/paid-critique-r3.mp4) · [换码复试 · 10 秒新旧同屏](whitebox-r3/exports/换码复试-新旧同屏.mp4) · [逐镜导演工作台](whitebox-r3/script-creator.html) · [本版工程](whitebox-r3/README.md)

## R2 · 1 分 44 秒

[播放 R2 视频](whitebox-r2/exports/paid-critique-r2.mp4) · [R2 导演工作台](whitebox-r2/script-creator.html) · [R2 制作工程](whitebox-r2/README.md)

## 旧版 · 普通话旁白与滚珠轨道

[播放动态白模](exports/paid-critique-whitebox.mp4) · [逐镜审看](逐镜审看.html) · [原稿字幕](exports/原稿字幕.srt)

第一版为 16∶9 横屏，14 个镜头，24 fps，共 4366 帧。普通话合成旁白按原稿试读。纸面上的滚珠轨道、杯子和红铅笔用来试演镜头。研究出处在逐镜审看页底部。

## 继续调整

- [分镜源稿](src/分镜.txt)包含旁白与镜头意图。一行对应一次换字幕。
- [白模工程](白模工程.json)记录实际旁白对齐后的逐镜起点、帧长和拟音落点。[绘制代码](src/draw.cjs)按其中的旁白节点触发画面变化。
- [旁白](media/narration.wav)和[本版混音](media/whitebox-mix.wav)随项目保存。

复用本版声音和时间线时，在本目录运行 `node src/render.cjs`。需要 Node、可解析的 `@napi-rs/canvas` 模块、FFmpeg 和源码中列出的 macOS 系统字体。随后运行 `python3 src/review.py` 重建逐镜页。

修改旁白后，先建立 `.tmp/` 并运行 `python3 src/voice-input.py`，用 macOS 的 `say -v Tingting -r 223` 将该目录每份两段编号的 TXT 读成同名 AIFF。运行 `python3 src/timeline.py` 重建声音、字幕与时间线，该步骤使用 NumPy 和 FFmpeg。再重绘画面和逐镜页。
