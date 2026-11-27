# 有些批评，值得专门花钱买 · R3 动态白模

[完整白模 · 1 分 35 秒](exports/paid-critique-r3.mp4) · [换码复试 · 10 秒新旧同屏](exports/换码复试-新旧同屏.mp4) · [逐镜导演工作台](script-creator.html) · [原生白模播放器](video/build/whitebox.html)

本版沿用[原稿](原稿.md)和上一版的 38 条上屏文案。前两次扫码都失败，第三次更换二维码才成功。三次都回到同一张海报、同一个右下角和同一部手机。手、贴纸、手机、扫描线与反馈按 320 × 180 像素网格排练动作。纸样、示意码和印章供本片分镜使用。

| 时间 | 画面 |
| --- | --- |
| 00:00–00:07.5 | 手机从右下方抬起，扫描海报报名码。叉号出现后，手机退出，多张样张接连压到桌上。 |
| 00:39.5–00:48 | 改色版盖在原样张上，二维码仍在原位。第二次试扫仍然失败。 |
| 00:56.5–01:03.5 | 短纸带很快停住，长纸带继续展开，比较试一次和重做一轮的时间。 |
| 01:18.5–01:28.5 | 指出位置、贴上新码、松手、复扫。看到勾号后留出一拍。 |
| 01:28.5–01:35 | 同一张样张从滚轮下送出，印章落在留白处。 |

四份导演源为 [brief.json](brief.json)、[script.json](script.json)、[storyboard.json](storyboard.json) 和 [production-plan.json](production-plan.json)。[逐镜设计](分镜.md)列出原文段落和放映顺序。配乐沿用仓库原创《暖光》，人物与信息组件由本仓库的 pixel-game-video 合成。

[src/contact.py](src/contact.py) 制作本版手部、扫码、出纸和纸带的像素图集。[src/revise.py](src/revise.py) 以上一版分镜为底生成当前导演源。已有的四份 JSON 和 media 目录可独立交给仓库内 pixel-video-director 的 check、handoff，再用 pixel-game-video 的 build 构建本目录下的 video。

[src/record-whitebox.cjs](src/record-whitebox.cjs) 从编译播放器采集，白模 MP4 和分段都对应[本次导出](exports/whitebox-take.json)。[src/bind-review.cjs](src/bind-review.cjs) 把分段绑定进导演工作台。[src/compare.py](src/compare.py) 从两版 MP4 各抽取第十一镜制成并排对照，声音取自右侧 R3。
