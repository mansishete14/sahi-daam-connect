# SAHI DAAM — prototype roadmap

## Done
- Design system (soft green / cream / earthy tokens, Baloo 2 + Mukta)
- i18n provider (Marathi / Hindi / English) + language selector
- Mock app store (login, booking, queue simulation, check-in, offline, re-route)
- Farmer: login + OTP, registration, dashboard, smart booking, digital token,
  live queue, arrival alert, GPS check-in, crop prices + trend chart, payment
  tracking, today's journey, best-centre finder, emergency re-routing,
  government store, profile
- Floating multilingual voice assistant on every farmer screen
- Centre admin dashboard: stats, live queue, queue table, procurement process
  stepper, AI congestion forecast + charts
- District command dashboard: centre map, stats, Recharts analytics suite
- PWA manifest + service worker

## Next (backend connect)
- Replace `src/lib/demo-data.ts` + `src/lib/app-store.tsx` mutations with API calls
- Real OTP auth, real GPS, real mandi price feed, push notifications
- Move i18n dictionaries in `src/lib/i18n.tsx` to i18next resource bundles
