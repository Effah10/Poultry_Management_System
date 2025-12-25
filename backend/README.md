# Backend Directory

This directory contains all backend logic, separated from frontend code for better organization and maintainability.

## Structure

```
backend/
├── database/          # Database connection and operations
│   ├── mongodb.ts     # MongoDB connection setup
│   ├── collections.ts # Collection getters
│   └── db-wrapper.ts  # Database operation wrapper
│
├── middleware/        # Authentication and authorization
│   └── auth.ts        # JWT authentication middleware
│
├── services/          # Business logic services (to be added)
│   └── (future service files)
│
└── utils/             # Backend utilities
    ├── error-handler.ts # Error handling utilities
    └── jwt.ts          # JWT token utilities
```

## Usage

### Database Operations

```typescript
import { getLivestockCollection } from '../../backend/database/collections';
import { DbWrapper } from '../../backend/database/db-wrapper';

const collection = await getLivestockCollection();
const db = new DbWrapper(collection);
const items = await db.find({});
```

### Error Handling

```typescript
import { withErrorHandler, ApiError } from '../../backend/utils/error-handler';

export const GET = withErrorHandler(async (request) => {
  // Your code here
  if (error) {
    throw new ApiError('Error message', 400);
  }
});
```

### Authentication

```typescript
import { withAuth, withRole } from '../../backend/middleware/auth';

// Protected route
export const POST = withAuth(async (request, user) => {
  // user is authenticated
});

// Role-based route
export const DELETE = withRole(['admin'], async (request, user) => {
  // Only admins can access
});
```

## Note

API routes remain in `frontend/src/app/api/` (Next.js requirement), but they should be thin wrappers that call backend services from this directory.

