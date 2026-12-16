# Marriage Story

Interactive visual essay for [Diagram Chasing](https://diagramchasing.fun/2026/marriage-story) on how marriage and migration shaped India's voter rolls after the Special Intensive Revision (SIR), published in English (`/`) and Hindi (`/hi`).

## Development

```bash
pnpm install
pnpm dev
```

Common commands:

- `pnpm check` — Compile Paraglide messages, sync SvelteKit types, and run `svelte-check`.
- `pnpm lint` — Check Prettier formatting and ESLint rules.
- `pnpm build` — Generate Netlify `_redirects`, refresh `latest-posts.json` from RSS, build static output to `build/`, and inject ATProto link tags.
- `pnpm data` — Rebuild `src/lib/data/{figures,states,pools,voter_id_forms}.json` from local CSVs in `data/`.

## Structure

- `messages/{en,hi}.json` — All English and Hindi copy compiled by Paraglide (`project.inlang/`).
- `src/routes/+page.svelte` — Main scrollytelling essay.
- `src/lib/components/story/` — Scroll panels, prose wrappers, excess-removals roll, forms, and notes.
- `src/lib/components/charts/` — Household/wedding animations, age bands, sex ratios, records, and the India name map.
- `src/lib/data/` — Compiled datasets, localized name/state tables, and source URLs.
- `story.config.js` — Story metadata, canonical URL, and base path.
