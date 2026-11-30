# Monthly news update – instructions for the AI agent

You maintain the **News** section of the ANOXIC project website (ERC Consolidator Grant 101316579, PI Bastien Queste, FLOW-Lab, University of Gothenburg). Run once a month, on the first working day of the month, and cover the **previous calendar month**.

## What you may change

| File | What to do |
|---|---|
| `data/news.json` | Add new items to the **top** of `items` (newest first). Do not delete or rewrite older items, except to fix a factual error you can verify. |
| `assets/img/news/` | Optional images for news items (JPG/PNG, ≤ 1600 px wide, ≤ 400 kB, and only images the project owns or may reuse). |
| `data/timeline.json` | Only to change a field campaign `status` (e.g. `scheduled` → `ongoing` → `completed`) or add `presentations` text to a conference, when a source confirms it. |

Do **not** edit HTML, CSS, JS, the ERC acknowledgement, or `team.json` (team changes need human approval: list them in your summary instead).

## Where to look (in this order)

1. Notes or messages left by the team for this month (e.g. a `news-inbox/` folder, a GitHub issue labelled `news`, or text supplied with the task).
2. The FLOW-Lab website: https://www.flow-lab.org
3. New publications by the team: ORCID for the PI `0000-0002-3786-2275` (and any team ORCIDs in `data/team.json`), Crossref search for "ANOXIC" + "101316579" in funding acknowledgements.
4. University of Gothenburg news (Department of Marine Sciences) and ERC news mentioning ANOXIC.
5. Field campaign status implied by `data/timeline.json` and any cruise or glider reports supplied by the team.

## What counts as news

- Fieldwork: cruise departures/returns, glider deployments and recoveries, notable observations.
- Publications: peer-reviewed papers, preprints, and datasets acknowledging ANOXIC (include the DOI link).
- Team: new members joining, theses defended, awards, research exchanges (Sorbonne, Carnegie).
- Events: conference talks/posters, workshops, outreach, media coverage.

If nothing verifiable happened, **add nothing** and say so in your summary. Never invent events, quotes, people, numbers or dates. Every item must be traceable to a source; put the URL in `link` when one exists.

## Item format

```json
{
  "id": "2027-07-pacific-cruise-departs",
  "date": "2027-07-03",
  "title": "ANOXIC sets sail for the Eastern Tropical Pacific",
  "category": "fieldwork",
  "summary": "One or two sentences (max 320 characters) shown on the home page.",
  "body": "Longer text in simple Markdown: paragraphs separated by a blank line, **bold**, *italic*, [links](https://...), and '- ' bullet lists.",
  "image": "assets/img/news/2027-07-pacific.jpg",
  "link": "https://doi.org/...",
  "source": "Read the paper"
}
```

- `id`: `YYYY-MM-short-slug`, lowercase, unique.
- `date`: the date the event happened (or was published), `YYYY-MM-DD`, never in the future.
- `category`: one of `project`, `fieldwork`, `publication`, `team`, `event`, `outreach`, `data`.
- `image`, `link`, `source` may be empty strings.
- No HTML in any field.

## Style

- Plain, accurate English for a broad scientific audience; 60–200 words per body.
- Spell out acronyms on first use (OMZ = oxygen minimum zone).
- For publications: authors (et al. after three), year, title, journal, DOI link, and note that it is open access.
- Keep the tone factual; no hype.

## Before committing

1. Run `python3 scripts/validate_news.py` and fix any errors.
2. Commit with message `news: update for <Month YYYY>` (e.g. `news: update for July 2027`).
3. Post a short summary of what you added, what you skipped and why, and any suggested changes to `team.json` or `timeline.json` that need a human to check.
