# 认知自治 · 科普三部 HTML 源文件

- A-model-mirror.html《一个模型，照见你的思考》（3Blue1Brown 风格）
- B-wrong-answer.html《你为什么会相信那个错的答案》（Veritasium 风格）
- C-two-red-books.html《两本红皮书》（纪录片式解说）

用 Chrome 打开任一 HTML，点击画面或按空格即可播放（带旁白和配乐）。所有画面都是 SVG，由时间轴驱动：`window.renderFrame(t)` 画出第 t 秒的画面，时间轴（旁白分句和起止时间）内嵌在每个文件里。

文件夹结构：sp.js（共用引擎）、vendor/noto-sc（思源黑体字体）、audio/（成片音轨）。请保持整个文件夹一起使用。
