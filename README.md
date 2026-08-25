# RevieWise

RevieWise is an explainable review intelligence and moderation platform.

## Run locally

```bash
npm install
npm --prefix client install
npm --prefix server install
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:4000`.

Demo login credentials for the API: `maya@reviewise.app` / `demo123`.

The current MVP includes seeded product data, a product catalogue, moderation queue, explainable multi-factor risk scoring, JWT login endpoint, and an Express API boundary ready for MongoDB and a Python ML service.
