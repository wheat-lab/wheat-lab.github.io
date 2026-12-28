# WHEAT Lab

Website for the Well-being, Health, Early Adaptation and Thriving Lab at the University of Idaho.

## Edit on GitHub

This repository and its commit history are public. Anyone can read changes as soon as you commit on GitHub or push from your computer. The [live website](https://wheat-lab.github.io/) updates only after you manually [publish to GitHub Pages](#publish-to-github-pages).

Open a file below, select the pencil icon, edit the text and review the diff before committing. Keep JSON keys, double quotes and commas intact.

| What to change | File |
| --- | --- |
| Welcome text | [home.json](src/content/home.json) |
| Research areas and Work in Progress | [research.json](src/content/research.json) |
| Selected Publications | [publications.json](src/content/publications.json) |
| People, bios, portrait filenames, framing and links | [team.json](src/content/team.json) |
| Alumni names and years | [alumni.json](src/content/alumni.json) |
| Recruitment and graduate program links | [join.json](src/content/join.json) |
| Undergraduate application questions and email subject | [application.json](src/content/application.json) |
| Address and email | [contact.json](src/content/contact.json) |
| Photos, SVG logo and social preview image | [public/media](public/media) |
| Navigation, page descriptions and public site URL | [pages.js](src/pages.js) |
| Banner titles and layout | [App.jsx](src/App.jsx), [styles.css](src/styles.css), [academic.css](src/academic.css), [team.css](src/team.css) |

**To add a publication**, copy one entry under the relevant area in [publications.json](src/content/publications.json). Keep entries in display order. The area key matches the corresponding `id` in [research.json](src/content/research.json). Enter the DOI once, starting with `10.`. Use `pages` for a page range or article number and omit `issue` if there is none. The site formats the journal and volume in italics, displays the full DOI as plain text and links `[PDF]` to the publisher through that DOI.

**To add a member**, copy a record in [team.json](src/content/team.json) and fill in a unique `id`, `name`, `role` and `bio`. For a portrait, upload the image to [public/media](public/media) and use just the filename for `photo`. You can omit `photo`, `links` and `crop`.

**Undergraduate applications** open on a separate page under Join Us. Give each field a unique `id`. Use `fewerThan` for an exclusive word limit and double asterisks for emphasis in hints. Set `emailLabel` to shorten a question in the review and email only. Students review their answers and send them from their own email account to the address in [contact.json](src/content/contact.json).

Students can attach an optional curriculum vitae in their email application before sending. Back and Forward move between the form and review while the page stays open. Only the review step is recorded in browser history. Refreshing or leaving the application can clear the answers. The site does not collect files, store answers or send applications.

## Local review

Use Node.js 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile` once, then `pnpm dev`. Open [the local site](http://127.0.0.1:5180/).

Run `pnpm check` to check publication records, research area IDs, portrait files, alumni names and years, application fields, email and graduate links. Both builds run these checks.

For browser tests, install Chromium once with `pnpm exec playwright install chromium --only-shell`. Run `pnpm test` to build the release and start a temporary preview on port 4182. Playwright checks the metadata, logo, styles and navigation on every page. It also tests form validation, Back and Forward, email drafts, copying, instructions without JavaScript and phone address wrapping. Tests use fictional answers and never send email or write to your clipboard.

| Purpose | Build | Preview |
| --- | --- | --- |
| Review with indexing disabled | `pnpm build` | `pnpm preview` on [port 4180](http://127.0.0.1:4180/) |
| Check the public version locally | `pnpm build:release` | `pnpm preview:release` on [port 4181](http://127.0.0.1:4181/) |

## Publish to GitHub Pages

1. Review the changes on `main`. Check the five tabs and application on desktop and phone.
2. Open [Actions → Publish WHEAT Lab](https://github.com/wheat-lab/wheat-lab.github.io/actions/workflows/publish.yml). Choose **Run workflow**, select `main` and confirm **Run workflow**.
3. Wait for **build**, **deploy** and **verify** to pass, then review [the live website](https://wheat-lab.github.io/).

The [workflow](.github/workflows/publish.yml) publishes only the tested files in `dist-release/`. It then checks the public URLs and compares the downloaded files with that build. If only **verify** fails, the site has already deployed. Check the paths in the log and retry the failed job if cached files are still updating.

The local review build keeps `noindex,nofollow`. Keep both output directories out of Git.
