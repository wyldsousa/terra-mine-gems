<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep Atlas calendar-event accounting and one-time saved-parameter migration isolated in its own calculation module; Fortune retains its existing event projection behavior.
- Identify game-specific calculation behavior through parameter game identity, not editable event names, so player settings cannot select the wrong engine.
- Public rankings use a narrowly projected SQL RPC that enforces opt-in and per-field consent; raw profile/stat rows are owner-readable only to prevent bypassing privacy in direct requests.
- Load public ranking snapshots once on route entry or explicit manual refresh; disable background polling, focus/reconnect refresh and automatic retries to avoid competing requests. Publish calculator summaries only on explicit profile save, preserving remote summaries when this device has no local game data.
- Store each calculator's real daily, weekly and annual projection in public summaries; never derive Atlas annual income by multiplying its monthly estimate.
- Land Rent uses an isolated typed calculation/goal module and shared-mode page views; owner-keyed local state and explicit consent summaries preserve privacy without changing other game engines.
- Persist the calculator selected before entering Land Rent and share its GPS mark across the selector and heading; this keeps return navigation and placeholder identity consistent without changing calculator data.
- Bound individual public ranking requests with a timeout and log only sanitized failure codes; expose manual retry without scheduled retry loops so stalled connections cannot trap the page.
- Ranking public reads prefer a complete runtime URL/public-key pair and fall back to a complete bundled public pair for external hosts; never mix pairs or use privileged keys, so Vercel can use the same consent RPC without runtime-only configuration.
- Global appearance is controlled by one root ThemeProvider using semantic tokens, guest/owner local keys and an owner-only profile preference; it never writes calculator state or public ranking summaries.
- Ranking expansion slices the existing consent snapshot in stable batches without changing its RPC/manual loading policy; each public game detail is independently expandable.
- Public coin-profile reports filter the existing consent RPC snapshot by its UTC calendar month and refresh only when that month changes; this preserves archived transactions and avoids ranking polling.
- Deployments without LOVABLE_API_KEY (Vercel) relay chat AI to the Lovable-hosted /api/public/chat-relay with the user's bearer token, which the relay re-verifies; the managed key cannot be copied to external hosts.
