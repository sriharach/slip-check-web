# Next.js Static Export, TypeScript & Tailwind CSS Rules

This project is built with **100% TypeScript** and **Tailwind CSS**, configured as a pure **Static Site Export (`output: 'export'`)** with **no Node.js Runtime Server**. Strictly adhere to the following architecture, security, and coding guidelines whenever creating or modifying code.

## 1. Standard Project Structure

- `next.config.ts` (or `.mjs`): Must configure `output: 'export'`, `images: { unoptimized: true }`, and map environment variables via `env: { ... }`.
- `public/`: Static assets only (e.g., .ico, images, icons, sitemap.xml, robots.txt, manifest.json).
- `src/app/`: App Router for route structure, layouts, `globals.css`, and static metadata only.
- `src/assets/`: Static assets imported into the codebase (e.g., SVGs, PNGs, JSON data, fonts).
- `src/components/ui/`: Pure, stateless UI components (`.tsx`) such as status badges and detail cards.
- `src/components/client/`: Interactive components (`'use client'`, `.tsx`) such as file uploaders, scanners, and state handlers.
- `src/libs/`: Pure utility functions (e.g., data decoding, API helpers, date/time formatting).
- `src/types/`: TypeScript `interface` and `type` definitions for all data structures and API responses.
- `src/hooks/`: Centralize ALL React hooks, business logic, API calls, state management, and form handling here. Components must be strictly presentational (UI only) and must never contain logic or direct API calls.
- `src/services/`: External service clients (e.g., Axios instances) for communicating with backend proxies or third-party APIs.
- `src/config/env.ts`: Centralized environment variable access.

## 2. TypeScript & Styling Rules

- **100% Strict TypeScript:**
  - Use `.ts` and `.tsx` files exclusively. Do not create `.js` or `.jsx` files (unless strictly required by a tool's config format).
  - Never use `any`. Define explicit `interface` or `type` definitions for all data structures (use `unknown` with proper type guards for external API responses).
  - Explicitly define Props types and function return types for all components and `src/lib/` utilities.
- **Tailwind CSS Only:**
  - Style all UI elements exclusively with Tailwind CSS utility classes.
  - Do not use inline `style={{ ... }}` attributes (except for truly dynamic runtime values like progress bar percentages) and do not create separate CSS files or CSS Modules (e.g., `.module.css`).
  - Follow a **Mobile-First Responsive** design approach.

## 3. UI/UX & Custom Color Tokens (Quality Control Theme)

The visual tone must feel **neutral, transparent, trustworthy, and highly readable**. Strictly use the custom `--qc-*` semantic color tokens defined in `src/app/globals.css` via Tailwind utility classes (do NOT use default Tailwind colors like `slate-*`, `sky-*`, or `green-*`):

### A. Core Surfaces & Layout

- **App Canvas Background:** `bg-qc-canvas`
- **Card / Table / Surface:** `bg-qc-surface border border-qc-border`
- **Header / Sidebar / Primary Brand:** `bg-qc-brand text-qc-text-inverse`
- **Table Row Hover / Sub-header:** `bg-qc-surface-subtle`

### B. Typography Colors

- **Primary Text (Headings, Metrics, Data):** `text-qc-text-main`
- **Secondary Text (Labels, Captions):** `text-qc-text-muted`

### C. Interactive & Action Buttons

- **Primary CTA / Active Tab / Links:** `bg-qc-action hover:bg-qc-action-hover text-qc-text-inverse`
- **Secondary / Cancel Button:** `bg-qc-secondary hover:bg-qc-secondary-hover text-qc-brand`
- **Destructive / Reject Action Button:** `bg-qc-danger hover:bg-qc-danger-hover text-qc-text-inverse`

### D. Status Badges, Alerts & Toasts

Use these exact semantic token combinations for inspection results and notifications:

- **Passed / Approved (Success):** `bg-qc-pass-bg border border-qc-pass-border text-qc-pass-text`
- **Pending / Needs Re-check (Warning):** `bg-qc-warn-bg border border-qc-warn-border text-qc-warn-text`
- **Failed / Defect Found (Error):** `bg-qc-fail-bg border border-qc-fail-border text-qc-fail-text`
- **System Info / Update (Info):** `bg-qc-info-bg border border-qc-info-border text-qc-info-text`

### E. Modals & Overlays

- **Backdrop Overlay:** `fixed inset-0 bg-qc-backdrop`
- **Modal Surface:** `bg-qc-surface shadow-xl rounded-lg overflow-hidden`
- **Modal Header:** `bg-qc-surface-subtle border-b border-qc-border-subtle px-6 py-4`

### F. UI Design Restraints

- **Strict Token Usage:** Never hardcode HEX values or use default Tailwind color palettes (`gray`, `slate`, `blue`, `red`). Always use `qc-*` classes.
- **Semantic Restraint:** Reserve `qc-danger` and `qc-fail-*` strictly for defects, failed inspections, or destructive actions.

## 4. Strictly Forbidden Next.js Features (Static Export Constraints)

Never write code that depends on a Node.js Server Runtime, as it will break `next build`:

- **No API Routes:** Never create `app/api/` or `pages/api/` directories.
- **No Server Actions:** Never use the `'use server'` directive.
- **No Dynamic Server Functions:** Never import or call `cookies()`, `headers()`, `draftMode()`, or `unstable_noStore()`.
- **No Dynamic Rendering Configs:** Never use `export const dynamic = 'force-dynamic'` or `revalidate = 0`.

## 5. Routing, Assets & Environment Variables

- **Dynamic Routes (`[slug]`, `[id]`):** Every `page.tsx` inside a dynamic route folder **must** export `generateStaticParams()`.
- **URL Search Params:** Any component using `useSearchParams()` must be a Client Component (`'use client'`) and **must be wrapped in a `<Suspense>` boundary**.
- **Images & Navigation:** Use standard `<img>` tags or `next/image` (with `unoptimized: true` configured), and use `<Link>` from `next/link` for internal navigation.
- **Environment Variables Security:**
  - Do not prefix environment variable names with `NEXT_PUBLIC_`. Expose them via the `env` property in `next.config.ts`.
  - All environment variables must be imported exclusively from `src/config/env.ts`.
  - **Never expose secret API keys on the client.** Because all client-bundled env variables are embedded into static JS files at build time, only store public URLs of external backend proxies.

## 6. Base Code Checklist

1. Codebase uses 100% TypeScript (`.ts`/`.tsx`) with zero `any` types and pure Tailwind CSS (no inline styles or separate CSS files).
2. No server runtime features (`next/headers`, `'use server'`, `app/api`) exist, and all dynamic routes export `generateStaticParams()`.
3. No `NEXT_PUBLIC_` variables are used, and no secret keys exist in the client codebase.
