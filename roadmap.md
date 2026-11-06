# Content Map Tree — build roadmap

1. [x] Enable Lovable Cloud, email sign-in, Perplexity connector
2. [x] Database schema: content_maps, saved_posts, buffer_connections, buffer_oauth_states
3. [x] Design system (Buffer-inspired purple + green) in src/styles.css
4. [x] Server: AI gateway helpers, Perplexity research with AI fallback, map + post generation
5. [x] Auth: /auth email sign-in/sign-up route; _authenticated /app route
6. [x] Core UI: input screen, interactive mind map (pan/zoom, expand/collapse, selection)
7. [x] Content workspace: platform selector, generate/regenerate, edit, copy, save
8. [x] Saved maps + saved posts persistence
9. [x] Buffer OAuth flow (public client, PKCE — only BUFFER_CLIENT_ID needed) + save-to-Buffer drafts
10. [x] End-to-end verification (Playwright), head metadata, responsive check

Open items:
- Live OAuth grant: user clicks Connect Buffer and approves the Buffer consent screen (cannot be automated here)
- Republish so the published app picks up the saved BUFFER_CLIENT_ID (last check reported notconfigured in production)
