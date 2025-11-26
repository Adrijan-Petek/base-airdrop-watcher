# Base Airdrop Watcher

A professional **Next.js + TypeScript** web app that lets users paste a Base wallet
address and see a *simulated* list of potential airdrop opportunities.

> ⚠️ All data is mocked for demo purposes. This is a starter kit you can wire up to
real indexers or APIs.

## Tech stack

- Next.js 14 (Pages router)
- TypeScript
- Simple, responsive custom CSS
- API Route for airdrop scanning
- GitHub Actions CI (build on every push)
- Vercel-ready configuration

## Getting started

```bash
npm install
npm run dev
```

Visit http://localhost:3000

## Production build

```bash
npm run build
npm start
```

## Deploying to Vercel

1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Use default settings (Next.js autodetected).
4. Deploy.

## Customizing

- UI: edit `styles/globals.css` and `pages/index.tsx`
- API logic: edit `pages/api/airdrop.ts`
- Types: see `types/airdrop.ts`

## Disclaimer

This project is for **educational and demonstration** use only and must not be used
as a real airdrop eligibility source or financial advice.
