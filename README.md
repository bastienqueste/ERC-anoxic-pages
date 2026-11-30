# ANOXIC project website

Static website for the ERC Consolidator Grant **ANOXIC** (*Assessing Nanomolar OXygen Impacts on biogeochemical Cycles in oxygen minimum zones*, grant 101316579), hosted on GitHub Pages. It has no build step and no dependencies: plain HTML/CSS/JS with content in JSON files.

## Publish on GitHub Pages

1. Create a repository (e.g. `flow-lab/anoxic`) and push the contents of this folder to `main`.
2. In **Settings → Pages**, set *Source* to "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site will be served at `https://<org>.github.io/<repo>/`. For a custom domain (e.g. `anoxic.flow-lab.org`), add a `CNAME` file containing the domain and a DNS CNAME record pointing to `<org>.github.io`.

`.nojekyll` tells GitHub Pages to serve the files as they are.

## Editing content

| What | Where |
|---|---|
| News items | `data/news.json` (newest first; see `NEWS_AGENT.md`) |
| Team, collaborators, partner projects | `data/team.json` (add photos under `assets/img/team/` and set `photo`; set `status` to `active` once someone is hired; add `applyUrl` for adverts) |
| Gantt chart, field campaigns, conferences | `data/timeline.json` |
| Project text, objectives | `index.html`, `project.html` |

Validate after editing: `python3 scripts/validate_news.py` (this also runs automatically through GitHub Actions on every push that touches `data/`).

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000. (Opening the HTML files directly with `file://` won't load the JSON data.)

## ERC / EU acknowledgement

Every page shows the "Funded by the European Union" emblem and the standard ERC disclaimer in the band above the footer. To add the **ERC logo**, download it from the ERC communication toolkit and save it as `assets/img/erc-logo.png`; it appears automatically. The EU emblem is drawn to the official specification (`assets/img/eu-emblem.svg`); you can swap in the official "Funded by the European Union" artwork if you prefer. If your grant agreement number differs from the proposal number (101316579), update it in the footer of each HTML page and in `project.html`.

## Monthly news by an AI agent

`NEWS_AGENT.md` holds the agent's instructions: sources, item schema, style and validation. A scheduled agent with write access to this repository should follow that file, run the validator and commit as `news: update for <Month YYYY>`.
