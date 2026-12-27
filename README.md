# WHEAT Lab

Website for the Well-being, Health, Early Adaptation and Thriving Lab at the University of Idaho. This React and Vite project contains its own content, styles, images and fonts.

## Preview

Use Node.js 24 and pnpm 11.25.0. Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local website](http://127.0.0.1:5180/). Changes appear as you save. Press Ctrl+C to stop the server.

## Edit the site

| Content | File |
| --- | --- |
| Home, navigation and page headings | [src/App.jsx](src/App.jsx) |
| Research, Join Us, Contact and profile links | [src/content.json](src/content.json) |
| Team biographies, roles, photos and cropping | [src/team.json](src/team.json) |
| Photos, logo and fonts | [public/media](public/media) |
| Page layout, typography and team layout | [styles.css](src/styles.css), [academic.css](src/academic.css), [team.css](src/team.css) |

When editing on GitHub, open a file, select the pencil icon, review the diff and commit your changes. Keep JSON valid and preserve the HTML tags inside the text fields.

## Check the build

```sh
pnpm build
pnpm preview
```

Open [the built site](http://127.0.0.1:4180/). Check all five tabs at desktop and phone widths. The generated `dist/` directory can be served at a domain root or in a project subdirectory. Keep it out of Git.

Publishing is separate from saving changes. Before a public launch, review the robots directive in [index.html](index.html).
