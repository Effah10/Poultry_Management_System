# Frontend API Client

This directory contains **frontend API client functions** that make HTTP requests to the backend API routes.

> **Note**: For backend logic (database, services, middleware), see `src/backend/` folder.

## Purpose

These files provide type-safe API client functions for frontend components to call backend API routes.

## Structure

Each resource has its own API client file:
- `livestock.ts` - Livestock API calls
- `sheds.ts` - Shed API calls
- `egg-production.ts` - Egg production API calls
- `mortality.ts` - Mortality API calls
- `expenses.ts` - Expenses API calls
- `sales.ts` - Sales API calls
- etc.

## Usage Example

```typescript
// In a React component
import { listLivestock, createLivestock } from '@/lib/api/livestock';

// Fetch data
const data = await listLivestock({ page: 1, pageSize: 10 });

// Create new record
const newLivestock = await createLivestock({
  tag: 'CHK-001',
  breed: 'Rhode Island Red',
  // ... other fields
});
```

## Backend Code Location

Backend logic is in `../../backend/` (root level):
- **Database**: `backend/database/`
- **Middleware**: `backend/middleware/`
- **Error Handling**: `backend/utils/error-handler.ts`
- **JWT**: `backend/utils/jwt.ts`

See [Backend Structure Guide](../../../backend/README.md) for backend code.
