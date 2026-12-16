# Commit Vinyl · 把一年刻成唱片

**[在线做唱片](https://technology1521.github.io/commit-vinyl/#zh)** · [English](README.md) · [下载单文件](https://github.com/technology1521/commit-vinyl/releases/latest/download/commit-vinyl.html) · [下载 ZIP](https://github.com/technology1521/commit-vinyl/archive/refs/heads/main.zip) · [MIT 许可](LICENSE)

**把一年的 Git 提交做成唱片封面或 GitHub 主页横幅。** 只需每次提交的日期，就能在本地导出 SVG 或 PNG，离线可用。

[2025 年的 4 次提交，怎么变成了 1 次又变成 0 次？](https://technology1521.github.io/zh/notes/git-year-count/)用五条虚构记录切换时间字段、时区和合并选项，逐条查看年份归属。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./banner-zh-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./banner-zh.svg">
  <img alt="潮汐之间 · 2025 年 Git 唱片，947 次提交，活跃 235 天，最长连续 11 天，峰值日 2025-01-27 有 11 次提交。" src="./banner-zh.svg">
</picture>

## 让横幅跟随读者的明暗主题

上图用同一份示例数据做了[浅色版](./banner-zh.svg)和[深色版](./banner-zh-dark.svg)。阅读器不支持主题切换时，会显示浅色版。

1. [打开「README 明暗双图」](https://technology1521.github.io/commit-vinyl/?layout=banner&picture=1#zh)。粘贴日期，选择方形封面、横幅或年度对照。浅色图采用你选的配色，深色图固定用夜曲蓝。选中夜曲蓝时，浅色图改用潟湖绿。
2. 文件名留空可自动命名，也可以填入 `profile`。点击「下载 ZIP」，一次保存两张 SVG 和一份 Markdown 文件。点击各自的预览图也能单独下载。
3. 将两张 SVG 解压到 `README.md` 所在目录，在双图面板里点击「复制 Markdown」。把整段 `<picture>` 代码贴到 README，前后各留一个空行，连同图片一起提交。代码包含相对路径和统计数据的替代文本。如果移动或重命名图片，请同步修改两处 `srcset` 和一处 `src`。

文件名以文字或数字开头，最多 60 个字符，可包含文字、数字、连字符、下划线和中间的空格。无需填写扩展名。例如填入 `profile`，会得到 `profile-light.svg` 和 `profile-dark.svg`。

用 Git 克隆本项目后，在仓库目录用 Node.js 22 或更新版本运行下面的命令，就能拿本项目最初的真实提交日期做一组横幅。该版本共有 5 次提交，活跃 2 天。去掉 Git 命令中的版本号即可统计后续提交。

```sh
git log 8b9dde41ba --format=%aI | node cli.cjs --banner --zh --title "初次压片" --picture profile
```

命令行会新建两张 SVG 并输出可粘贴的代码。可以指定已有目录，例如 `--picture ../my-project/profile`，README 要与图片放在同一目录。已有文件不会被覆盖。`--picture` 和 `--out` 只能选一个。

## 把唱片放进 README

1. [打开横幅编辑器](https://technology1521.github.io/commit-vinyl/?layout=banner#zh)，或在离线版里选择「README 横幅」。上图使用虚构数据，按下方步骤可以换成自己的提交日期。
2. 下载 SVG 或 2880 × 960 的 PNG，与 `README.md` 放在同一目录。点击「复制 Markdown」，代码会采用刚下载的图片格式，并把标题和统计写入替代文本。若浏览器无法访问剪贴板，手动复制选中的代码即可。
3. 把代码粘贴到 `README.md`，连同图片一起提交。若图片改过名或放在子目录里，记得修改代码中的相对路径。图片没有水印，勾选「附上工具链接」会在图片下方另加一行署名。

图片保留导出时的统计。想更新数据时，请重新导出并替换图片，同时更新 Markdown 中的替代文本。

[看 12 秒演示，用四条跨时区记录试一试](https://technology1521.github.io/zh/notes/year-in-git/)，看看为什么元旦凌晨的提交会出现在去年的唱片上。

## 年度对照，两年看同一段时间

[跟着案例对比两年 1 至 9 月的提交记录](https://technology1521.github.io/zh/notes/compare-git-years/)，看看统一截止日后数据怎样变化。

[打开年度对照](https://technology1521.github.io/commit-vinyl/?layout=compare#zh)，或在离线版选择「年度对照」。选两个不同的年份，再填截止日。输入 `09-30` 包含 9 月 30 日当天，`12-31` 表示全年。「自动」会取两年最后一次提交中较早的月日。如果知道数据实际覆盖到哪天，可以手动填写。

![午夜电台 · Git 年度对照，01-01 至 09-30。2025 年共 273 天，690 次提交，活跃 176 天，最长连续 11 天。2026 年共 273 天，698 次提交，活跃 196 天，最长连续 15 天。](./comparison-zh.svg)

两张唱片从 1 月 1 日开始，刻纹长短按两年同期的共同峰值缩放。底栏显示 B 面减 A 面。拖动滑块可查看同一天的两年数据。闰年单独保留 2 月 29 日，平年对应位置显示横线。唱片中心标出各自的实际天数。手动截止日必须在两年中都存在，自动模式在必要时会从 2 月 29 日回退到 2 月 28 日。

只想用每日汇总时，每行填写 `YYYY-MM-DD,次数`。以下三行截至 3 月 1 日，2024 年合计 9 次，2025 年合计 2 次。

```text
2024-02-29,5
2024-03-01,4
2025-03-01,2
```

次数为正整数，同日数据会累加，可与单次提交的日期混用。单日最多 4,294,967,295 次。切换 UTC 只会调整带时间和时区的记录。未提供的日期按零次计算，建议两年使用相同的仓库和作者筛选条件。

下载 SVG 或 2880 × 1640 的 PNG，与 README 放在同一目录，再点「复制 Markdown」。文件名包含两个年份和截止日。分享前请确认标题和每日活动规律可以公开。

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
node cli.cjs --sample --zh --compare 2025 --year 2026 --through 09-30 --theme lagoon --title "午夜电台" --out pair.svg
git -C ../your-repo log --format=%aI | node cli.cjs --zh --title "周末项目" --theme lagoon --out year.svg
node --test test.cjs
```

用 `--compare` 指定 A 面年份，`--year` 指定 B 面年份。省略 `--through` 时自动选择截止日。单年模式加入 `--banner` 可导出 3:1 横幅，默认导出方形封面。默认使用输入中最近的年份。可以用 `--year 2025` 指定年份，`--utc` 按 UTC 日期统计，`--zh` 使用中文标签。配色可选 `cayenne`、`lagoon`、`citrus`、`nocturne`。同时省略 `--out` 和 `--picture` 会把一张 SVG 写到标准输出。

## 怎么读这张唱片

从正上方的一月开始顺时针看。每个有提交的日子占一条线，长度按当天提交数的平方根缩放，全年最忙的那天最长。内圈曲线把含当天在内的近七天做平滑处理，年初按已有天数计算。并列峰值显示最早的一天，连续天数每年重新统计。横幅下方的柱形图显示各月的提交总数，实色柱表示提交最多的月份。

输入上限 16 MiB，支持 `2025-01-01T01:00:00+09:00` 和 `2025-02-01`。默认按作者当地日期统计，勾选 UTC 后第一条会落在 2024 年 12 月 31 日。只有日期的行不受时区影响。不同分支、浅克隆和作者过滤会改变结果。

内置日期均为虚构。应用在浏览器本地运行，无需 GitHub 令牌。导出的图片会展示标题和按天统计的活动规律，分享前请确认。

可选的离线浏览器测试需要 Playwright 和它配套的 Chromium，运行 `node browser.cjs` 即可。将环境变量 `VINYL_BROWSER` 设为 `chrome` 或 `msedge` 可使用已安装的浏览器。应用和命令行工具本身无需安装依赖。

[反馈问题](https://github.com/technology1521/commit-vinyl/issues/new)时，请用几行虚构时间、所选年份和 UTC 设置说明情况，省去私有提交记录。
