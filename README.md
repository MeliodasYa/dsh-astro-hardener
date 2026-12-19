# dsh-astro-hardener

Zero-token Astro SSR & Island security auditor: flags unescaped set:html={...} XSS sinks, astro.config disabling security.checkOrigin:false, sensitive PUBLIC_ env vars, unvalidated Astro.redirect(url.searchParams), and client:* islands receiving credential props, with an Astro middleware guard.

Built for **DeepSeek Harness (`dsh`)**: zero npm dependencies, zero LLM tokens, owner-only API routes.

## Agent tools

- `astro_hardener_scan`: Scan .astro and Astro config files for set:html XSS, checkOrigin:false, sensitive PUBLIC_ envs, open Astro.redirect, and private client:* island props.
- `astro_hardener_generate_middleware`: Generate zero-dep Astro defineMiddleware security headers & island DTO sanitizer from 'defaultPath=/ strictOrigin=true'.

## Develop

```bash
npm run check
```

## License

MIT
