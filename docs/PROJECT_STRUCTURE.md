# Project Structure

```
src/
├── main.tsx          entry point
├── app/              application setup
│   ├── App.tsx         providers
│   ├── services.ts     dependency container
│   ├── store.ts        Redux store
│   ├── listeners.ts    communication between features
│   ├── router.tsx      routes
│   └── layout/         app shell
├── features/
│   ├── auth/           login, session, profile
│   ├── projects/       projects list, Kanban board, tasks
│   ├── calls/          call recordings and synthetic speech check
│   ├── dashboard/      KPIs and charts
│   ├── users/          list of users and roles (admin only)
│   ├── notifications/  notification bell, list, toasts
│   └── settings/       theme and preferences
├── shared/
│   ├── ui/             Button, Card, Badge, Avatar, AsyncView
│   ├── hooks/          useAsync, useDebounce, useDocumentTitle
│   └── lib/            request state types, helpers
└── core/
    ├── api/            domain types
    ├── http/           HttpClient interface and fetch implementation
    ├── mock-api/       mock REST server
    ├── storage/        localStorage wrapper
    ├── di/             services context
    └── config/         environment config
```

## Layers

| Layer | Purpose | Can import |
|---|---|---|
| `app` | Creates the store and services, routing, layout, connects features | features, shared, core |
| `features` | Business modules | shared, core |
| `shared` | Reusable UI components and hooks | core |
| `core` | HTTP, storage, DI, types | — |

Features do not import each other.

## Feature module

```
features/projects/
├── api/      requests to the server (projectsApi.ts)
├── model/    Redux slice, thunks, selectors, business rules
├── ui/       pages (containers) and presentational components
├── index.ts  public exports
└── pages.ts  lazily loaded pages
```

Containers (`ProjectsPage`, `ProjectBoardPage`) read data from the store and pass it to presentational components (`ProjectGrid`, `TaskBoard`, `TaskCard`).
