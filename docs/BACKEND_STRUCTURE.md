# Backend Structure Guide

This document explains the backend folder organization and how to work with it.

## 📁 Backend Folder Structure

```
frontend/src/backend/
├── database/              # Database Layer
│   ├── mongodb.ts        # MongoDB connection setup
│   ├── collections.ts    # Collection getters with type safety
│   └── db-wrapper.ts     # Database operation wrapper with timeouts
│
├── middleware/            # Authentication & Authorization
│   └── auth.ts           # JWT authentication middleware
│
├── services/              # Business Logic Services
│   └── (to be added)     # Future: livestock.service.ts, etc.
│
├── utils/                 # Backend Utilities
│   ├── error-handler.ts  # Centralized error handling
│   └── jwt.ts            # JWT token generation & verification
│
├── index.ts              # Central export point
└── README.md             # Backend documentation
```

## 🎯 Purpose

The `backend/` folder contains **all backend logic** separated from frontend code:

- ✅ **Database operations** - Connection, queries, data access
- ✅ **Authentication** - JWT, middleware, authorization
- ✅ **Business logic** - Services, validations, calculations
- ✅ **Utilities** - Error handling, helpers

## 📝 Usage Examples

### Database Operations

```typescript
// In API routes (app/api/...)
import { getLivestockCollection } from '@/backend/database/collections';
import { DbWrapper } from '@/backend/database/db-wrapper';

const collection = await getLivestockCollection();
const db = new DbWrapper(collection);
const items = await db.find({ status: 'active' });
```

### Error Handling

```typescript
import { withErrorHandler, ApiError } from '@/backend/utils/error-handler';

export const GET = withErrorHandler(async (request) => {
  // Your code
  if (error) {
    throw new ApiError('Error message', 400);
  }
});
```

### Authentication

```typescript
import { withAuth, withRole } from '@/backend/middleware/auth';

// Protected route
export const POST = withAuth(async (request, user) => {
  // user is authenticated
});

// Role-based route
export const DELETE = withRole(['admin'], async (request, user) => {
  // Only admins
});
```

## 🔄 API Routes Pattern

API routes in `app/api/` should be **thin wrappers** that call backend services:

```typescript
// app/api/livestock/route.ts
import { withErrorHandler } from '@/backend/utils/error-handler';
import { getLivestockCollection } from '@/backend/database/collections';
import { DbWrapper } from '@/backend/database/db-wrapper';

export const GET = withErrorHandler(async (request) => {
  // 1. Get collection
  const collection = await getLivestockCollection();
  const db = new DbWrapper(collection);
  
  // 2. Perform operation
  const items = await db.find({});
  
  // 3. Return response
  return NextResponse.json({ data: items });
});
```

## 🚀 Future: Services Layer

As the project grows, add business logic services:

```typescript
// backend/services/livestock.service.ts
import { getLivestockCollection } from '../database/collections';
import { DbWrapper } from '../database/db-wrapper';

export class LivestockService {
  async getAll() {
    const collection = await getLivestockCollection();
    const db = new DbWrapper(collection);
    return db.find({});
  }
  
  async create(data: CreateLivestockData) {
    // Validation, business logic, etc.
    // Then database operation
  }
}
```

Then API routes become even simpler:

```typescript
// app/api/livestock/route.ts
import { LivestockService } from '@/backend/services/livestock.service';

export const GET = withErrorHandler(async () => {
  const service = new LivestockService();
  const items = await service.getAll();
  return NextResponse.json({ data: items });
});
```

## 📚 Related Documentation

- [DEVELOPMENT.md](DEVELOPMENT.md) - Development guide
- [API.md](API.md) - API documentation
- [DATABASE.md](DATABASE.md) - Database guide
- [MIGRATION.md](MIGRATION.md) - Migration from old structure

