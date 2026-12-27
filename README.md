# WHEAT Lab

Website for the Well-being, Health, Early Adaptation and Thriving Lab at the University of Idaho.

## Edit on GitHub

Open a file below, select the pencil icon, edit the text and review the diff before committing. Keep JSON keys, double quotes and commas intact. Saving changes does not publish the website.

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

**To add a member**, upload the portrait to [public/media](public/media), copy a member record in [team.json](src/content/team.json) and give it a unique `id`. Use just the filename for `photo`. The `links` and `crop` fields are optional.

**Undergraduate applications** open on a separate page under Join Us. Give each field a unique `id`. Use `fewerThan` for an exclusive word limit and double asterisks for emphasis in hints. Set `emailLabel` to shorten a question in the review and email only. Students review their answers and send them from their own email account to the address in [contact.json](src/content/contact.json).

Students can attach an optional curriculum vitae in their email application before sending. Back and Forward move between the form and review while the page stays open. Only the review step is recorded in browser history. Refreshing or leaving the application can clear the answers. The site does not collect files, store answers or send applications.

## Local review

Use Node.js 24 and pnpm 11.25.0. Run `pnpm install --frozen-lockfile` once, then `pnpm dev`. Open [the local site](http://127.0.0.1:5180/).

Run `pnpm check` to check publication records, research area IDs, portrait files, alumni names and years, application fields, email and graduate links. Both builds run these checks.

For browser tests, install Chromium once with `pnpm exec playwright install chromium --only-shell`. Run `pnpm test` after editing the application or contact page. Playwright builds the release site, starts a temporary local preview on port 4182 and checks form validation, Back and Forward, email drafts, copying, instructions without JavaScript and phone address wrapping. Tests use fictional answers and never send email or write to your clipboard.

| Purpose | Build | Preview |
| --- | --- | --- |
| Review with indexing disabled | `pnpm build` | `pnpm preview` on [port 4180](http://127.0.0.1:4180/) |
| Check the public version locally | `pnpm build:release` | `pnpm preview:release` on [port 4181](http://127.0.0.1:4181/) |

## Before publishing

Check the public address in [pages.js](src/pages.js) and the [social sharing image](public/media/wheat-lab-share.jpg). The release build generates a separate HTML file for each page, with its own canonical address and sharing metadata. It removes `noindex,nofollow` only in `dist-release/`. Test the five tabs and the application page on desktop and phone. Check the optional CV reminder, email draft and long-answer copy option without sending email. In the release preview, reload a phone-sized page with JavaScript blocked. All five navigation links should be usable and the application page should show the questions and email instructions. With JavaScript enabled, check the collapsible menu.

Only deploy the contents of `dist-release/` to the root of the lab website when ready. Neither build uploads files. Keep both output directories out of Git.
