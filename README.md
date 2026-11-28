# Mini Apps

A dashboard of small React apps. Each app opens at its own link (`#/visiting-card`, `#/weatherme`) and its code only loads when opened.

```bash
cp .env.example .env   # add your free weatherapi.com key
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

**Deploying (Vercel):** import the repo, keep the Vite defaults, and add `VITE_WEATHER_API_KEY` under Environment Variables. Routing is hash-based, so no rewrites are needed.

## Apps

| App | Folder | What it does |
| --- | --- | --- |
| Visiting Card Studio | `src/apps/VisitingCard` | 14 front/back card designs → fill details → download PDF/PNG |
| WeatherMe | `src/apps/WeatherMe` | Live weather (weatherapi.com) with an animated sky, 24 h + 3-day forecast |

## Add a new mini app

1. Create `src/apps/MyApp/MyApp.jsx` with a default-exported component (and its own `MyApp.css` if needed; prefix class names, e.g. `.ma-`, so styles don't clash).
2. Add one entry to `src/apps/registry.jsx`:

   ```jsx
   {
     id: 'my-app',                       // URL: #/my-app
     name: 'My App',
     description: 'One sentence about what it does.',
     tags: ['Tool'],
     accent: '#16a34a',
     load: lazy(() => import('./MyApp/MyApp')),
     // thumb: <div>…</div>              // optional preview art for the dashboard card
   },
   ```

That's it: the dashboard card, the link and the "All apps" bar come from the registry.

Shared base styles (font, resets, `.sr-only`, dashboard, top bar) live in `src/index.css`.
