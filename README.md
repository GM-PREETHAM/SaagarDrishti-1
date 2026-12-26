<div align="center">

<img src="frontend/src/app/icon.svg" alt="SaagarDrishti logo" width="88" />

# SaagarDrishti

**An explainable, multi-agent marine advisory platform for the Indian coastline**

Ask about the sea in your own language and get a plain answer, with its sources, on a live map.

[![CI](https://github.com/GM-PREETHAM/SaagarDrishti-1/actions/workflows/ci.yml/badge.svg)](https://github.com/GM-PREETHAM/SaagarDrishti-1/actions/workflows/ci.yml)
![Node.js](https://img.shields.io/badge/Node.js-20.9+-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![PostGIS](https://img.shields.io/badge/PostgreSQL-PostGIS-4169E1?logo=postgresql&logoColor=white)

### [Open the live demo →](https://saagar-drishti.vercel.app/)

[Features](#features) · [Screenshots](#screenshots) · [How it works](#how-it-works) · [Setup](#setup) · [API](#api-reference) · [Documentation](#documentation)

<img src="docs/screenshots/readme/live-home.jpg" alt="SaagarDrishti home screen: the chat on the left, and a map of India with fishing zones and official warnings on the right" width="860" />

</div>

> [!WARNING]
> SaagarDrishti is a **research prototype for advice only**. It is not certified for navigation and has not
> been reviewed by a marine authority. Always check the official INCOIS and IMD bulletins, and ask your
> harbour, before going to sea.

## About

Small-boat fishermen need several things before a trip: where the official fishing zones are, how the sea
will be, which warnings are in force and which boundaries are near. Separate agencies publish these in
different formats, often in an unfamiliar language.

SaagarDrishti brings them together. A question goes to a team of cooperating agents, and the answer comes
back in simple words, on the map, with the source of every reading.

**It never invents marine data.** If a source cannot be reached, the answer says so. Missing information
never makes a trip look safer.

## Features

| Feature                       | What it does                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| 🐟 **Fishing zones**          | Shows official INCOIS Potential Fishing Zone lines with distance and direction         |
| 🌊 **Sea and weather**        | Waves, swell, wind, rain, sea temperature, chlorophyll and an estimated tide           |
| ⚠️ **Official warnings**      | Reads NDMA alerts and cyclone reports, and links to the official IMD bulletins         |
| 🧭 **Route comparison**       | Compares checked sea routes by distance, waves and wind, using A\* search              |
| 🗺️ **Boundary alerts**        | Tells a boat when a maritime boundary or protected area is near                        |
| 🛟 **Safety watch and SOS**   | Repeats safety checks during a trip and shows the rescue numbers in an emergency       |
| 🗣️ **10 languages and voice** | English, Hindi, Bengali, Tamil, Telugu, Malayalam, Kannada, Marathi, Gujarati and Odia |
| 👥 **Community reports**      | Fishermen can share catches, rough seas and hazards, with positions kept approximate   |
| 📴 **Works without a signal** | Opens offline and keeps a saved trip on the phone, marked with the time it was checked |
| 🔍 **Explained answers**      | Every answer has Details and Sources, and says what could not be checked               |

## Screenshots

|                                               Trip advice with a zone and route                                                |                                                     Answers in Indian languages                                                      |
| :----------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------: |
| <img src="docs/screenshots/phase-8a1/d1366-tomorrow.png" alt="Answer to Can I go fishing tomorrow, with a route on the map" /> |          <img src="docs/screenshots/phase-8b4/after-d1366-1-kannada.png" alt="A question asked and answered in Kannada" />           |
|                                                      **Live wind layer**                                                       |                                                     **Boundary near a harbour**                                                      |
|     <img src="docs/screenshots/map/desktop-6-layers-wind.jpg" alt="Map layers panel with the wind forecast switched on" />     | <img src="docs/screenshots/phase-8c1/chat-02-boundary-card-1366.jpg" alt="The mapped sea boundary with Sri Lanka near Rameswaram" /> |

**On a phone**

<p align="center">
  <img src="docs/screenshots/live-fixes/after-s390-4tomorrow.png" alt="Phone screen with an answer about tomorrow" width="23%" />
  <img src="docs/screenshots/live-fixes/after-s390-7plan.png" alt="Phone screen with a route to a fishing zone" width="23%" />
  <img src="docs/screenshots/phase-8b4/after-s390-1-kannada.png" alt="Phone screen with an answer in Kannada" width="23%" />
  <img src="docs/screenshots/phase-8c1/chat-12-rameswaram-phone-390.jpg" alt="Phone screen with a boundary near Rameswaram" width="23%" />
</p>

<sub>Taken during development, so some details may look different in the current version.</sub>

## How it works

### System architecture

```mermaid
flowchart TB
    user(["Fisherman<br/>text, voice or a tap on the map"])

    subgraph web["Frontend: Next.js, React, Leaflet"]
        chat["Chat and voice"]
        map["Interactive map"]
        safety["Safety and community"]
    end

    subgraph api["Backend: Node.js, Express"]
        rest["REST API<br/>validation and rate limits"]
        orch["LangGraph.js<br/>orchestrator"]
        agents["Seven agents"]
        check["Safety checks"]
    end

    db[("PostgreSQL<br/>and PostGIS")]
    llm["Gemini or Groq<br/>optional"]

    subgraph sources["Marine data sources"]
        s1["INCOIS<br/>fishing zones"]
        s2["Open-Meteo<br/>sea and weather"]
        s3["NDMA SACHET<br/>official alerts"]
        s4["IMD, GDACS, JTWC, NASA<br/>cyclones"]
        s5["NOAA CoastWatch<br/>satellite chlorophyll"]
    end

    user --> web --> rest --> orch --> agents --> check
    check -->|"answer, map layers, sources"| web
    orch <-.-> llm
    agents <--> db
    agents --> sources

    classDef ui fill:#d6eef3,stroke:#087f98,color:#123e50
    classDef core fill:#e3f1e7,stroke:#2f7d4f,color:#123e50
    classDef data fill:#fdf0d5,stroke:#b7791f,color:#123e50
    class chat,map,safety ui
    class rest,orch,agents,check core
    class db,llm,s1,s2,s3,s4,s5 data
```

### The agents

| Agent          | Job                                                                |
| -------------- | ------------------------------------------------------------------ |
| **Weather**    | Waves, swell, wind, rain, cyclones and official bulletins          |
| **PFZ**        | INCOIS fishing-zone advisories, with distance and direction        |
| **Ocean data** | Sea temperature, satellite chlorophyll and an estimated tide       |
| **Community**  | Reports and approximate boat activity shared by other users        |
| **GIS & risk** | Boundaries, protected areas and the hazard level                   |
| **Route**      | Finds, checks and compares sea routes                              |
| **Response**   | Writes the answer from the collected facts, in the user's language |

### How a question is answered

This is the agent flow in [`graph.ts`](backend/src/orchestrator/graph.ts). Only the agents a question needs are
run, and agents in the same step work at the same time.

```mermaid
flowchart TD
    q(["Question"]) --> lang["Detect the language"]
    lang --> plan["Understand the question"]
    plan --> loc["Find the place"]
    loc --> tasks{"Is anything<br/>missing?"}
    tasks -->|"yes"| ask["Ask the user,<br/>for example which harbour"]
    tasks -->|"no"| step1

    subgraph step1["Step 1: collect data"]
        w["Weather agent"]
        p["PFZ agent"]
        o["Ocean data agent"]
    end

    subgraph step2["Step 2: compare and judge"]
        c["Community agent"]
        g["GIS and risk agent"]
        z["Zone comparison"]
    end

    step1 --> step2 --> cor["Combine the findings"]
    cor -->|"route needed"| r["Route agent"]
    cor -->|"no route"| v
    r --> v["Safety validation"]
    v --> resp["Response agent"]
    resp --> a(["Answer, map and sources"])

    classDef step fill:#d6eef3,stroke:#087f98,color:#123e50
    classDef agent fill:#e3f1e7,stroke:#2f7d4f,color:#123e50
    classDef guard fill:#fde2df,stroke:#b3261e,color:#123e50
    class lang,plan,loc,cor,ask step
    class w,p,o,c,g,z,r,resp agent
    class tasks,v guard
```

### How a route is checked

```mermaid
flowchart LR
    s(["Start and<br/>destination"]) --> grid["Sea grid, up to<br/>100 × 100 cells"]
    grid --> astar["A* search"]
    astar --> line["Straighten<br/>the path"]
    line --> chk{"Clear of land and<br/>closed areas?"}
    chk -->|"no: block it, try again"| astar
    chk -->|"no after 3 tries"| ex["Not offered"]
    chk -->|"yes"| fc["Read the forecast<br/>along the way"]
    fc --> out(["Compare routes<br/>with cautions"])

    classDef step fill:#d6eef3,stroke:#087f98,color:#123e50
    classDef guard fill:#fde2df,stroke:#b3261e,color:#123e50
    class grid,astar,line,fc step
    class chk,ex guard
```

### Safety rules in the code

1. **Nothing is invented.** A source that cannot be read is named in the answer.
2. **The worst factor decides.** The hazard level is never an average, so a calm sea cannot hide a cyclone.
3. **Missing data never improves a rating.** It marks the reading as incomplete.
4. **No trip is called safe.** Every answer points to the official bulletins and the harbour.
5. **AI does not decide safety.** The hazard level is set by code, and AI-written text is checked against the
   collected facts before it is shown.

## Technology

| Part       | Built with                                                    |
| ---------- | ------------------------------------------------------------- |
| Frontend   | Next.js 16, React 19, Tailwind CSS 4, Leaflet, Web Speech API |
| Backend    | Node.js, Express 5, TypeScript, Zod                           |
| Agents     | LangGraph.js, with Gemini or Groq as optional language models |
| Database   | PostgreSQL with PostGIS, installed locally or on Supabase     |
| Geospatial | PostGIS and Turf.js                                           |
| Testing    | Vitest, Supertest, ESLint, Prettier and GitHub Actions        |

## Setup

### What you need

| Requirement                   | Notes                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------- |
| **Node.js 20.9 or newer**     | 22 LTS recommended, from [nodejs.org](https://nodejs.org)                          |
| **Git**                       | To download the project                                                            |
| **PostgreSQL 16 and PostGIS** | On your computer, **or** a free [Supabase](https://supabase.com/dashboard) project |
| Fishing-zone address          | Needed to show fishing zones. See [Settings](#settings)                            |
| Gemini or Groq key            | Optional, for wording open-ended answers                                           |

### 1. Download and install

```bash
git clone https://github.com/GM-PREETHAM/SaagarDrishti-1.git
cd SaagarDrishti-1
npm install
```

### 2. Create the database

<details open>
<summary><b>Option A: PostgreSQL on your computer</b></summary>

<br>

Install [PostgreSQL 16](https://www.postgresql.org/download/), then add PostGIS (on Windows, use Stack Builder
→ Spatial Extensions). Open `psql` as `postgres` and run:

```sql
CREATE USER saagar WITH PASSWORD 'saagar';
CREATE DATABASE saagardrishti OWNER saagar;
\c saagardrishti
CREATE EXTENSION IF NOT EXISTS postgis;
```

This matches the example settings, so `DATABASE_URL` needs no change. The password is for local use only.

</details>

<details>
<summary><b>Option B: Supabase, with no database to install</b></summary>

<br>

1. Create a project, then enable `postgis` under **Database → Extensions**, in the `extensions` schema.
2. Copy the **Session pooler** connection string (port 5432) from **Connect**.
3. Download the certificate from **Project Settings → Database → SSL Configuration**.
4. After step 3 below, set these in `backend/.env`:

```ini
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
DATABASE_SSL=true
DATABASE_SSL_CA=C:/path/to/prod-ca-2021.crt
```

</details>

### 3. Create the settings files

Windows PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

macOS or Linux:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 4. Create the tables and load the map data

```bash
npm run build:shared
npm run db:migrate
npm run db:seed
npm run db:seed:geo
```

### 5. Start the app

```bash
npm run dev
```

| Address                           | What it is                                             |
| --------------------------------- | ------------------------------------------------------ |
| <http://localhost:3000>           | The app                                                |
| <http://localhost:3000/dashboard> | Source health and agent activity                       |
| <http://localhost:4000/health>    | Backend check: `database` and `postgis` should be `up` |

Choose a harbour, then try _"Can I go fishing tomorrow?"_, _"Where is the nearest fishing zone?"_ or
_"ನಾಳೆ ಹೇಗಿರುತ್ತದೆ?"_

The full Windows guide, with Google and email sign-in, is in [`docs/SETUP.md`](docs/SETUP.md).

### Settings

These go in `backend/.env`. Every setting is explained in [`backend/.env.example`](backend/.env.example).

| Setting                               | Needed?           | Purpose                                                                   |
| ------------------------------------- | ----------------- | ------------------------------------------------------------------------- |
| `DATABASE_URL`                        | **Yes**           | Connection to PostgreSQL                                                  |
| `DATABASE_SSL`, `DATABASE_SSL_CA`     | Supabase          | Encrypted and verified connection                                         |
| `INCOIS_PFZ_WFS_URL`                  | For fishing zones | INCOIS map service address. Without it, zones are shown as unavailable    |
| `GEMINI_API_KEY` or `GROQ_API_KEY`    | Optional          | Language model for open-ended questions                                   |
| `IMD_API_KEY`, `IMD_AUTH_TOKEN`       | Optional          | IMD bulletins, port and cyclone warnings                                  |
| `GOOGLE_CLIENT_ID`                    | Optional          | Google sign-in                                                            |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | Optional          | Email sign-up and password reset                                          |
| `JWT_SECRET`                          | **In production** | Signs login sessions. The backend will not start in production without it |

> [!IMPORTANT]
> Never commit `.env` files, keys or certificates. They are already in [`.gitignore`](.gitignore). The INCOIS
> address is left empty on purpose: read [`docs/DATA_SOURCES.md`](docs/DATA_SOURCES.md) before setting it.

**Without an AI key** the app still works. Questions are understood by rules and answers use prepared sentences
in all ten languages, though a few details may stay in English. The marine data and hazard level are the same.

## Commands

Run these from the project folder.

| Command                                        | What it does                                           |
| ---------------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                                  | Starts the backend and frontend together               |
| `npm run dev:backend` / `npm run dev:frontend` | Starts one side only                                   |
| `npm run build`                                | Builds everything for production                       |
| `npm test`                                     | Runs all tests                                         |
| `npm run typecheck` / `npm run lint`           | Checks types and code                                  |
| `npm run format`                               | Formats the code                                       |
| `npm run db:migrate`                           | Applies new database changes                           |
| `npm run db:seed` / `npm run db:seed:geo`      | Loads harbours, coastline and maritime zones           |
| `npm run models:list`                          | Lists the Gemini models your key can use               |
| `npm run db:reset`                             | ⚠️ **Deletes all data**, then creates the tables again |

The database tests are skipped unless you give them a separate test database. See
[`docs/SETUP.md`](docs/SETUP.md#6-checks). GitHub Actions runs every test, including those, on each push to `main`.

## API reference

The backend runs at `http://localhost:4000`. These are the main paths; the complete list is `API_ROUTES` in
[`constants.ts`](packages/shared/src/constants.ts).

<details>
<summary><b>Show the main API paths</b></summary>

<br>

| Method   | Path                                              | Purpose                                     |
| -------- | ------------------------------------------------- | ------------------------------------------- |
| `GET`    | `/health`                                         | Database, PostGIS and language model status |
| `GET`    | `/health/ready`                                   | 200 when ready, otherwise 503               |
| `POST`   | `/api/v1/chat/sessions`                           | Start a conversation                        |
| `GET`    | `/api/v1/chat/sessions/:id/messages`              | Read a conversation                         |
| `POST`   | `/api/v1/chat/messages`                           | Ask a question and run the agents           |
| `GET`    | `/api/v1/geo/features/nearby?lat=&lon=&radiusKm=` | Harbours near a position                    |
| `GET`    | `/api/v1/geo/zones`                               | Maritime zones for the map                  |
| `GET`    | `/api/v1/geo/geofence?lat=&lon=&radiusKm=`        | Zones in or near a position                 |
| `GET`    | `/api/v1/marine/forecast?lat=&lon=&days=`         | Sea and weather forecast                    |
| `GET`    | `/api/v1/marine/pfz?lat=&lon=`                    | Fishing-zone advisories                     |
| `GET`    | `/api/v1/marine/ocean?lat=&lon=`                  | Sea temperature and chlorophyll             |
| `GET`    | `/api/v1/alerts`                                  | Active official alerts                      |
| `GET`    | `/api/v1/alerts/nearby?lat=&lon=&radiusKm=`       | Alerts near a position                      |
| `POST`   | `/api/v1/route/plan`                              | Compare sea routes                          |
| `GET`    | `/api/v1/community/reports/nearby`                | Reports from other fishermen                |
| `POST`   | `/api/v1/safety/check`                            | One safety watch check                      |
| `DELETE` | `/api/v1/safety/monitors/:id`                     | Stop a safety watch                         |
| `GET`    | `/api/v1/dashboard`                               | Activity and source health                  |

Errors always have the same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "path": "lat", "message": "Too big: expected number to be <=90" }]
  }
}
```

</details>

## Project structure

```
SaagarDrishti-1/
├── frontend/               Next.js app
│   ├── public/             offline worker and icons
│   ├── src/
│   │   ├── app/            pages: chat and map, dashboard, sign-in
│   │   ├── components/     chat, map, safety, community and route panels
│   │   ├── hooks/          location, safety watch, route planner, offline trip
│   │   └── lib/            API client, translations, voice, report
│   └── tests/
├── backend/                Express API and agents
│   ├── migrations/         database tables
│   ├── seeds/              harbours and coastal places
│   ├── src/
│   │   ├── agents/         the seven agents and answer wording
│   │   ├── orchestrator/   LangGraph flow and task plan
│   │   ├── datasources/    INCOIS, Open-Meteo, NDMA, IMD, NOAA and others
│   │   ├── services/       routes, risk, safety watch, community, accounts
│   │   ├── llm/            Gemini and Groq, planner, fact checking
│   │   └── routes/         API paths
│   └── tests/
├── packages/shared/        types and rules used by both sides
├── docs/                   guides and screenshots
└── scripts/                development helpers
```

## Deployment

```mermaid
flowchart LR
    phone(["Browser or phone"]) --> vercel["Frontend<br/>Vercel"]
    vercel -->|"passes API calls on"| host["Backend<br/>Render or any Node.js host"]
    host --> sb[("Database<br/>Supabase with PostGIS")]
    host --> ext["Marine data sources"]

    classDef ui fill:#d6eef3,stroke:#087f98,color:#123e50
    classDef core fill:#e3f1e7,stroke:#2f7d4f,color:#123e50
    classDef data fill:#fdf0d5,stroke:#b7791f,color:#123e50
    class vercel ui
    class host core
    class sb,ext data
```

This is the suggested setup. The settings are in [`render.yaml`](render.yaml) and
[`frontend/vercel.json`](frontend/vercel.json), and the steps are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
A free backend that sleeps when idle does not refresh official warnings during that time.

## Known limits

- **IMD coastal, port and cyclone warnings** need IMD credentials, and that connection has not been tried with a
  real account. Without it, the app says they were not checked and links to the official pages.
- **Maritime boundaries are approximate** and are not legal boundaries.
- **Routes are for comparison**, not for steering by. The map is not a nautical chart.
- **Voice input** depends on the browser and may not support all ten languages.

## Troubleshooting

| Problem                                | What to do                                                                  |
| -------------------------------------- | --------------------------------------------------------------------------- |
| `ECONNREFUSED ...:5432`                | PostgreSQL is not running, or `DATABASE_URL` is wrong                       |
| `extension "postgis" is not available` | Install PostGIS with Stack Builder, or use Supabase                         |
| `ENOENT ... prod-ca-2021.crt`          | Correct the certificate path in `DATABASE_SSL_CA`, using forward slashes    |
| `EADDRINUSE ...:3000`                  | The app is already running in another terminal. Stop it first               |
| No harbours on the map                 | Run `npm run db:seed`                                                       |
| No boundaries on the map               | Run `npm run db:seed:geo`                                                   |
| Fishing zones are unavailable          | Set `INCOIS_PFZ_WFS_URL`. INCOIS can also be slow or down for a while       |
| The app cannot reach the backend       | Start the backend, and check `NEXT_PUBLIC_API_URL` in `frontend/.env.local` |
| AI wording is not being used           | Run `npm run models:list` and correct `GEMINI_MODEL`                        |

## Documentation

| Guide                                | About                                               |
| ------------------------------------ | --------------------------------------------------- |
| [Setup](docs/SETUP.md)               | Installing on Windows, sign-in and AI keys          |
| [Architecture](docs/ARCHITECTURE.md) | Agents, safety rules, routing and offline use       |
| [Data sources](docs/DATA_SOURCES.md) | What each source provides and how far it is checked |
| [Geofencing](docs/GEOFENCING.md)     | Boundaries and boundary alerts                      |
| [Deployment](docs/DEPLOYMENT.md)     | Release checklist, monitoring and backups           |
| [Design](DESIGN.md)                  | Screens and map design                              |

## Data credits

Forecasts by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0). Place names from
[GeoNames](https://www.geonames.org/) (CC BY 4.0). Maps and some coastal places ©
[OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. Coastline from
[Natural Earth](https://www.naturalearthdata.com/). Satellite data from NOAA CoastWatch and NASA GIBS. Fishing-zone
advisories and warnings belong to INCOIS, IMD and NDMA, and are shown with their source.
