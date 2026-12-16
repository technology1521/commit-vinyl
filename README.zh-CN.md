# Commit Vinyl · 把一年刻成唱片

**[在线做唱片](https://technology1521.github.io/commit-vinyl/)** · [English](README.md) · [下载单文件](https://github.com/technology1521/commit-vinyl/releases/latest/download/commit-vinyl.html) · [下载 ZIP](https://github.com/technology1521/commit-vinyl/archive/refs/heads/main.zip) · [MIT 许可](LICENSE)

**把一年的 Git 提交变成黑胶唱片封面。** 只需要每次提交的日期。导出 2400 × 2400 的 PNG 做年终总结，也可以把 SVG 放进仓库的 README。

![Commit Vinyl 橘红唱片封面，使用虚构示例数据](preview.webp)

## 做一张自己的唱片

1. 解压后双击 **index.html**，用内置示例试试四种配色。右上角可切换语言。
2. 在想展示的 Git 仓库中执行 `git log --format=%aI`，把日期粘贴进「提交日期」。也可以直接打开 UTF-8 文本，每行一个日期。
3. 写标题、选年份，移动鼠标或拖动日期滑块查看某天的提交数。选「下载 PNG」或「下载 SVG」。

默认统计当前 HEAD 能追溯到的所有作者和合并提交。只看自己的非合并提交，可以用 `git log --author="你的名字" --no-merges --format=%aI`。作者过滤使用正则表达式。如果 Git 进入分页显示，按 **q** 退出。

## 命令行导出

在解压目录运行，使用 Node.js 22 或更新版本，无需安装依赖。第二行的仓库路径请换成自己的。

```sh
node cli.cjs --sample --zh --title "夜班" --out sample.svg
git -C ../your-repo log --format=%aI | node cli.cjs --zh --title "周末项目" --theme lagoon --out year.svg
node --test test.cjs
```

默认使用输入中最近的年份。可以用 `--year 2025` 指定年份，`--utc` 按 UTC 日期统计，`--zh` 使用中文标签。配色可选 `cayenne`、`lagoon`、`citrus`、`nocturne`。省略 `--out` 会把 SVG 写到标准输出，指定输出路径时只创建新文件。

## 怎么读这张唱片

从正上方的一月开始顺时针看。每个有提交的日子占一条线，长度按当天提交数的平方根缩放，全年最忙的那天最长。内圈曲线把含当天在内的近七天做平滑处理，年初按已有天数计算。并列峰值显示最早的一天，连续天数每年重新统计。

输入上限 16 MiB，支持 `2025-01-01T01:00:00+09:00` 和 `2025-02-01`。默认按作者当地日期统计，勾选 UTC 后第一条会落在 2024 年 12 月 31 日。只有日期的行不受时区影响。不同分支、浅克隆和作者过滤会改变结果。

内置日期均为虚构。应用在浏览器本地运行，无需 GitHub 令牌。导出的图片会展示标题和按天统计的活动规律，分享前请确认。反馈问题时建议只附几行虚构日期和预期结果。
