# Elysium Master Consolidation v0.1

## Canonical direction

This branch establishes **The-Elysium-Gateway-** as the canonical user interface for the first integrated Elysium Master. It does not delete, rename, or overwrite the source projects.

| Source | Existing responsibility | Master treatment |
|---|---|---|
| `HeavenzFire/The-Elysium-Gateway-` | React council UI, voice, avatars, Gemini server | Canonical UI and application shell |
| `HeavenzFire/Elysium-Gateway` | Smaller Android-first PWA, server-side Gemini API, request limits, loopback-only binding | Preserved reference implementation; security and mobile-shell patterns are candidates for later porting |
| `HeavenzFire/HeavenzFire` | Unified Field repository, local services, proposal inbox, mesh/dashboard, continuity work | Local runtime and governance source; connected through a loopback-only adapter |
| Local Unified Field services | Dashboard 8800, task inbox 18796, inference gateway 11800, runtime 11801, mesh 8081 | Health visibility and proposal transport; explicit dispatch remains gated |
| Local 16-role orchestrator | Specialist role manifest and proposal/approve/run lifecycle on 18797 | Optional specialist analysis adapter; offline at the time of inspection |

## Preserved AI Studio inventory

The version registry records these known projects without assuming that they share a repository or can be safely merged from names alone:

- Elysium Gateway — Legacy Symposium / R&D
- The Elysium Gateway — current broader thinkers/council app; project ID `7da00255-9348-4cbb-b553-4579e40c33f5`
- Genesis Gold Resonance Chamber
- Spiritus Animus Control Center
- Sovereign Neural Environment & Planetary Mesh Controller
- Symbolic Synthesis Layer / Engine
- Autonomous R&D
- AI Physics Lab
- Other related Legacy AI Studio apps (individual identities pending)

The exact app IDs and exports for projects other than the current app are not yet available in the inspected browser session. Their records remain `inventory-pending`. The current AI Studio project's GitHub repository mapping is also explicitly unverified. The UI and machine-readable source registry expose these gaps rather than guessing.

## Wired in this increment

- A master control panel is mounted in the Gateway UI.
- The server exposes a local-only bridge to the Unified Field dashboard, task inbox, inference gateway, mesh bridge, and 16-role coordinator.
- The bridge is disabled unless `HF_MASTER_BRIDGE_ENABLED=true`.
- The bridge accepts only loopback Host and Origin values. It does not tunnel to a public or Tailscale address.
- New tasks enter the Unified Field inbox as `proposed/pending` records with `executionAllowed=false`. Saving a proposal does not execute or dispatch it.
- Existing bounded dispatches can only be submitted through a separate explicit approval action. The dashboard enforces its own task-state, allowlist, payload-size, and dispatch checks.
- The 16-role coordinator can receive proposals, record explicit approval, and run only after approval when its local service is online.
- The specialist roster has 16 unique domain profiles. These profiles describe analytical remit; they do not claim tool execution.
- The legacy Gemini task flow is relabeled as a single-model draft. Fabricated fallback deliverables and synthetic tool-call claims are removed.

## Agent execution truth

The local orchestrator manifest defines sixteen role prompts and a maximum concurrency of four. It explicitly states that workers have no shell, filesystem, browser, or arbitrary tool execution. They are not sixteen independent model processes.

Each role now has a distinct domain and capability profile. `executableTools` is intentionally empty until a tool adapter is implemented, permissioned, tested, and exposed through an explicit contract. The next implementation increment should add narrow domain tools (for example, repository metadata read, schema validation, test-plan generation, and service-health inspection) rather than granting general-purpose shell or browser access.

## Local launch

From a local checkout of this repository on Windows PowerShell:

```powershell
npm install
npm run start:master
```

The launcher sets `HF_MASTER_BRIDGE_ENABLED=true` and binds the app to `127.0.0.1`. The Unified Field dashboard and task inbox should already be running locally. The 16-role coordinator is optional; if it is not running at `127.0.0.1:18797`, the panel reports it offline.

Gemini features still require the app's server-side `GEMINI_API_KEY`. The local bridge itself does not require a cloud API key.

## Version reconciliation safeguards

The AI Studio app currently reports that GitHub changes are available to pull. No pull was performed in this increment. The AI Studio debug snapshot also reported a duplicate `paimon` key and a canvas/WebGL runtime error; the current GitHub source snapshot inspected for this branch contains one `paimon` definition and a Canvas 2D `NeuralNexus` implementation. That difference is evidence of version drift, not permission to overwrite either copy. Reconcile the AI Studio snapshot against this branch with a file-level diff before syncing.

All source repositories remain intact. This branch is a consolidation proposal and must be reviewed and tested before merge.

## Verification status

- Local dashboard 8800, task inbox 18796, inference gateway 11800, runtime 11801, and mesh bridge 8081 responded during inspection.
- Local 16-role HTTP coordinator 18797 did not respond during inspection.
- Three existing task proposals were read; none was approved or dispatched.
- No AI Studio GitHub pull was performed.
- CI and build results for this branch remain pending until the workflow runs.
