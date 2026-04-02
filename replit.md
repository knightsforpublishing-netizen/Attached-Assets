# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### GKM's Unit - سجل المرضى (Mobile App)
- **Type**: Expo (React Native)
- **Location**: `artifacts/gkm-unit/`
- **Purpose**: Collaborative patient registry for a primary healthcare unit
- **Backend**: Supabase (Auth + PostgreSQL + Storage)

#### Features
- Login with Supabase Auth (email + password)
- Patient list with search (name, phone, file number)
- Add/view patient profiles with chronic diseases, allergies, notes
- Visit timeline per patient with vitals, diagnosis, plan
- Document upload (camera, gallery, file picker) with categories
- Arabic RTL UI with teal (#0d9488) medical color scheme

#### Environment Variables Required
- `EXPO_PUBLIC_SUPABASE_URL` — Supabase project URL (https://xxx.supabase.co)
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key

#### Supabase Tables Required
- `users` (id, full_name, email, role, unit_id, is_active, created_at)
- `patients` (id, unit_id, full_name, sex, date_of_birth, age, phone, address, file_number, national_id, chronic_diseases[], drug_allergies, notes, created_by, created_at, updated_at)
- `visits` (id, unit_id, patient_id, doctor_name, visit_date, chief_complaint, history, previous_history, vitals jsonb, examination, diagnosis, plan, medications, investigations, referral, follow_up, next_review_date, created_at)
- `documents` (id, unit_id, patient_id, category, title, notes, file_path, file_type, uploaded_by, uploaded_at)
- Storage bucket: `patient-documents`

#### App Structure
```
app/
  _layout.tsx          # Root layout with AuthProvider, QueryClient, etc.
  index.tsx            # Redirect based on auth state
  login.tsx            # Login screen
  add-patient.tsx      # Add new patient form
  add-visit.tsx        # Add visit form (receives patientId param)
  upload-document.tsx  # Upload document screen (receives patientId param)
  (tabs)/
    _layout.tsx        # Auth guard + tab bar
    index.tsx          # Patients list screen
  patient/
    [id].tsx           # Patient profile (visits + documents tabs)
  visit/
    [id].tsx           # Visit details screen
contexts/
  AuthContext.tsx      # Supabase auth state management
lib/
  supabase.ts          # Supabase client
types/
  index.ts             # TypeScript types for all entities
components/
  PatientCard.tsx      # Patient list item
  VisitCard.tsx        # Visit list item
  DocumentCard.tsx     # Document list item
  FormInput.tsx        # Reusable form input
  LoadingState.tsx     # Loading indicator
  EmptyState.tsx       # Empty state with icon + text
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
