# 有些批评，值得专门花钱买

[播放无口播白模](exports/paid-critique-r2.mp4) · [仓库白模播放器](video/build/whitebox.html) · [导演工作台](script-creator.html)

R2 把原稿的十一段整理成十二个无口播镜头，共 104 秒。画展报名海报是本片的演示情境。出问题、猜原因、付费请人细看、换码和复试始终用同一份样张。[用户原稿](原稿.md) · [逐镜设计及原文段落对应](分镜.md)

## 本版制作源

当前仓库的 pixel-video-director 提供四份创作源的格式和交接。pixel-game-video 提供人物姿态图集、实体纸签和对比组件、同物接镜、声音混合及 Canvas 白模视图。本片的两个人物、两处环境和海报图像在 media 目录。配乐《暖光》由仓库 BGM 系统生成；扫码、纸签和确认音来自事件音轨。

- 修改上屏文字与对象标签，使用 [script.json](script.json)。
- 修改镜头时序、人物姿态、组件状态或接触事件，使用 [storyboard.json](storyboard.json)。
- 修改音乐、音效和转场，使用 [production-plan.json](production-plan.json)。
- [brief.json](brief.json) 保存本片约束。[白模导出记录](exports/whitebox-take.json) 绑定 MP4 与编译时间线的哈希。导演工作台使用同一导出的逐镜片段。

从仓库根目录对本目录运行导演技能的 check、handoff，并显式传入同仓库 skills/pixel-game-video 作为 foundation。再用该制作技能的 build 构建本目录下的 video，打开 video/build/whitebox.html 即可查看当前白模。MP4 由 src/record-whitebox.cjs 采集该播放器实际画布，复用同次构建的混音。src/bind-review.cjs 接受当前仓库导演技能目录，调用其 build-workspace.cjs 重建导演工作台。

## 研究出处

- 第三镜比较提醒者的预测与接收者的自评。实验 1 的均值为 6.16 和 7.66 分，画面沿原稿保留一位小数。[Abi-Esber 等，2022](https://doi.org/10.1037/pspi0000393)
- 第七镜保留了事先承诺付费及建议者经验这两个条件。[Sniezek 等，2004](https://doi.org/10.1002/bdm.468)
- 第九镜把总体平均效果和出现负向效果的比较分开呈现。[Kluger 与 DeNisi，1996](https://doi.org/10.1037/0033-2909.119.2.254)
