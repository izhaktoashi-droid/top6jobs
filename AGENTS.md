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

- Keep Israeli locality choices in a bundled, source-attributed dataset and use the shared searchable combobox for filters and publishing, so selection works without a live third-party request.
- Keep experience options and salary formatting in shared job utilities, so publishing and displayed listings use the same units.
- Use a shared wa.me contact URL for visitor-initiated WhatsApp chats; no messaging connector is needed for click-to-chat.
- Store work-location flags alongside jobs and expose them through the public creation RPC; preserve the six main criteria as the numbered listing.
- AI extracts a reviewable draft through a bounded public server function using streamed structured Responses output; missing facts remain blank and publication requires explicit confirmation.
- Reveal job email through the shared JobContact control and record interest with the active-job-only counter RPC; contact stays accessible if counting fails, and clicks are not confirmed applications.
- Filter regions with the bundled CBS district map (North/Haifa: north; Southern: south; remaining districts: center), and share non-overlapping salary ranges in job utilities so filters work offline without changing publishing fields.
- Keep decorative background artwork in BackgroundArt with token-based CSS transforms, no pointer events, and a reduced-motion fallback so animation never obstructs job interactions.
- Keep administrator roles in protected user_roles; authenticate personal-area server functions, check roles before deletion, and enforce matching database policies so clients cannot self-promote or bypass removal permissions.
- Keep one root account-session listener and a client-only authenticated layout; clear protected query data on sign-out to prevent stale account access.
