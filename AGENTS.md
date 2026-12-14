<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Repository imports preserve local secrets and Lovable project identity, and leave routeTree.gen.ts to the TanStack generator; this keeps external source updates compatible with the running preview.
- New routes must also be added to the route list in .github/workflows/static.yml.
- Per-page rules (data sources, pre-registered docs, verdict wording) live in src/AGENTS.md; read it before changing any page.
- The history-atlas views (/aikakartta, /solmukohdat, /atlas) share browser-safe clustering, epoch and label helpers in src/lib/history-atlas.ts and one d3-zoom surface in src/components/HistoryAtlas.tsx; sharing preserves fixed node positions and consistent evidence boundaries.

- Links to standalone public HTML views must include index.html explicitly; the preview server does not resolve directory indexes, while explicit files also work on GitHub Pages.

- The exploratory Nordic mirror (/pohjoismainen-peili) uses pure helpers in src/lib/pohjoismainen-peili.ts and the stored GMD extract; fixed comparator membership, common calendar years and own-base growth prevent currency-level and missing-data artefacts. Ten-year outside-band runs are descriptive, never policy verdicts.
