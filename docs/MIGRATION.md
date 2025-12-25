# Migration Guide: Backend Folder Structure

This document explains the migration to the new backend folder structure.

## What Changed

### Before
All backend code was mixed in `lib/` folder:
- `lib/db/` - Database code
- `lib/api/error-handler.ts` - Error handling
- `lib/jwt.ts` - JWT utilities
- `lib/api/middleware.ts` - Auth middleware

### After
Backend code is now organized in `backend/` folder:
- `backend/database/` - Database code
- `backend/utils/error-handler.ts` - Error handling
- `backend/utils/jwt.ts` - JWT utilities
- `backend/middleware/auth.ts` - Auth middleware

## Import Changes

### Old Imports (Deprecated)
```typescript
import { getLivestockCollection } from '@/lib/db/collections';
import { DbWrapper } from '@/lib/api/db-wrapper';
import { withErrorHandler } from '@/lib/api/error-handler';
import { generateToken } from '@/lib/jwt';
import { withAuth } from '@/lib/api/middleware';
```

### New Imports (Use These)
```typescript
import { getLivestockCollection } from '@/backend/database/collections';
import { DbWrapper } from '@/backend/database/db-wrapper';
import { withErrorHandler } from '@/backend/utils/error-handler';
import { generateToken } from '@/backend/utils/jwt';
import { withAuth } from '@/backend/middleware/auth';
```

### Or Use Central Export
```typescript
import { 
  getLivestockCollection,
  DbWrapper,
  withErrorHandler,
  generateToken,
  withAuth
} from '@/backend';
```

## Updated Files

All API routes have been updated to use the new imports:
- ✅ `app/api/livestock/**`
- ✅ `app/api/sheds/**`
- ✅ `app/api/auth/**`
- ✅ `app/api/egg-production/**`
- ✅ `app/api/mortality/**`
- ✅ `app/api/expenses/**`
- ✅ `app/api/sales/**`
- ✅ `app/api/test-db/**`
- ✅ `app/api/seed/**`

## Backward Compatibility

Old files in `lib/` are kept for backward compatibility but are deprecated:
- `lib/db/` - Still works, but use `backend/database/` instead
- `lib/api/middleware.ts` - Re-exports from backend
- `lib/jwt.ts` - Still works, but use `backend/utils/jwt.ts` instead

## Benefits

1. **Clear Separation**: Backend and frontend code are clearly separated
2. **Better Organization**: Related backend code is grouped together
3. **Easier Maintenance**: Backend developers know where to find backend code
4. **Scalability**: Easy to add services, repositories, etc.

## Next Steps

1. Gradually migrate any remaining code using old imports
2. Add business logic services in `backend/services/`
3. Consider adding repositories in `backend/repositories/` if needed
4. Remove deprecated files in `lib/` once migration is complete

