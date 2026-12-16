# Commit Vinyl

**[Make a record](https://technology1521.github.io/commit-vinyl/#en)** · [简体中文](README.zh-CN.md) · [Offline HTML](https://github.com/technology1521/commit-vinyl/releases/latest/download/commit-vinyl.html) · [Download ZIP](https://github.com/technology1521/commit-vinyl/archive/refs/heads/main.zip) · [MIT](LICENSE)

**Turn a year of Git commits into a record sleeve or a GitHub profile banner.** Paste one date per commit. Save a local SVG or print a PNG. Works offline.

[How did four commits in 2025 become one, then zero?](https://technology1521.github.io/notes/git-year-count/) Change the time field, switch to UTC or skip a merge in a five-commit example.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="./banner.svg">
  <img alt="Night shift · 2026 Git record with 954 commits, 261 active days, longest streak of 15 days, peak of 11 commits on 2026-07-14." src="./banner.svg">
</picture>

## Match your reader’s light or dark theme

The banner above shows the same sample dates in [light](./banner.svg) and [dark](./banner-dark.svg) inks. A reader without theme support gets the light image.

1. [Open Light & dark README](https://technology1521.github.io/commit-vinyl/?layout=banner&picture=1#en). Paste your dates and pick a square, banner or two-year comparison. Choose an ink for the light image. The dark image uses Nocturne. Selecting Nocturne sets the light image to Lagoon.
2. Leave the file name empty for automatic naming or enter a stem like `profile`. **Download ZIP** saves both SVGs and a Markdown file in one download. Each preview also saves its own SVG.
3. Extract both SVGs next to `README.md`. Click **Copy Markdown** in the theme panel and paste the `<picture>` block with blank lines around it. Commit the two images and the edited README. The snippet uses relative paths and includes the stats as alt text. If you rename or move the images, update both `srcset` paths and the fallback `src`.

Use 1–60 letters, digits, internal spaces, hyphens or underscores. Start with a letter or digit. Omit the extension. The name `profile` produces `profile-light.svg` and `profile-dark.svg`.

With Node.js 22+ in a Git clone of this project, try real author dates from the first five commits. The resulting record has five commits on two active days. To include newer commits, remove the revision from the Git command.

```sh
git log 8b9dde41ba --format=%aI | node cli.cjs --banner --title "First pressing" --picture profile
```

The CLI writes two new SVGs and prints the snippet. You can include an existing directory in the stem, such as `--picture ../my-project/profile`. Place the README beside the images. Existing files are preserved. Use `--picture` or `--out` separately.

## Add a record to your README

1. [Open the banner editor](https://technology1521.github.io/commit-vinyl/?layout=banner#en) or choose **README banner** in the offline app. The example above uses synthetic dates. Replace them with your own using the steps below.
2. Save the SVG or the 2880 × 960 PNG next to `README.md`. **Copy Markdown** uses the last download’s extension and includes your title and stats as alt text. If clipboard access is unavailable, copy the selected text manually.
3. Paste the snippet into `README.md` and commit both files. Keep the suggested filename or edit its relative path in the snippet. The banner contains no watermark. **Add a credit link** optionally adds a separate line below it.

The image is a snapshot. To refresh it, replace the image and update the alt text with a new snippet.

[Watch the 12-second demo and try four dates across two time zones](https://technology1521.github.io/notes/year-in-git/) to see why a January 1 commit can appear on last year's record.

## Compare two years on one card

[Walk through a January–September comparison](https://technology1521.github.io/notes/compare-git-years/) with two sets of dates and a shared cutoff.

[Open Compare](https://technology1521.github.io/commit-vinyl/?layout=compare#en) or choose **Compare** in the offline editor. Pick two distinct years from the data. Enter an inclusive month and day such as `09-30`, or `12-31` for full years. **Auto** uses the earlier month and day of the two last recorded commits. Set your own cutoff if you know the actual history window.

![After hours · Git comparison, 01-01 through 09-30. 2025 (273 days), 690 commits, 176 active days, longest streak of 11 days. 2026 (273 days), 698 commits, 196 active days, longest streak of 15 days.](./comparison.svg)

Both records start on January 1 and use the same peak to scale daily marks. The footer shows B minus A. Drag the slider to read the same date on both records. February 29 stays on a leap year's record and appears as a dash on a common year. Each center shows the actual number of calendar days. A manual cutoff must exist in both years. Auto falls back to February 28 when needed.

To share only daily totals, paste one `YYYY-MM-DD,count` per line. These three rows give 9 commits in 2024 and 2 in 2025 through March 1.

```text
2024-02-29,5
2024-03-01,4
2025-03-01,2
```

Counts are positive integers. Duplicate dates add up, including any single commit lines. Each day can hold up to 4,294,967,295 commits. Daily totals already have calendar dates, so switching to UTC only changes timestamped lines. Missing dates count as zero. Use matching repository and author filters for a useful comparison.

Save the SVG or the 2880 × 1640 PNG next to your README, then choose **Copy Markdown**. The filename includes both years and the cutoff. The card reveals daily activity patterns and the title you chose.

## Press your first record

![Commit Vinyl editor with a square 2400 × 2400 record sleeve and synthetic Git dates](preview.webp)

1. Extract the ZIP and open **index.html**. Try the four inks with the built-in sample.
2. Run `git log --format=%aI` inside your repository. Copy the dates into **Commit dates**, or open a UTF-8 text file with one date per line.
3. Give the sleeve a title and pick a year. Hover over the grooves or drag the slider to read one day. Choose **Save PNG** or **Save SVG**.

For a personal record on a team project, use `git log --author="Your Name" --no-merges --format=%aI`. Git treats the author filter as a regular expression. The default command includes every author and merge reachable from HEAD. Press **q** to leave Git’s pager if needed.

## Make an SVG in the terminal

With Node.js 22 or later, run the following in the extracted folder. There is nothing to install.

```sh
node cli.cjs --sample --title "Night shift" --out sample.svg
node cli.cjs --sample --banner --title "Night shift" --out profile.svg
node cli.cjs --sample --compare 2025 --year 2026 --through 09-30 --theme nocturne --title "After hours" --out pair.svg
git -C ../your-repo log --format=%aI | node cli.cjs --title "Side projects" --theme lagoon --out year.svg
node --test test.cjs
```

Use `--compare` for side A and `--year` for side B. Omit `--through` for Auto. For a single year, use `--banner` for a 3:1 SVG or omit it for a square sleeve. The CLI chooses the latest year in your data. Set `--year 2025` for another year, `--utc` for UTC day boundaries, or `--zh` for Chinese labels. Ink choices are `cayenne`, `lagoon`, `citrus` and `nocturne`. Omit both `--out` and `--picture` to stream a single SVG to stdout.

## Read the grooves

January starts at 12 o’clock. Follow the record clockwise. Each active day gets a line whose length is proportional to the square root of its commit count, scaled to that year’s busiest day. The inner curves smooth the preceding seven days including today, using available days at the start of January. Equal peaks show the earliest date. Streaks reset on January 1. Banner bars compare monthly commit totals. Solid bars mark the busiest months.

The artwork shows the selected Git history. Different branches, shallow clones and author filters can produce different records. The browser reads up to 16 MiB of ISO timestamps like `2025-01-01T01:00:00+09:00` or dates like `2025-02-01`. Dates retain the written calendar day by default. Checking UTC moves the first example to December 31, 2024. Date-only lines stay on the same day.

The demo uses invented dates. The app runs locally without analytics, a GitHub token or a backend. Exported artwork reveals the title and daily activity pattern. Check both before sharing.

For an optional offline browser check, run `node browser.cjs` with Playwright and its Chromium browser installed. Set `VINYL_BROWSER` to `chrome` or `msedge` to use a local browser. The app and CLI have no dependencies.

[Report a problem](https://github.com/technology1521/commit-vinyl/issues/new) with a few fictional timestamps, the selected year and the UTC setting. Leave out private history.
