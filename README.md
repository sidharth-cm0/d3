# D3 Story Lab

**Autonomous Screenplay Development & Real-Time Narrative Steering**

D3 Story Lab is an interactive screenplay studio and narrative steering environment. Instead of prompting a black-box chat window and hoping for the right tone, writers direct live text generation using tactile controls for dramatic tension, pacing cadence, character psychology, and attention weights—paired with a persistent 3D WebGL landing experience.

---

## Key Features

### 1. 3D Cinematic Landing Experience
- **Scroll-Driven Mecha Choreography (`src/landing/components/MechaCanvas.tsx`)**: Renders `public/mecha.glb` (Meshopt-compressed) in Three.js with continuous `CatmullRomCurve3` camera/posture splines and a full-body, rest-pose-aligned skeletal state machine across 8 scenes (`hero`, `philosophy`, `cockpit`, `cast`, `agency`, `intelligence`, `studio`, `final-cta`).
- **Directorial HUD & Interactive Previews**: Jump between scenes or scrub transitions from the HUD, test the interactive narrative vector cockpit (`InteractiveCockpit.tsx`), inspect character dossiers (`CastWorldSection.tsx`), and preview script adoption (`AdoptScriptDemo.tsx`).

### 2. Narrative Cockpit (`src/cockpit/` & `src/components/cockpit/`)
- **Continuous Vector Steering**: Shape incoming screenplay beats in real time via tension, pacing, and attention controls (`src/d3/attention.ts`, `src/d3/dimensions.ts`).
- **Beat Injection (`W` shortcut)**: Inject dramatic confrontations, secret reveals, or custom beats directly into the active timeline (`WriteBeatModal.tsx`).
- **Contextual Memory**: Tracks world state and scene continuity via `src/d3/rag-memory.ts` and `src/d3/scribe-prompt.ts`.

### 3. Cast & World Lab + Script Adoption
- **World & Character Builder (`CastWorldModal.tsx`, `src/d3/world.ts`)**: Define sluglines, atmosphere, hazards, urgency, and character profiles (roles, traits, concealed secrets, emotional baselines).
- **Script Ingestion (`AdoptScriptModal.tsx`, `src/d3/script-adopter.ts`)**: Paste or import existing `.fountain` / `.txt` scripts using heuristic parsing or AI-assisted extraction, and export projects back out (`exportProjectAsFile`).

### 4. Studio Workspace & Dual-Tier AI Pipeline
- **Local-First Workspace (`src/components/dashboard/Dashboard.tsx`, `src/d3/projects.ts`, `src/d3/auth.ts`)**: Multi-project screenplay management, search, and session handling persisted in browser storage.
- **Resilient Streaming (`src/llm/cerebras.ts`)**: Uses Gemini (`gemini-3.5-flash-lite`, fallback `gemini-3.8-flash`) as the primary OpenAI-compatible streaming endpoint with automatic failover to Groq (`openai/gpt-oss-20b`). API keys can be supplied via environment variables or configured in-app via **Settings** (`SettingsModal.tsx`).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4
- **3D & Motion**: Three.js (`GLTFLoader` + `MeshoptDecoder`), Lenis, GSAP, Motion, Anime.js
- **AI Integration**: OpenAI-compatible streaming client for Gemini & Groq

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation & Development

```bash
npm install
```

Create a `.env` file from `.env.example` if you want default API keys preloaded for local development:

```bash
cp .env.example .env
```

Environment variables supported by Vite:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_GROQ_API_KEY=your_groq_api_key_here
```

*(Keys can also be entered or overridden inside the studio **Settings** modal and are stored in `localStorage`.)*

Start the development server:

```bash
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc`) and build production assets (`vite build`) |
| `npm run preview` | Preview the production build locally |
| `npm run format` | Format files with Prettier |

---

## Project Structure

```text
├── public/
│   └── mecha.glb                # Meshopt-compressed 3D mecha asset
├── src/
│   ├── App.tsx                  # Root router (Landing, Auth, Dashboard, Cockpit) & modals
│   ├── main.tsx                 # Application entry point
│   ├── landing/                 # 8-section landing page, audio, directorStore, MechaCanvas
│   ├── cockpit/                 # Real-time narrative steering engine & styles
│   ├── components/              # Auth, Dashboard, Cockpit views, and Studio modals
│   ├── d3/                      # Domain modules (world, projects, rag-memory, script-adopter, auth)
│   ├── llm/                     # Gemini + Groq streaming & decision logic
│   ├── text/                    # Attention knobs, completion, and live text stream primitives
│   ├── hooks/                   # Lenis smooth scroll, scroll progress, reduced motion
│   └── styles/                  # Landing page CSS
├── extra/                       # Design system & steering UI exploration pages
├── .env.example                 # Environment variable template
├── index.html                   # App shell & live key dialog
└── vite.config.ts               # Vite + Tailwind + multi-page extra bundle config
```

---

## Acknowledgements & Reference

D3 Story Lab builds upon **[Spaceship IDE](https://github.com/chuanqisun/spaceship)** by **Chuanqi Sun** ([@chuanqisun](https://github.com/chuanqisun), MIT Media Lab). The core real-time steering interaction model—including focus monitoring, attention locks, future vector steering, and speculative real-time regeneration—originates from Chuanqi Sun's Spaceship research prototype.

- **Original Repository**: [https://github.com/chuanqisun/spaceship](https://github.com/chuanqisun/spaceship)
- **Original Live Simulator**: [https://chuanqisun.github.io/spaceship/](https://chuanqisun.github.io/spaceship/)
- **Citation Metadata**: [CITATION.cff](./CITATION.cff)

If you build on the underlying real-time steering concepts, please also cite the original work:

```bibtex
@misc{sun2026spaceship,
  author       = {Sun, Chuanqi},
  title        = {Spaceship {IDE}: Steer Your Ideas in Realtime, Space Pilot Style},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/chuanqisun/spaceship}},
  note         = {Demo: \url{https://chuanqisun.github.io/spaceship/}}
}
```

## License

Licensed under the [MIT License](./LICENSE).
