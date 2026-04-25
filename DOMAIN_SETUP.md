# PokeSnipr Domain Setup

PokeSnipr is attached to these Vercel custom domains:

- `pokesnipr.com`
- `www.pokesnipr.com`

Vercel has accepted both domains and aliased the latest production deployment to them, but DNS is not pointed yet.

## Required DNS Records

At the DNS provider for `pokesnipr.com`, add:

```text
Type: A
Name: @
Value: 76.76.21.21
```

For `www`, add:

```text
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

If your registrar does not support that CNAME target, Vercel also showed this fallback:

```text
Type: A
Name: www
Value: 76.76.21.21
```

After the records are added, Vercel will verify the domains automatically. DNS propagation can take a few minutes, but sometimes takes longer.

## Current Live URLs

- Primary Vercel URL: `https://pokemon-market-hub.vercel.app`
- Custom domain once DNS resolves: `https://pokesnipr.com`
- WWW domain once DNS resolves: `https://www.pokesnipr.com`
