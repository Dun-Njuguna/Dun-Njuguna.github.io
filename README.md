# dun-njuguna.github.io

All the text is in `content/`. Edit a file there, then run `npm run deploy`.

| File | What it holds |
|---|---|
| `site.json` | Browser title, search description, menu, section order, footer |
| `profile.json` | Name, role, intro, buttons, status line, photo |
| `work.json` | What you've built, and the pipeline chart |
| `stack.json` | Tools, in groups |
| `projects.json` | Project cards. The first one is shown wide |
| `experience.json` | Roles, certifications, education |
| `writing.json` | Articles |
| `contact.json` | Contact lines and profile links |
| `privacy.json` | Privacy policy |

- Sentences can use `[label](link)` and `**bold**`.
- Reorder or remove names in `sections` in `site.json` to move or hide a section.
- For a photo, put it in `static/` and write its file name in `photo` in `profile.json`. A CV works the same way: put the PDF in `static/` and add a button that links to its file name.
- Colours are at the top of `style.css`, light then dark.

`npm start` previews the site. `npm run deploy` builds it and pushes it to `gh-pages`. Run `npm install` once first.
