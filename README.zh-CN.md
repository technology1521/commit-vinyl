# Commit Vinyl · 把一年刻成唱片

**[在线做唱片](https://technology1521.github.io/commit-vinyl/)** · [English](README.md) · [下载单文件](https://github.com/technology1521/commit-vinyl/releases/latest/download/commit-vinyl.html) · [下载 ZIP](https://github.com/technology1521/commit-vinyl/archive/refs/heads/main.zip) · [MIT 许可](LICENSE)

**把一年的 Git 提交做成唱片封面或 GitHub 主页横幅。** 只需每次提交的日期，就能在本地导出 SVG 或 PNG，离线可用。

![潮汐之间 · 2025 年 Git 唱片，947 次提交，活跃 235 天，最长连续 11 天，峰值日 2025-01-27 有 11 次提交。](./banner-zh.svg)

## 把唱片放进 README

1. [打开横幅编辑器](https://technology1521.github.io/commit-vinyl/?layout=banner#zh)，或在离线版里选择「README 横幅」。上图使用虚构数据，按下方步骤可以换成自己的提交日期。
2. 下载 SVG 或 2880 × 960 的 PNG，与 `README.md` 放在同一目录。点击「复制 Markdown」，代码会采用刚下载的图片格式，并把标题和统计写入替代文本。若浏览器无法访问剪贴板，手动复制选中的代码即可。
3. 把代码粘贴到 `README.md`，连同图片一起提交。若图片改过名或放在子目录里，记得修改代码中的相对路径。图片没有水印，勾选「附上工具链接」会在图片下方另加一行署名。

图片保留导出时的统计。想更新数据时，请重新导出并替换图片，同时更新 Markdown 中的替代文本。

[看 12 秒演示，用四条跨时区记录试一试](https://technology1521.github.io/zh/notes/year-in-git/)，看看为什么元旦凌晨的提交会出现在去年的唱片上。

## 做一张自己的唱片

![Commit Vinyl 编辑器，使用虚构数据生成 2400 × 2400 的橘红方形封面](preview.webp)

1. 解压后双击 **index.html**，用内置示例试试四种配色。右上角可切换语言。
2. 在想展示的 Git 仓库中执行 `git log --format=%aI`，把日期粘贴进「提交日期」。也可以直接打开 UTF-8 文本，每行一个日期。
3. 写标题、选年份，移动鼠标或拖动日期滑块查看某天的提交数。选「下载 PNG」或「下载 SVG」。

默认统计当前 HEAD 能追溯到的所有作者和合并提交。只看自己的非合并提交，可以用 `git log --author="你的名字" --no-merges --format=%aI`。作者过滤使用正则表达式。如果 Git 进入分页显示，按 **q** 退出。

## 命令行导出

在解压目录运行，使用 Node.js 22 或更新版本，无需安装依赖。请把示例中的仓库路径换成自己的。

```sh
node cli.cjs --sample --zh --title "夜班" --out sample.svg
node cli.cjs --sample --zh --banner --year 2025 --theme lagoon --title "潮汐之间" --out profile.svg
git -C ../your-repo log --format=%aI | node cli.cjs --zh --title "周末项目" --theme lagoon --out year.svg
node --test test.cjs
```

加入 `--banner` 可导出 3:1 横幅，默认导出方形封面。默认使用输入中最近的年份。可以用 `--year 2025` 指定年份，`--utc` 按 UTC 日期统计，`--zh` 使用中文标签。配色可选 `cayenne`、`lagoon`、`citrus`、`nocturne`。省略 `--out` 会把 SVG 写到标准输出，指定输出路径时只创建新文件。

## 怎么读这张唱片

从正上方的一月开始顺时针看。每个有提交的日子占一条线，长度按当天提交数的平方根缩放，全年最忙的那天最长。内圈曲线把含当天在内的近七天做平滑处理，年初按已有天数计算。并列峰值显示最早的一天，连续天数每年重新统计。横幅下方的柱形图显示各月的提交总数，实色柱表示提交最多的月份。

输入上限 16 MiB，支持 `2025-01-01T01:00:00+09:00` 和 `2025-02-01`。默认按作者当地日期统计，勾选 UTC 后第一条会落在 2024 年 12 月 31 日。只有日期的行不受时区影响。不同分支、浅克隆和作者过滤会改变结果。

内置日期均为虚构。应用在浏览器本地运行，无需 GitHub 令牌。导出的图片会展示标题和按天统计的活动规律，分享前请确认。反馈问题时建议只附几行虚构日期和预期结果。

可选的离线浏览器测试需要 Playwright 和它配套的 Chromium，运行 `node browser.cjs` 即可。将环境变量 `VINYL_BROWSER` 设为 `chrome` 或 `msedge` 可使用已安装的浏览器。应用和命令行工具本身无需安装依赖。
