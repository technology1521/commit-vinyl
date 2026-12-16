# Commit Vinyl

**[Make a record](https://technology1521.github.io/commit-vinyl/)** · [简体中文](README.zh-CN.md) · [Offline HTML](https://github.com/technology1521/commit-vinyl/releases/latest/download/commit-vinyl.html) · [Download ZIP](https://github.com/technology1521/commit-vinyl/archive/refs/heads/main.zip) · [MIT](LICENSE)

**Turn a year of Git commits into a record sleeve.** Print a 2400 × 2400 PNG for your year in review or keep the SVG in your README. All you need is one date per commit. Works offline.

![Commit Vinyl preview with an orange record sleeve and synthetic Git dates](preview.webp)

## Press your first record

1. Extract the ZIP and open **index.html**. Try the four inks with the built-in sample.
2. Run `git log --format=%aI` inside your repository. Copy the dates into **Commit dates**, or open a UTF-8 text file with one date per line.
3. Give the sleeve a title and pick a year. Hover over the grooves or drag the slider to read one day. Choose **Save PNG** or **Save SVG**.

For a personal record on a team project, use `git log --author="Your Name" --no-merges --format=%aI`. Git treats the author filter as a regular expression. The default command includes every author and merge reachable from HEAD. Press **q** to leave Git’s pager if needed.

## Make an SVG in the terminal

With Node.js 22 or later, run the following in the extracted folder. There is nothing to install.

```sh
node cli.cjs --sample --title "Night shift" --out sample.svg
git -C ../your-repo log --format=%aI | node cli.cjs --title "Side projects" --theme lagoon --out year.svg
node --test test.cjs
```

The CLI chooses the latest year in your data. Set `--year 2025` for another year, `--utc` for UTC day boundaries, or `--zh` for Chinese labels. Ink choices are `cayenne`, `lagoon`, `citrus` and `nocturne`. Omit `--out` to stream SVG to stdout. The file option only creates a new file.

## Read the grooves

January starts at 12 o’clock. Follow the record clockwise. Each active day gets a line whose length is proportional to the square root of its commit count, scaled to that year’s busiest day. The inner curves smooth the preceding seven days including today, using available days at the start of January. Equal peaks show the earliest date. Streaks reset on January 1.

The artwork shows the selected Git history. Different branches, shallow clones and author filters can produce different records. The browser reads up to 16 MiB of ISO timestamps like `2025-01-01T01:00:00+09:00` or dates like `2025-02-01`. Dates retain the written calendar day by default. Checking UTC moves the first example to December 31, 2024. Date-only lines stay on the same day.

The demo uses invented dates. The app runs locally without analytics, a GitHub token or a backend. Exported artwork reveals the title and daily activity pattern. Check both before sharing. To report a problem, include a couple of fictional date lines and the result you expected.
