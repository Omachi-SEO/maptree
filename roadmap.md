# Content Map Tree — build roadmap

1. [x] Enable Lovable Cloud, email sign-in, Perplexity connector
2. [ ] Database schema: content_maps, saved_posts, buffer_connections, buffer_oauth_states
3. [ ] Design system (Buffer-inspired purple + green) in src/styles.css
4. [ ] Server: AI gateway helpers, Perplexity research with AI fallback, map + post generation
5. [ ] Auth: /auth email sign-in/sign-up route; _authenticated /app route
6. [ ] Core UI: input screen, interactive mind map (pan/zoom, expand/collapse, selection)
7. [ ] Content workspace: platform selector, generate/regenerate, edit, copy, save
8. [ ] Saved maps + saved posts persistence
9. [ ] Buffer OAuth flow (needs Buffer developer app client ID/secret from user) + save-to-Buffer drafts
10. [ ] End-to-end verification (Playwright), head metadata, responsive check

Open blockers:
- Perplexity live research currently returns insufficient quota (account balance) — app falls back to labelled AI suggestions
- Buffer OAuth needs BUFFER_CLIENT_ID / BUFFER_CLIENT_SECRET secrets before it can go live
