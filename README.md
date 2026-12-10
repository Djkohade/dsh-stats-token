# dsh-stats-token · Stats Token

DeepSeek Harness plugin: a sidebar panel that shows token usage across all
chats (every stored session and the whole history) — per day (today/yesterday),
per month, all time, broken into input / output / total, with daily and hourly
charts, calendar day/range selection, and a per-model breakdown.

Interface is localized (English by default, also RU/DE/ES/FR/PT/JA/ZH).
See [docs/DETAIL.md](docs/DETAIL.md) for details.

## Install

```sh
dsh plugin add ./dsh-token-stats
```

or add the directory through **Plugins → Add plugin** in the Web GUI.

## Structure

- `index.js` — Host half: aggregates token `usage` from every stored session
  log and serves it over the authenticated `webServer` route `/token-stats`.
- `client.js` — Browser half: right-sidebar panel and header button, fetches
  and renders the stats.
- `cordis.patch.yml` — bundle patch inserting the plugin row.

## License

MIT © Djkohade