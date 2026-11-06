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

## Technical rules

- `@tanstack/start-server-core`'s `createStartHandler.js` contains dynamic `import("#tanstack-start-entry")` / `import("#tanstack-router-entry")` specifiers that only the TanStack Vite plugin can resolve. The Vite dep optimizer cannot, so `vite optimize` fails silently and every `/node_modules/.vite/deps/*` request in the dev server hangs forever — symptom: pages render via SSR but nothing hydrates and `/app` (ssr:false) shows blank. Fix applied 2026-11-06: added `/* @vite-ignore */` to both dynamic imports in `/persist/node_modules/@tanstack/start-server-core/dist/esm/createStartHandler.js`. If this reappears after a dependency reinstall, re-apply that patch.
- The blank-`/app` diagnosis method: SSR pages rendering with zero hydration means the module graph stalls; check whether `/node_modules/.vite/deps/` is empty and requests to `react.js?v=...` hang, before suspecting app code.
