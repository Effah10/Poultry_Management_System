# Development Guide

This guide provides information for developers working on the Poultry Management System.

## 📁 Project Structure Explained

### Frontend Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # Backend API Routes (Server-side)
│   │   │   ├── auth/          # Authentication endpoints
│   │   │   ├── livestock/     # Livestock CRUD operations
│   │   │   ├── sheds/         # Shed management
│   │   │   └── ...            # Other resource endpoints
│   │   ├── dashboard/         # Frontend Pages (Client-side)
│   │   │   ├── livestock/     # Livestock management page
│   │   │   ├── sheds/         # Shed management page
│   │   │   └── ...            # Other dashboard pages
│   │   ├── login/             # Login page
│   │   └── layout.tsx         # Root layout
│   │
│   ├── components/            # React Components
│   │   ├── common/           # Reusable components (Modal, ConfirmModal)
│   │   ├── livestock/        # Livestock-specific components
│   │   ├── sheds/            # Shed-specific components
│   │   └── ...               # Other feature components
│   │
│   ├── lib/                   # Shared Libraries
│   │   ├── api/              # API Client Functions (Frontend → Backend)
│   │   │   ├── livestock.ts  # Livestock API calls
│   │   │   ├── sheds.ts      # Shed API calls
│   │   │   ├── error-handler.ts  # Error handling utilities
│   │   │   └── db-wrapper.ts     # Database operation wrapper
│   │   ├── db/               # Database Configuration
│   │   │   ├── mongodb.ts    # MongoDB connection
│   │   │   └── collections.ts # Collection getters
│   │   └── utils/            # Utility Functions
│   │       ├── date.ts       # Date formatting
│   │       └── pdf-generation.ts # PDF utilities
│   │
│   ├── types/                 # TypeScript Type Definitions
│   │   ├── livestock.ts      # Livestock types
│   │   ├── shed.ts           # Shed types
│   │   └── ...               # Other entity types
│   │
│   └── contexts/              # React Context Providers
│       ├── AuthProvider.tsx   # Authentication context
│       └── ...                # Other contexts
│
├── scripts/                   # Database Scripts
│   ├── seed-db.js            # Seed database with sample data
│   └── reset-and-seed-db.js  # Reset and seed database
│
└── data/                      # Legacy JSON files (deprecated, use MongoDB)
```

## 🔄 Data Flow

### Request Flow

1. **User Action** → Frontend Component
2. **Component** → API Client Function (`lib/api/`)
3. **API Client** → Next.js API Route (`app/api/`)
4. **API Route** → Database Operations (`lib/db/`)
5. **Database** → MongoDB
6. **Response** flows back through the chain

### Example: Creating Livestock

```
User fills form
  ↓
LivestockForm.tsx calls createLivestock()
  ↓
lib/api/livestock.ts makes POST request
  ↓
app/api/livestock/route.ts handles request
  ↓
Uses DbWrapper to insert into MongoDB
  ↓
Returns response to frontend
  ↓
Component updates UI
```

## 🛠️ Development Workflow

### 1. Setting Up Development Environment

```bash
# Install dependencies
cd frontend
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your MongoDB connection

# Seed database
node scripts/reset-and-seed-db.js

# Start development server
npm run dev
```

### 2. Adding a New Feature

#### Step 1: Define Types
Create or update type definitions in `src/types/`:

```typescript
// src/types/example.ts
export interface Example {
  id: string;
  name: string;
  // ... other fields
}
```

#### Step 2: Create API Route
Add API endpoints in `src/app/api/example/`:

```typescript
// src/app/api/example/route.ts
import { withErrorHandler } from '@/lib/api/error-handler';
import { getExampleCollection } from '@/lib/db/collections';

export const GET = withErrorHandler(async (request) => {
  const collection = await getExampleCollection();
  // ... implementation
});
```

#### Step 3: Create API Client
Add client functions in `src/lib/api/example.ts`:

```typescript
// src/lib/api/example.ts
export async function listExamples() {
  return apiRequest<Example[]>('');
}
```

#### Step 4: Build UI Components
Create components in `src/components/example/`:

```typescript
// src/components/example/ExampleList.tsx
'use client';
// ... component implementation
```

#### Step 5: Create Page
Add page in `src/app/dashboard/example/`:

```typescript
// src/app/dashboard/example/page.tsx
'use client';
// ... page implementation
```

#### Step 6: Update Navigation
Add to sidebar in `src/components/Sidebar.tsx`

### 3. Database Operations

Always use the `DbWrapper` class for database operations:

```typescript
import { DbWrapper } from '@/lib/api/db-wrapper';
import { getCollection } from '@/lib/db/collections';

const collection = await getCollection('example');
const db = new DbWrapper(collection);

// Find documents
const items = await db.find({ status: 'active' });

// Insert document
const result = await db.insertOne(newItem);

// Update document
await db.findOneAndUpdate(
  { _id: new ObjectId(id) },
  { $set: { name: 'Updated' } }
);

// Delete document
await db.deleteOne({ _id: new ObjectId(id) });
```

### 4. Error Handling

Use the `withErrorHandler` wrapper for API routes:

```typescript
import { withErrorHandler, ApiError } from '@/lib/api/error-handler';

export const POST = withErrorHandler(async (request) => {
  // Your code here
  if (error) {
    throw new ApiError('Error message', 400);
  }
});
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Test CRUD operations for each resource
- [ ] Verify error handling
- [ ] Test authentication flows
- [ ] Check responsive design
- [ ] Validate form inputs
- [ ] Test pagination and filtering

### Database Testing

```bash
# Reset and seed database
node scripts/reset-and-seed-db.js

# Test database connection
curl http://localhost:3000/api/test-db
```

## 📝 Code Style Guidelines

### TypeScript

- Use TypeScript for all new code
- Define types for all data structures
- Avoid `any` type
- Use interfaces for object shapes

### React Components

- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use TypeScript for props

### API Routes

- Use RESTful conventions
- Return consistent response formats
- Handle errors gracefully
- Validate input data

### File Naming

- Components: `PascalCase.tsx`
- Utilities: `camelCase.ts`
- Types: `camelCase.ts`
- API routes: `route.ts` (Next.js convention)

## 🔍 Debugging

### Common Issues

1. **Database Connection Errors**
   - Check `.env.local` file
   - Verify MongoDB connection string
   - Check network connectivity

2. **Type Errors**
   - Run `npm run build` to see all TypeScript errors
   - Check type definitions in `src/types/`

3. **API Errors**
   - Check browser console for client errors
   - Check server logs for API errors
   - Verify API route paths match client calls

### Debug Tools

- Browser DevTools for frontend debugging
- Next.js built-in error overlay
- MongoDB Compass for database inspection
- Postman/Thunder Client for API testing

## 🚀 Building for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [MongoDB Node.js Driver](https://www.mongodb.com/docs/drivers/node/current/)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

