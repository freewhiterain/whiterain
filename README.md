# 白雨 · WhiteRain

直接打开 [index.html](index.html) 即可浏览。也可以在此目录启动本地服务器 `python -m http.server 4173 --bind 127.0.0.1`。站点没有构建步骤，也不需要配置数据库或模型密钥。

- 点击左上角的白雨头像进入[个人空间](space.html)，点击旁边的站名返回[首页](index.html)。主导航依次是首页、[WayPoint](waypoint.html)、[LockOffer](lockoffer.html)和[博客](notes.html)。宽度不超过 680px 时主导航收在右上角菜单里，头像始终可直接点击。五页各有独立 HTML 文件，旧版首页上的分区和文章链接会跳到对应页面。
- 首页从落日海湾出发，依次穿过[海面](index.html#surface)、[水母](index.html#jellyfish)、[项目明信片](index.html#works)，抵达[深海星河](index.html#galaxy)。右侧五个刻度和底部箭头可以切换场景。深度为视觉设定。两张明信片分别打开 WayPoint 的地球和 LockOffer 的海湾书桌。星球和对应标题可进入项目介绍或面试试答。
- [LockOffer 求职助手](lockoffer.html)沿用原项目的纸飞机图标。首屏与明信片使用同一组由 imagegen 生成的[晨光](notebook/studio-day.webp)和[夜景](notebook/studio-night.webp)插画。手写标题使用本地的 Kaushan Script，随附[字体授权](notebook/kaushan-OFL.txt)。
  - 点击“探索书桌”显示提示。台灯切换昼夜，耳机打开电台，麦克风开始[试答](lockoffer.html#practice)，笔记本打开[项目手记](lockoffer.html#tour)。[场景动画](notebook/recording-room.js)可暂停，遵循系统的减少动态效果偏好。声波仅作装饰，不会请求麦克风权限。
  - 本机预览时，“AI 求职助手”旁边的“进入应用”在新标签页打开 [本机 LockOffer](http://localhost:18100/)。线上访问时隐藏本机链接。
  - 三道示例题和分支追问在 [lockoffer.js](notebook/lockoffer.js) 中配置。选择回答可查看追问和回答思路，按 Esc 返回。示例不上传信息或调用模型。
  - 手记用同一段经历演示简历、投递、面试和复盘。可用目录或箭头翻页，手记获得焦点后也可用左右方向键。在触屏上可以横滑示例正文。
  - 第三屏的[一分钟自我介绍](lockoffer.html#minute)延续手记里的灯塔海景。点击“开始计时”，依次用 10 秒开场、35 秒讲项目、15 秒收尾。可暂停、继续、重置或再练一次。查看示范、滚出练习区或切换到其他标签页时自动暂停。倒计时在本地运行，不录音、不上传。
- [一日漫游](waypoint.html#planning)里的厦门、大理和京都各有一条示例行程。点插画或使用左右方向键切换城市，再点展开的插画即可[写张明信片](waypoint.html#postcard)。寄语按城市暂存在当前页面，刷新后重置。请通过 HTTP 访问以导出 1800 × 1000 像素的 PNG，生成过程在浏览器本地完成。
- [个人空间](space.html)可点头像周围的星星切换故事，点头像回到自我介绍。往下浏览[创作足迹](space.html#sketchbook)，在手绘书房、纸飞机、车窗与书架间切换。故事和星轨的占位文案集中在 [notebook/portrait.js](notebook/portrait.js)，供之后替换，不代表真实履历。
- 滚动由浏览器控制，[下潜动画](notebook/dive.js)根据滚动位置计算图层位移。点击空白区域产生涟漪，悬停或用键盘聚焦星球可暂停公转。右下角暂停按钮和系统「减少动态效果」可停用自动动画并简化转场。
- 拖动 WayPoint 地球或用方向键旋转。点击左右切换示例航线，点城市名、双击地球或聚焦地球后按 Home 回到当前航线。里程按城市坐标和 6371 公里的地球半径计算，表示近似球面距离。航线、光照和飞机位置均为演示。
- 在 [WayPoint 展示页](waypoint.html)右下角暂停航线，或点放大图标进入[沉浸飞行](waypoint.html#flight)。两地时钟每分钟按浏览器时区数据更新一次。拖动进度条预览已飞里程，松开后恢复原来的播放状态。键盘调整进度会自动暂停。按 Esc 或点左上角返回，保留播放状态。
- 本机访问或直接打开文件时，「开始规划」在新标签页打开 [本机 WayPoint](http://127.0.0.1:18000/)，需要另行启动应用。公网版由仓库外的发布脚本生成，入口指向 [WayPoint](https://waypoint.whiterain5.cn/)。
- 点击左下角播放键播放或暂停。点 Sea Radio 或音波图标打开电台，可以切歌、拖动波形或分别调节琴声和海浪。琴声调到零便可单独听海。音量会保存在本机，刷新不会自动播放。
- 点「看海」进入[整屏手绘海岸](index.html#sea)。在这里点纸飞机换诗，点海面看水纹，按 Esc 或点「返回」回到首页。点击导航中的月亮或太阳可切换昼夜，浏览器允许本地存储时会记住选择。
- 本地[技术文章](notes.html)保留[知识星图](notebook/atlas.js)。总览中每颗行星代表一个主题，标有篇数。点行星展开该主题的文章，选中星点后点「阅读手记」打开正文。点中央行星或「返回星系」回到总览。主题和文章每组最多显示 8 个，可翻组或进入该主题的完整文章列表。
- 星图随全站切换晨光和夜景。总览中的主题行星沿外圈椭圆星带公转，约两分钟一圈。鼠标悬停在星球或名称上时暂停，移开后从原位置继续。进入主题后文章星点保持静止。拖动星图或聚焦星点后按方向键旋转。右下角可以全屏查看和重置星图，鼠标移到工具区或进入全屏后可缩放。按 Esc 退出全屏。
- [示例文章](notebook/posts.js)共 24 篇，Python、WayPoint 和数据库各 8 篇。星图按 `topic` 分组，文章标签取自 `subject`。[5 类预览](notes.html?topics=5)和[8 类预览](notes.html?topics=8)只在当前页面按文章标识临时重分组，原始数据保持不变。
- 技术文章支持插画与列表视图、主题筛选、[归档](notes.html#archive)和[收藏](notes.html#topic/收藏)。[阅读页](notebook/reader.js)加入目录、关联星图、收藏、续读、专注阅读和 Markdown 导出。阅读进度、已读标记和收藏均保存在浏览器本机，清除站点数据会重置。
- 按 `/` 或 `Ctrl+K`（Mac 上按 `⌘ + K`）搜索标题、正文、代码和文件名。输入 `>` 查看站内命令，按 ↑ ↓ 选择，按回车执行，按 Esc 关闭。命令可用来跳转页面或切换昼夜。
- [WayPoint 项目页](waypoint.html#project) 的流程图可按步骤查看说明和源码链接。流程描述来自仓库，点击步骤只切换本地内容。最初的三种博客风格仍可在[风格预览](preview.html)中浏览。
- 编辑 [notebook/posts.js](notebook/posts.js) 中的文章，保留唯一的 `slug` 即可获得独立的 `notes.html#read/文章标识` 地址。示例文章支持段落、标题、代码、参考链接和交互示例。
- [notebook/shell.js](notebook/shell.js) 提供五页共用的图标、操作按钮、电台、搜索框和页脚。[notebook/preferences.js](notebook/preferences.js) 在各页面绘制前读取主题和动效偏好。
- [notebook/site.js](notebook/site.js) 管理路由、主题、诗句、流程图与搜索。[notebook/snippets.js](notebook/snippets.js) 负责代码高亮、行号、自动换行和复制。点击文章标题上方的「互动演示」可直达 [notebook/labs.js](notebook/labs.js) 提供的生成器、Redis 淘汰、MySQL 索引或路线演示。路线耗时为虚构示例，网页不调用 WayPoint 服务。
- 文章是待审阅的前端样稿。笔名和导航参考了用户提供的界面截图，头像为原创插画。文章未设置虚构的发布时间。

## WayPoint 地球

首屏的[晨光海岸](notebook/cape-day.webp)和[星夜灯塔](notebook/cape-night.webp)由内置 imagegen 生成，导出为 1774 × 887 的 WebP 文件。夜景沿用日景的构图。项目介绍使用 WayPoint 应用的[日间列车](notebook/express-day.webp)和[夜间列车](notebook/express-night.webp)，字标和山形图标也来自同一项目。

<details>
<summary>海岸插画的生成提示词</summary>

日景

```text
Use case: illustration-story. Create a single original, breathtaking cinematic painted panorama, very wide 2:1 (2048 x 1024) edge to edge. This is ONLY a quiet background painting, not a screenshot. Sweeping luminous coastal sky over a Japanese seaside town on a perfect clear early summer morning, seen from high on a headland. Highly refined Japanese anime environment painting, lush painterly precision, confident delicate brushwork, crystalline depth and atmosphere.
Crucial composition: about 80% of image HEIGHT is open, very simple, clean bright sky, the low flat sea horizon at 81% down. Smooth azure overhead graduating delicately to very light airy blue in the middle, then ivory with a blush of apricot near the horizon. Sweeping fine feathery white streaks in the high sky, some majestic sculpted fluffy cumulus framing the extreme lateral edges and building low at the very bottom with luminous warm highlights. Preserve a huge calm negative space across the entire center including the left and right, only delicate gradients and a hint of wind-swept cirrus here, suitable for overlaid content.
At the very bottom left, a small beautiful white lighthouse with a vermilion domed cap on a verdant rocky coastal cliff at x=9%, top of lighthouse at y=68%, charming tiny sunlit red tile roofs and wild grasses in the very bottom corner, descending toward a crescent of bay with distant misty blue headlands and scattered tiny islands. A few tiny white triangular sailboats and sparkling ribbons of sunlight on turquoise-to-lapis blue tranquil water fill the bottom fifth. The far lower right has layers of blue mountains. Crisp saturated detail at the bottom and corners, immersive sense of height and open sea. Light comes from up and right, no sun within the frame. No aircraft, planets, globe, space, lettering, graphics, watermark, labels, frames or text, no people. A single gorgeous panoramic landscape painting, not split.
```

夜景以日景原图为输入

```text
Use case: lighting-weather. Input image 1 is the edit target. Create a matching full night version of the exact same widescreen 2:1 original painted seaside panorama. Lock the composition and every landmark, its position and scale, horizon at 81%, lighthouse at x9%, clouds, sailboats, shore and framing. Only change time of day to a beautiful starlit summer night and the associated lighting. It is fully night. Peaceful deep midnight navy sky with tiny natural points of starlight, delicate high blue wisps and a whisper of sparkling milky way dust at the upper right edge only. Keep all central sky exceptionally calm and dark blue so lettering can be placed there later. A small gorgeous amber-white beacon glows at the top of the white lighthouse, casting a delicate luminous shaft of light diagonally right, low across the bay. Golden windows glimmer down the shore in the tiny town along the deep sapphire blue bay and reflect in tiny delicate streaks. Dark ultramarine and moonlit blue edges on the low clouds, just a hint of violet rose on the far horizon. Silver ripples on the dark sea. Same finely detailed Japanese animation background illustration style, luminous, crisp, poetic and immersive. No moon, no giant stars, no planet, no text, no people, no graphic overlay. Full bleed.
```

</details>

[voyage.js](notebook/voyage.js) 在 Canvas 上投影地表和航线，拖动时先绘制低分辨率预览，停下后分批绘制细节。日夜主题会改变光照方向。接近展示区时加载 [earth-data.js](notebook/earth-data.js) 中的 WebP 贴图，直接打开本地页面也能使用。

地球贴图来自 NASA Earth Observatory。页面根据场景调整了分辨率、颜色与明暗。

- 地表采用 Reto Stöckli 的 [Blue Marble Next Generation with Topography](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/) 2004 年 7 月全球图，原文件为 `world.topo.200407.3x5400x2700.jpg`。
- 夜间灯光取自 [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) 的 `BlackMarble_2016_01deg.jpg`。
- 云层取自 Reto Stöckli 和 Robert Simmon 的 [The Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/)，原文件为 `cloud_combined_2048.jpg`。

## 海岸动效和配乐

[coast.js](notebook/coast.js) 用 Canvas 绘制粒子、水纹和流星，海岸移出视野或标签页隐藏时暂停绘制。[radio.js](notebook/radio.js) 管理两条独立声轨，站内切换文章时保持播放。点击导航跨页时，电台会尝试接着上次的钢琴进度播放，海浪声轨重新开始。切页可能短暂停顿，浏览器限制自动播放时需再点一次封面。刷新或直接访问时默认静音，只有打开电台或开始播放才加载音频。

日景《晴窗来信》和夜景《月落潮汐》是为博客编写的原创器乐小曲。潮声用不同频段的噪声模拟。成品和波形数据均保存在 [notebook/audio](notebook/audio)，浏览无需安装依赖。

曲谱和合成参数在 [tools/compose.py](tools/compose.py)。如需重新制作配乐，在装有 NumPy、SciPy 和 FFmpeg 的环境中运行 `python tools/compose.py`。这会重新写入三条 MP3 和播放器的波形数据。

## 内容参考

后端文章选题参考本地的 Python 后端资料集，涉及生成器、闭包、MySQL 索引和 Redis 淘汰。原始资料汇编包含 [interview_python](https://github.com/taizilongxu/interview_python) 和 [backend-interview](https://github.com/yongxinz/backend-interview) 等仓库的内容。本页使用重新编写的示例，具体技术文档见各篇的延伸阅读。

项目文章参考 [WayPoint 的行程编排引擎](https://github.com/freewhiterain/Waypoint/blob/main/docs/planning-engine.md)、[任务分组](https://github.com/freewhiterain/Waypoint/blob/main/app/agents/planner.py)和 [Supervisor](https://github.com/freewhiterain/Waypoint/blob/main/app/agents/supervisor.py)。文章按读取时的实现描述，代码不会自动同步。

## 首页插画与生成提示词

以下插画用内置 imagegen 生成。首页使用 WebP 格式，文字、播放器和粒子均为独立的前端元素。

### 下潜场景

七张图存放在 [notebook/dive](notebook/dive)，导航、字、项目卡和两颗行星由网页单独绘制。日夜图和海浪以画面横向约 63.5% 的日月为参照，向下滚动时光源从高度 58% 移至 23%。替换图时请在转场中途检查海平面和边缘对齐情况。

- [日落](notebook/dive/day.webp)和[月夜](notebook/dive/night.webp)共用海湾构图。[日景海浪](notebook/dive/wave.webp)和[月光海浪](notebook/dive/moonwave.webp)分别衔接对应的海岸。
- [海水](notebook/dive/ocean.webp)由水母和明信片场景共用。[水母](notebook/dive/nettle.webp)保留透明边缘，使用独立的前景图层。
- [深海星河](notebook/dive/abyss.webp)保留中央天体，两个项目的行星贴图由 [planet-art.js](notebook/planet-art.js) 在空闲时绘制。

### 技术手记的湖岸背景

夜景从选定的设计图中移除了界面元素，晨景沿用同一构图。两张图均用内置 imagegen 生成并转换成 WebP。[行星和日食](notebook/planet-art.js)由 Canvas 绘制，[星尘](notebook/stardust.js)与[交互控件](notebook/atlas.js)分别渲染，主题名和篇数来自文章数据。

#### [星湖夜景](notebook/atlas-night.webp)

> Precise object REMOVAL to make a pristine clean background plate for a website. Source image is the edit target. Return a single extremely wide 3:1 panorama, same exact composition, no crop, keep the full left and right borders. Completely ERASE ALL website overlay elements including ALL typography, ALL Chinese text and numbers, ALL icons, controls and buttons. ALSO ERASE the entire miniature solar system from the middle and right side: all four planets, ALL orbital rings, ALL horizontal swirling star-dust trails and glints in the orbits, the eclipsing disc, Saturn and its rings. The entire right 65 percent of the upper sky MUST be a quiet empty natural smooth gradient of faintly star-speckled deep midnight navy blue sky. Plain sparse pinpoints only, NO planets, NO rings, NO spiral or elliptical star dust, NO second galaxy. Fill former text on left with the same quiet navy starry night sky. Preserve the ONE original diagonal lavender and blue Milky Way streak behind the hiker rising from x20% y70% to x56% y0%. Keep it detailed but confined to its original location. Continue clean lake water in place of the two small buttons. Do not change anything else. Precisely keep the foreground person tiny on the left (head at 18.5% across, 55% down, feet 72% down) on the same lakeside rock, the grasses and wildflowers, original beautiful mountains, illuminated far village shore at 80% image height, shimmering lake reflections, colors, light, same beloved painterly anime background artwork. Clean full bleed landscape only. Absolutely no text, interface, graphics, lines, planets, overlays, rectangles or borders.

#### [湖岸晨光](notebook/atlas-dawn.webp)

> Use case lighting change, background asset. Edit the supplied image into a perfectly matched very LIGHT, early morning version of this same lakeside view at daybreak. Wide 3:1 panorama. Keep camera position, painted textures, exact composition and every landmark. Left foreground the same little person wearing backpack (head at 18.5% across and 55% down) standing at the edge of a rocky cliff with grasses. The same mountain ridges and misty valleys in soft lavender-blue layers. The same lake with tiny lights on distant shore at 80% height. Early spring dawn. Delicate pale peach glow emanating from the horizon, reflecting in ripples on the water, warm amber rim on grass and hiker. The upper 68% of the picture is luminous LIGHT pastel powder blue, cloudless almost empty sky, with only a ghostly diagonal soft feathery wisp of pearly cirrus in place of the diagonal Milky Way just behind the little hiker. Keep it visually quiet and bright across the top left and the whole right hand side, where I will later put dark text. Beautiful fine hand-painted anime film background, early morning calm. NO sun disc, no moon, no planets, no orbits, no interface, no writing, absolutely no graphic elements. Same crop, same 3:1 ratio, full bleed.

### [旅行明信片](notebook/gallery.webp)

首页 WayPoint 明信片取原图左侧的客机画面，后方的小卡片取中间的灯塔。内置 imagegen 生成后转换为 WebP。

Use case: stylized-concept. A single spectacular landscape 2:1 aspect ratio painted triptych, for three tall art prints of exactly EQUAL width, edge to edge, NO margins, NO frames, NO separators, compositions cut sharply exactly at 1/3 and 2/3. Each third is a distinct vertically composed cinematic illustration, every panel uses its entire tall area, absolutely NO text anywhere. Exquisite luminous hand-painted background art for a poetic animated film set by the sea, dramatic lighting and richly detailed brushwork with hand-drawn precision, sophisticated subtle atmospheric grain and perspective, beautifully lit. The upper middle of each tall third has a single unmistakable subject, and lower quarter across all three fades into natural dark foregrounds.
LEFT third: above the clouds at sunset as seen from above looking slightly down, a beautifully drawn large white passenger airplane in three-quarter view banking into a dramatic sea of sunlit gold and peach towering clouds, entire plane visible in this panel at image height 40%, a curved coast with glowing city lights and a deep cobalt bay very far below, sunset gold rim light, pale powder blue at very top of sky. 
CENTER third: serene deep turquoise and sea green at blue hour. An iconic oversized vintage deep teal portable analog radio, small glowing golden dial and silver speaker, on a wooden windowsill next to a tiny amber lamp facing a green foaming rolling ocean, painted clouds and a little white lighthouse in the distance, sea breeze, window is open. Make the radio the clear focal point around 47% of image height. No writing.
RIGHT third: dreamy indigo violets, star field with a dramatic large spiral of fine silver, bright lavender and violet stardust circling a bright pearly star high above a silhouette of a mountaintop observatory dome looking up at the stars. Glimpses of pale peach on the horizon. 
Cohesive series, stunning light, each panel visually distinct. No people, no type, no captions, no graphics or UI, no borders, no logos or watermarks.

### [暮色海湾](notebook/harbor.webp)

Create ONLY a gorgeous FULL-BLEED 16:9 horizontal cinematic richly detailed painted landscape background, no text of any kind. A very high-budget modern Japanese animation background painting of a luminous seaside city after rain at twilight. Viewed from a high hillside above a quiet deep blue bay at dusk. The upper 70 percent is a richly nuanced vast deep indigo and denim blue sky, with enormous sculpted towering summer cumulonimbus clouds, their soft edges kissed by the last warm peach gold sunset, rising from BOTH sides, especially a monumental bright billowing tower at the right, and a lower cloud bank left. In the CENTER keep a big calm darker desaturated blue area of open sky with subtle thin cloud streaks, naturally lower contrast to allow centered white text added later. Slender golden light opening under the cloud banks on the left near the horizon at y=68%, soft peach rays through blue-violet rain curtains, layered distant blue headlands. Lowest third: a deep sheltered bay with a shimmering isolated path of amber reflections curving from lower left toward center, a single tiny white sailboat, a detailed sloping coastal city on the right, dozens of warm glowing windows and sinuous orange lights of the harbor road along the water. A gentle breeze and sense of infinite depth. Dark navy foliage and deep shadows at very bottom edges. Fine painterly brushwork, breathtaking atmospheric lighting, gentle bloom, cinematic, quiet, poetic, hand-painted, modern, beautiful blues. Atmospheric and moody yet luminous, rich color contrast, legible on a huge monitor. NO people, NO text, NO letters, NO interface, NO diagram or particles, NO border, no watermark or signature, no text overlay.

### [白雨头像](notebook/rain.webp)

Square profile avatar illustration for WhiteRain, an original thoughtful young adult software developer with short tousled misty silver hair, fine round dark glasses, amber eyes, a midnight navy hoodie over a pale collar. Highly polished Japanese animated film style digital illustration, cool dark blue and amber twilight palette. Straight ahead, intimate close-up, natural friendly expression, head and shoulders only. Centered symmetrical face fills the frame, breathing room above the hair, no crop on head. Blurred lights of a coastal town seen through a rain streaked window at indigo dusk, tiny warm bokeh on the sides, brushy linework, soft warm side light from a desk lamp. An iconic legible silhouette even at small size, for circular cropping by the app. No writing, no letters, no text or signature or logo or frame, no headphones, no computer, no hands, full bleed square art.

## 看海与文章页素材

沿用 [海岸日景](breeze/coast.webp) 和 [手绘风景](breeze/journal.webp)。[ink.woff2](notebook/ink.woff2) 是 Ma Shan Zheng 的本地字形子集，见[字体授权](breeze/OFL.txt)。下列两幅画由内置 imagegen 工具生成并转为 WebP。

### [notebook/dusk.webp](notebook/dusk.webp)

Use case: lighting-weather. Asset type: second, night-time state of this EXACT blog header illustration. Keep composition of the reference, especially EXACT same panoramic 2.8:1 aspect ratio, framing, horizon line 77% from top, the shape and relative placement of the cottage, trees, grass, small sailboat and sea. Change only the time of day. Turn the seaside illustration into a magical but quiet midsummer night in the same hand painted Japanese gouache and watercolor textured sketchbook style. Deep inky Prussian blue sky on the upper and left half with a few tiny scattered fine stars, warmer lavender blue at the very low horizon, water dark teal shimmering with little scattered silver glints. A beautiful single SLENDER crescent moon, warm ivory, high off-center just to the RIGHT of the center of the image at x=59%, y=28%, shining down a narrow glittering reflection on the sea. Delicate clouds painted in muted periwinkle behind the cottage on the right. The white cottage now in deep cornflower blue shadow, the window warmly lit from WITHIN, casting a small inviting glow onto its surroundings. Warm pinpricks of fireflies among the daisies. Rich deep dark blue-green grass. The small boat gently moonlit. A few golden specks of faraway townlights on horizon. Quiet, wistful, poetic, painterly, a deep saturated but NOT neon fine art gouache painting. Leave the whole upper left 50% a calm, dark, extremely low contrast starry sky suitable for light text to be added later. No words, no lettering, no UI, no frames or borders. Do not change viewpoint. DO NOT place a moon or large bright lights in the left portion of the image.

### [notebook/postcards.webp](notebook/postcards.webp)

Use case: illustration-story. Create one illustrated contact sheet: EXACTLY FOUR EQUAL full-bleed rectangular gouache illustrations on a perfectly aligned 2 x 2 grid, each scene fills EXACTLY one quarter of the image, touching with no frames, no margins, no visible borders, no gutters, no text. Overall canvas landscape 3:2. Each scene has landscape orientation. Use the attached image as a visual reference ONLY for the style, colors and texture of a modern artist's Japanese gouache watercolor summer picture diary. Four DIFFERENT NEW scenes, NOT copies of the subjects in the reference. Each image will frame individually as a banner cropped slightly from top and bottom, keep main elements near center. Airy and painterly dry brush marks on textured paper, soft chalky textures and flat shapes with beautiful deliberate compositions and details. 
TOP LEFT illustration: The view through a wide open coastal train window, turquoise sparkling seas to the right and a green cliff with a village of little white houses, in the foreground on the simple honey brown wooden windowsill rests a cream paper travel map with a handdrawn red dotted route and a small brass compass on top. Airy bright blue sky above the sea. Glorious summer adventure.
TOP RIGHT illustration: Cozy night in a wooden room of a programmer overlooking the moonlit harbor, seen looking through an open window. Luminous little white stars in the ultramarine and lavender night sky, a warm glowing ivory desk lamp on left, a slim open laptop with a blue-black screen with subtle small lines of colored code, and a steaming mug of tea on a dark wooden desk. Luminous and peaceful. Delicate yellow lights of houses on distant shoreline reflected at night in a deep dark blue bay.
BOTTOM LEFT illustration: A cozy old bookshop, artful view down a narrow aisle lined with floor to ceiling old wooden bookshelves with spine after spine of colorful clothbound books. A tall window at end of aisle, ivy, honey colored sunlight streams in and casts warm highlights on the books and wooden floor, a small wooden stool, no people.
BOTTOM RIGHT illustration: A real wind-blown cream paper aeroplane flying diagonally to the right, placed slightly to the right of center of picture (prominent). Seen against a luminous peach-pink sunset sky with orange and lavender clouds, distant low blue coastal hills and a cherry-red sun reflected in the sea. 
Consistent whimsical lively watercolor/gouache travel journal illustrative style. Each of the 4 separate scenes fills one quadrant edge to edge and must include NO legible text or letters at all.

## 第一版的三款风格预览

在浏览器打开 [preview.html](preview.html) 即可试用三款原始博客。预览栏可以切换风格和显示宽度。点击右上角的独立打开按钮，可以单独查看当前款式。

三款均使用本地素材、普通 HTML、CSS 和 JavaScript。示例作者与文章是虚构的。修改各目录中的脚本即可替换文章。

| 样式 | 入口 | 内容文件 |
| --- | --- | --- |
| 有风来信 | [插画随笔](breeze/index.html) | [letters.js](breeze/letters.js) |
| 迟光 | [胶片摄影](film/index.html) | [journal.js](film/journal.js) |
| 林屿的工作台 | [像素手记](pixel/index.html) | [blog.js](pixel/blog.js) |

## 素材来源

首页标题使用 [Noto Serif Display](https://fonts.google.com/specimen/Noto+Serif+Display) 的 250 字重。[本地字体](notebook/dive/whiterain.woff2) 仅包含 WhiteRain 所需字符，修改标题时可通过 Google Fonts 的 `text` 参数重新获取对应字形。[字体许可](notebook/dive/notoserifdisplay-OFL.txt)

插画及摄影风格图片由内置 imagegen 生成，经过本地格式转换。摄影图片是模拟场景。像素插画由 [desk.js](pixel/desk.js) 和 [blog.js](pixel/blog.js) 绘制。插画版的手写字标题使用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 的 [本地字形子集](breeze/letters.woff)，遵循 [SIL Open Font License](breeze/OFL.txt)。

## 图片文件与生成提示词

### [breeze/coast.webp](breeze/coast.webp)

Use case: illustration-story. Asset type: Full-bleed 2.8:1 very wide landscape banner illustration with NO typography, for a beautiful Chinese personal blog about living by the ocean. Generate a SINGLE panoramic illustration, edge to edge, as wide as possible (e.g. 2688x960). A fresh summer day, soft Japanese hand-painted gouache and watercolor travel sketchbook with dry brush and gentle textured paper grain. Cheerfully luminous and airy, distinct stylized flat shapes and delicate tiny details. Main focal point in the RIGHT THIRD ONLY: a small cozy white seaside cottage with a VERMILION RED gabled roof and little blue window, on a vibrant grassy green bluff, a beautiful cluster of two windswept verdant rounded trees and a slender wooden utility pole with wires to the far right, a small path curving down, wind-blown grass and loose yellow and white daisy flowers. Vast calm beautiful blue and turquoise sparkling sea stretching from the left edge to the right bluff in the bottom quarter of the frame, a tiny white sailboat with bright white sail left of center, a distant faint blue island on the horizon. Distant blue hills at left edge. Top 68% clean, very LIGHT pale powder blue sky, almost white towards horizon. Fluffy tall cottony painterly white clouds off to the right behind cottage, small wisps to far left. Keep LEFT HALF especially from x=15% to x=48% and y=15% to y=58% as clean empty pale light blue sky with a minimum of detail, light enough for dark typography that I will add later. Just a couple tiny flying seagulls to center-right. Do NOT draw any words, letters, UI, framing, stamp, borders or typography. No people, no text. Modern, whimsical, loose, tactile Japanese editorial gouache illustration with confident brushstrokes, lively greens and blues and sunlight, refined use of negative space, not photorealistic, no 3D.

### [breeze/journal.webp](breeze/journal.webp)

Use case: illustration-story. Create one illustrated contact sheet: EXACTLY FOUR EQUAL full-bleed rectangular gouache illustrations on a perfectly aligned 2 x 2 grid, each scene fills EXACTLY one quarter of the image, touching with no frames, no margins, no visible borders, no gutters, no text. Overall canvas landscape 3:2. Each scene has landscape orientation. A modern artist's Japanese gouache watercolor summer picture diary. Bright sunlight, airy and painterly dry brush marks on textured paper, soft chalky textures and flat shapes with beautiful deliberate compositions and details. TOP LEFT illustration: saturated blue summer sky, white puffy clouds, teal blue ocean and a small white lighthouse with a red top standing on the green cliffs by the sparkling ocean, yellow summer wildflowers in foreground. TOP RIGHT illustration: warm honey light pouring through the window onto a wooden writing desk. An open sketchbook, dark pen and a big ivory cup of coffee surrounded by a leafy potted plant and a few stacked books. Leaf shadows. BOTTOM LEFT illustration: A vintage short mustard yellow and green local train winding past lush green fields of rice in the countryside with distant blue mountains, wooden phone poles and pale summer clouds, seen from side. BOTTOM RIGHT illustration: A sleepy orange tabby cat curled up on a windowsill in a sunny room with soft blue curtains, geraniums in a pot, green wooded hills outside. Consistent whimsical lively watercolor/gouache travel journal illustrative style. Each of the 4 separate scenes fills one quadrant edge to edge and must include NO text at all.

### [film/rain.jpg](film/rain.jpg)

Use case: photorealistic-natural. An original atmospheric horizontal 3:2 analog street photograph for a Japanese film photographer's portfolio. Tokyo at night seen through rain droplets on glass. A single person carrying a transparent umbrella on a narrow wet backstreet close to a warm-lit standing bar with orange paper lanterns under an awning, cool cyan neon glow in the distance, wet tarmac vivid reflections. Red and turquoise color, deep shadows, intimate vignette, analog 35mm film grain, slight halation, cinematic and authentic, understated moody, no photo borders, no overlays, no added text or typography. A single photograph.

### [film/snow.jpg](film/snow.jpg)

Use case: photorealistic-natural. An original horizontal 3:2 fine art photograph from a Japanese film photographer's portfolio. Stillness in Hokkaido on a snowy winter day, a solitary small weathered red timber hut with a thick snowy gabled roof at center right, several leafless trees and a wooden electric pole, tracks crossing an untouched expanse of snow in foreground, exquisitely soft misty snow-covered blue mountain backdrop. A minimalist cinematic wide view, abundance of pale grey blue-white, muted cold tones, atmospheric falling snow, subtle analog 35mm film grain, beautifully composed like a Japanese photographic print. No overlays, no added type or borders. Single photograph.

### [film/summer.jpg](film/summer.jpg)

Use case: photorealistic-natural. Original horizontal landscape 3:2 fine art street photograph by an award winning Japanese film photographer. A very green summer afternoon on a narrow quiet and gently sloping residential lane in suburban Japan. Tall lush trees cast beautiful dappled leaf shadows on the road, a small child-free lane with one bicycle parked at an old Japanese wooden house with a rusty mailbox, telephone wires leading into the receding distance over the road, distant summer blue sky. Cinematic composition like a still from a nostalgic 1990s Japanese art film. Rich green hues, soft highlights, subtle haze in distance, charming authentic details. Natural 35mm film grain, no borders or added typography, no text overlays. Single photograph.

### [film/train.jpg](film/train.jpg)

Use case: photorealistic-natural. A stunning original horizontal panoramic CINEMATIC photograph. 2.45:1 ultrawide landscape. Japanese seaside street descending to a level crossing in Kamakura, just beyond the crossing is open shimmering ocean and a glowing peach-orange setting sun, far blue mountains at the horizon, nostalgic and dreamy. Shot facing out to sea, across the train tracks that run horizontally through the image. A vintage sun-yellow and deep teal Japanese electric tram passes through the RIGHT half of the frame, catching amber sun on its warm windows, front of tram at x=68%. A tiny backlit silhouette of a solitary adult waiting with a bicycle on the right side of road, street cable wires and dark crossing signs against gorgeous amber and deep cyan-blue sky. The left quarter is shadowy silhouettes of small houses framing the view, dark lower left foreground road. Sun at 48% width, dusk, dusty blue lifted blacks in deep shadows. Natural photographic 35mm halation, analog 35mm film grain, beautifully layered, cinematic, atmospheric, striking composition, poetic real photography by an award-winning Japanese street photographer. True to life candid details, no text overlays, no borders, no collages, no type or watermark. No anime, no illustration, no CG.
