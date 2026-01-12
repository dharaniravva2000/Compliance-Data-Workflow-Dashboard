# Compliance Workflow Dashboard

A production-grade front-end for compliance teams in regulated financial SaaS. It focuses on high-volume case review, audit readiness, and predictable decisioning workflows.

## Problem being solved
Compliance officers and internal reviewers need to triage large queues, verify client data, enforce workflow steps, and record final decisions with defensible audit trails. This UI reduces ambiguity, increases review speed, and keeps decisions consistent.

## UX decisions
- **Data-dense table first:** the case table is the primary screen, with server-driven sorting, search, filters, and pagination.
- **Status hierarchy:** status badges and risk chips are the only colored elements, keeping focus on decisioning.
- **Workflow enforcement:** Review -> Validate -> Approve -> Submit is sequential and cannot be skipped.
- **Detail view split:** read-only summary for audit context + editable form for updates.
- **Draft vs submit:** drafts allow partial progress while submission is gated by validation.
- **Role-aware actions:** approval/rejection is restricted by role for compliance separation of duties.

## Accessibility considerations
- Semantic HTML landmarks (`header`, `main`, `section`) and proper table structure (`thead`, `tbody`, `th`, `scope`).
- `aria-busy`, `aria-live`, and `role` used for loading and error states.
- Form fields include explicit labels, inline errors, and `aria-invalid` for failed validation.
- High-contrast focus styles and keyboard-friendly controls across filters, table actions, and forms.

## Trade-offs
- **Mock API by default:** no persistence across reloads unless you point to a real backend.
- **Client-side draft state:** edits are stored locally until submitted.
- **Evidence uploads are metadata-only:** a real system should use file upload endpoints.

## Backend configuration
Set these environment variables to connect to a real API:
```
VITE_API_BASE_URL=https://your-api.example.com
VITE_AUTH_TOKEN=your-jwt-or-api-token
VITE_USE_MOCK=false
```

## API contract (expected)
```
GET /cases?search=&status=&riskLevel=&updatedWithinDays=&sortBy=&sortDirection=&page=&pageSize=
Response: CaseListResponse

GET /cases/:id
Response: Case

PUT /cases/:id
Body: Partial<Case>
Response: Case
```

Response shapes:
```json
{
  "data": ["Case"],
  "total": 58,
  "page": 2,
  "pageSize": 8,
  "summary": {
    "total": 58,
    "pending": 21,
    "approved": 29,
    "rejected": 8
  }
}
```

```json
{
  "id": "C-10420",
  "clientName": "Northbridge Capital",
  "riskScore": 82,
  "riskLevel": "High",
  "status": "Pending",
  "lastUpdated": "2025-01-12T10:22:10.000Z",
  "workflowStepIndex": 2,
  "workflowCompleted": false,
  "formStatus": "Draft",
  "auditTrail": [],
  "comments": [],
  "attachments": []
}
```

## Running locally
```
npm install
npm run dev
```

## Tests
```
npm run test -- --run
```

## Folder structure (high level)
- `src/api`: REST layer and mock server
- `src/auth`: role and permissions context
- `src/features`: dashboard and case workflows
- `src/components`: reusable UI primitives
- `src/hooks`: data fetching and environment hooks
- `src/state`: app state store
- `src/utils`: formatting helpers
