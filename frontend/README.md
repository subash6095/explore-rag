# RAG Document Assistant - frontend

React 19 + TypeScript + Vite, UI built with **PrimeReact 10.9.9** (the React sibling of PrimeNG) and `primeicons`.
Routing uses `react-router` `HashRouter` (URLs look like `/#/documents`, so the backend needs no fallback routes).

```
npm install
npm run dev        # http://localhost:5173, proxies /api to http://localhost:8080
npm run typecheck && npm test && npm run build
npm run themes     # re-copy the PrimeReact light/dark theme CSS into public/themes
```

## Folder structure and the Angular equivalent

```
src/
  app/          App.tsx, routes.tsx, AppProviders.tsx     bootstrap, app.routes.ts, app.config.ts providers
  layouts/      AppLayout, Header, Sidebar, Footer        the shell component(s) with <router-outlet>
  features/                                               feature modules (each owns its pages)
    chat/       ChatPage, components/, hooks/
    documents/  DocumentsPage, components/, hooks/
    models/     ModelSettingsPage, ModelSettingsContext, components/, hooks/
    notes/      NotesPage, sections/, content/ (data), components/
  components/   ErrorMessage, PageHeader, EmptyState, ... shared/presentational components (used by 2+ features)
  services/     httpClient, ragService, providerService   injectable services. ONLY place that talks to the backend
  hooks/        useTheme, useStatus, useToast, ...        reusable logic (like shared services / signals)
  types/        api.ts                                    interfaces mirroring docs/api-contract.md
  utils/        format, pluralize, errors (+ tests)       pure helpers
  test/         setup, fetch mock, renderApp              test helpers
  styles/       app.css                                   global styles (uses PrimeReact theme CSS variables)
```

| Angular | Here |
|---|---|
| Feature module | `features/<name>/` |
| Shared / presentational component | `components/` |
| Injectable service | `services/` (plain functions); app-wide state via React context in `hooks/useStatus.tsx`, `features/models/ModelSettingsContext.tsx` |
| Reusable logic | `hooks/` and `features/*/hooks/` |
| Interfaces | `types/` |
| Pure helpers | `utils/` |
| `app.config.ts` providers | `app/AppProviders.tsx` |
| `app.routes.ts` | `app/routes.tsx` |

## Rules this UI keeps

- The API key lives only in React state (`ModelSettingsContext`, in memory: it survives in-app navigation, not a refresh).
  It is never written to localStorage, sessionStorage, cookies, URLs or the console, and is sent only in the
  `X-Provider-Api-Key` header (`services/httpClient.ts`).
- `localStorage["theme"]` is the only stored value and holds just `"light"` or `"dark"`. The default follows the OS.
- All server text (answers, chunks, errors) and all interview-note content is rendered as plain text. There is no
  `dangerouslySetInnerHTML`; the notes use a tiny `RichText` component that builds React elements.
- `GET /api/rag/status` is polled only while an upload is running.

## Theming

`public/themes/lara-light-blue.css` and `lara-dark-blue.css` (copied from `primereact/resources/themes` by
`npm run themes`) are swapped at runtime through `<link id="theme-link">` in `hooks/useTheme.ts`.

## Interview notes

The notes are real React pages, not an iframe: `features/notes/`. Add a flashcard by appending to
`content/qa.ts`; engineering-feature cards live in `content/features.ts`, tables in `content/tables.ts`,
section order and the table of contents in `content/toc.ts`.
