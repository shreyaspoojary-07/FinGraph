# FinGraph
Hackathon MVP: dependency-aware financial spreadsheet.

## Setup
Install Node.js 22+, Git. Run `npm install`, `npm test`, `npm run dev`. Open the URL printed by Vite. Local calculations need no database.
For cloud persistence, copy `.env.example` to `.env`, supply MongoDB Atlas connection string and a long random DEMO_ACCESS_KEY, then run `npm run server` in a second terminal. Enter the same access key in the UI. Never commit .env.

## Deployment
Push repository to GitHub. Import into Vercel as Vite, set build command `npm run build`, output `dist`, and add MONGODB_URI and DEMO_ACCESS_KEY as server environment variables. Configure Atlas network access for the deployment environment. Deploy and smoke-test save/load. Shared demo key is not multi-user authentication.

## Demo
Edit B2 from 500 to 600: revenue 600000, profit 400000, margin 66.6667. Load 5K benchmark, then edit B2: 3 of 5003 formulas recalculated. Edit C1 to =C2 and C2 to =C1 to demonstrate cycle detection. Replace C1 with 7 to recover.

## Scope
Single sheet, 12 visible columns, expandable rows, numeric formulas and ranges, dependency inspector, what-if slider, JSON export, MongoDB persistence. Cycle errors also mark blocked downstream cells. Not Excel-compatible in all edge cases; no lookup functions, multi-user auth, worker, virtualization or full graph UI yet. Formula engine unit tests run independently; browser build and deployed API require dependency installation and credentials.
