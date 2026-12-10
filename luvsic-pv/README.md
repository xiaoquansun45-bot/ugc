# Luv(sic) pt.2 — 非官方 MG 动画 PV

为 Nujabes feat. Shing02《Luv(sic) Part 2》（Hydeout Productions，2002）制作的同人 MG 动画 PV。
1920×1080 / 30fps / H.264，时长 4:33（与唱片发行版的时长一致）。

- 成片：`luvsic_pt2_pv.mp4`（90 MB，两遍编码 2.65 Mbps，无音轨，见下文“配上音乐”）
- 分镜总览：`storyboard.jpg`（20 帧缩略图）
- 想要更高画质（约 7.7 Mbps、260 MB），运行 `./make_pv.sh` 重新渲染，输出在 `out/`
- 全部画面由代码逐帧绘制（Canvas 2D），没有使用任何素材图片

## 创作思路

**风格**：扁平剪纸质感的 Lo-fi 插画加编辑排版字体。暖奶油色、靛蓝和夕阳橙三色贯穿全片，再叠一层胶片颗粒。
**主线**：Shing02 本人把 Part 2 写成一封信，写给“很久没有联系的人”，也是写给 Hip-hop 的情书。歌写于 9·11 之后，想在绝望里给人希望。
PV 就沿着“写信 → 隔着城市的距离 → 用音乐把信寄出去 → 封缄、落款”这条线走。
**连贯性**：全片只有一个母题，就是“圆”：唱片标签、夕阳、月亮、朝阳、火漆印都是它。
场与场之间全部用匹配剪辑或以这个圆为中心的圆形转场（iris）衔接。开头从唱片标签推进去，结尾再从太阳拉回唱片，首尾闭环。

> 画面上的英文句子和中文字幕都是我按各段主题写的原创文案，**不是歌词原文**（歌词有版权，不在视频里搬运）。

## 分镜表

| 时间 | 段落 | 画面 | 文案（原创） |
|---|---|---|---|
| 0:00–0:22 | Intro | 圆线勾勒成黑胶，唱臂落针，片名排版。镜头一路推进唱片标签，橙色铺满全屏 | LUV(SIC) part 2 / Nujabes feat. Shing02 |
| 0:22–1:07 | I · THE LETTER | 橙色收缩成窗外的夕阳，房间各物件依次弹入。日落、台灯闪亮，钢笔开始写信。蒙太奇里日月交替三轮，落叶、雪、樱花依次飘过窗外，日历从 2001.9 翻到 2002.9，窗外新楼拔地而起。最后信纸推满画面，墨线化作横线 | Dear you — / seasons turned, and the city changed; / so I write, the only way I know. |
| 1:07–1:27 | Hook ① | 墨线收成下划线，“luv (sic)” 字体动画。像唱片一样的圆向外发出声波环，旁边是词典式释义 | love, spelled the way it was felt. |
| 1:27–2:12 | II · DISTANCE | 圆形转场进入黄昏城市，三层视差、高架电车。“你的窗”和“我的窗”之间画出虚线，纸飞机沿线飞过去。天空沉默、灯火熄灭，两道光柱升起，下起雨，灯又重新亮起来。镜头上摇进云层 | between your window and mine / the night the sky fell silent / and still, we kept the lights on |
| 2:12–2:32 | Hook ② | 夜雨中的月亮版本 | sic — thus, exactly as written, mistakes and all. |
| 2:32–3:17 | III · THE MELODY | 纸飞机飞过云海，尾迹是一条声波。声波分成五线谱，音符离开谱线变成飞鸟。樱花飘落，夜色转成黎明，朝阳升起 | a beat to carry what words can’t / every record, a letter back to you / and out of the silence — a melody |
| 3:17–3:37 | Hook ③ | 朝霞与金色太阳版本 | what remains when the words run out. |
| 3:37–4:33 | IV · SIGNED / Outro | 回到清晨的房间写下落款，叠信、装封、盖火漆。信封飞出窗口飞向太阳，太阳化回唱片标签。唱臂抬起，唱片慢慢停下，片尾字幕，最后是纪念 Nujabes（1974–2010） | — with luv (sic) |

光柱段（2:00 前后）是对 9·11 纪念灯光 “Tribute in Light” 的克制致意：画面里只有光，没有灾难本身的影像。

## 配上音乐 / 对齐到真实唱片

视频按 4:33 的发行时长设计，各段边界是我根据曲子结构估的。本环境拿不到音频，所以没有逐拍对点。
对齐方法：

```bash
# 1) 直接合成（各段时间不改）
ffmpeg -i luvsic_pt2_pv.mp4 -i "Luv(sic) Part 2.mp3" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest pv_with_audio.mp4

# 2) 按你手上唱片的真实段落重新对时（9 个数：intro, verse1, hook1, verse2, hook2, verse3, hook3, outro 的起点，以及结尾）
MARKS=0,22,67,87,132,152,197,217,273 ./make_pv.sh "Luv(sic) Part 2.mp3"
```

`MARKS` 会对每一段做线性时间映射，任何一个场景都不用改就能整体重新对时。重渲染需要 Node 和 Playwright（Chromium），4 核机器约 20 分钟。

## 文件

- `index.html`：入口，用浏览器打开就能实时预览（控制台里运行 `renderTime(秒)` 可跳到指定时间）
- `core.js`：缓动、配色、文字动画、通用道具（纸飞机、飞鸟、音符、花瓣）
- `s_record.js`：黑胶唱片，用于开场和片尾
- `s_room.js`：书房（窗景、日夜光照、日历、信纸、钢笔、信封）
- `scenes.js`：各场景函数、三段副歌变奏、iris 转场、总时间线和时间映射
- `render.js` / `make_pv.sh`：无头逐帧渲染，然后用 ffmpeg 编码

非商业同人作品。音乐与歌词版权归 Nujabes / Shing02 / Hydeout Productions 所有。
