# Madrasa Management Frontend

## Setup

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the backend API origin (default: `http://localhost:5000/api`).
2. Start the backend and frontend with `pnpm dev` in their respective folders.

The Axios client sends requests with `withCredentials: true`, so the backend's HttpOnly admin cookie is included automatically. The backend CORS origin must match the frontend origin.

## API layer

- `validators/` contains Zod payload and response schemas, grouped by domain.
- `server/` contains the credentialed Axios client, auth calls, and typed CRUD APIs.
- `hooks/api-hooks.ts` contains TanStack Query hooks for auth, dashboard, health, and every CRUD resource. Successful mutations invalidate that resource's cached queries.
- `components/providers/query-provider.tsx` provides one QueryClient to the App Router tree.

Example in a client component:

```tsx
"use client";

import { studentHooks } from "@/hooks/api-hooks";

export function StudentList() {
  const students = studentHooks.useList({ page: 1, limit: 20 });
  // Use students.data?.data, students.isPending, and students.error in the view.
  return null;
}
```

Create and update payloads are typed from their Zod schemas. For example, use `studentCreateSchema` with `zodResolver` from `@hookform/resolvers/zod`, then pass the validated result to `studentHooks.useCreate().mutate(...)`.
