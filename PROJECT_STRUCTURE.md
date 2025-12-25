# Project Structure Guide

This document provides a detailed overview of the project structure for easy navigation and understanding.

## 📂 Directory Structure

```
poultry_system/
│
├── frontend/                          # Main application directory
│   │
│   ├── src/                          # Source code
│   │   │
│   │   ├── app/                      # Next.js App Router
│   │   │   ├── api/                  # 🔵 BACKEND: API Routes (Server-side)
│   │   │   │   │                     # Note: These are thin wrappers that call backend services
│   │   │   │   ├── auth/            # Authentication endpoints
│   │   │   │   ├── livestock/       # Livestock CRUD API
│   │   │   │   ├── sheds/           # Shed management API
│   │   │   │   ├── egg-production/  # Egg production API
│   │   │   │   ├── mortality/       # Mortality tracking API
│   │   │   │   ├── expenses/        # Expenses API
│   │   │   │   ├── sales/           # Sales API
│   │   │   │   └── ...              # Other resource APIs
│   │   │   │
│   │   │   ├── dashboard/           # 🟢 FRONTEND: Dashboard Pages
│   │   │   │   ├── livestock/       # Livestock management page
│   │   │   │   ├── sheds/           # Shed management page
│   │   │   │   ├── egg-production/  # Egg production page
│   │   │   │   └── ...              # Other dashboard pages
│   │   │   │
│   │   │   ├── login/               # Login page
│   │   │   ├── profile/             # User profile page
│   │   │   ├── settings/            # Settings pages
│   │   │   ├── layout.tsx           # Root layout
│   │   │   └── page.tsx             # Home page
│   │   │
│   │   ├── components/              # 🟢 FRONTEND: React Components
│   │   ├── lib/                     # 🟢 FRONTEND: Frontend Libraries
│   │   │   └── api/                # API Client Functions (Frontend → Backend)
│   │   ├── types/                   # TypeScript Type Definitions
│   │   └── contexts/                # React Context Providers
│   │
│   ├── scripts/                     # Database Seeding Scripts
│   └── package.json
│
├── backend/                         # 🔵 BACKEND: Backend Logic (Root Level)
│   ├── database/                    # Database layer
│   │   ├── mongodb.ts              # MongoDB connection
│   │   ├── collections.ts          # Collection getters
│   │   └── db-wrapper.ts           # Database operation wrapper
│   │
│   ├── middleware/                  # Authentication & Authorization
│   │   └── auth.ts                 # JWT auth middleware
│   │
│   ├── services/                    # Business Logic Services
│   │   └── (future service files)
│   │
│   ├── utils/                       # Backend Utilities
│   │   ├── error-handler.ts        # Error handling
│   │   └── jwt.ts                  # JWT token utilities
│   │
│   ├── index.ts                     # Backend exports
│   └── README.md                    # Backend documentation
│   │   │
│   │   ├── components/              # 🟢 FRONTEND: React Components
│   │   │   ├── common/             # Reusable components
│   │   │   │   ├── Modal.tsx       # Modal component
│   │   │   │   └── ConfirmModal.tsx # Confirmation modal
│   │   │   │
│   │   │   ├── livestock/          # Livestock-specific components
│   │   │   │   ├── LivestockList.tsx
│   │   │   │   ├── LivestockForm.tsx
│   │   │   │   └── LivestockCard.tsx
│   │   │   │
│   │   │   ├── sheds/              # Shed-specific components
│   │   │   ├── reports/            # Report components
│   │   │   ├── Sidebar.tsx         # Navigation sidebar
│   │   │   ├── TopNavbar.tsx       # Top navigation bar
│   │   │   └── DashboardLayout.tsx # Main layout wrapper
│   │   │
│   │   ├── lib/                     # 🟢 FRONTEND: Frontend Libraries
│   │   │   │
│   │   │   ├── api/                # API Client Functions (Frontend → Backend)
│   │   │   │   ├── livestock.ts    # Livestock API calls
│   │   │   │   ├── sheds.ts        # Shed API calls
│   │   │   │   └── ...             # Other API client files
│   │   │   │
│   │   │   ├── utils/              # Frontend Utility Functions
│   │   │   │   ├── date.ts         # Date formatting
│   │   │   │   └── pdf-generation.ts # PDF utilities
│   │   │   │
│   │   │   └── auth.ts             # Frontend auth utilities
│   │   │
│   │   ├── types/                   # TypeScript Type Definitions
│   │   │   ├── livestock.ts        # Livestock types
│   │   │   ├── shed.ts             # Shed types
│   │   │   ├── user.ts             # User types
│   │   │   └── ...                 # Other entity types
│   │   │
│   │   ├── contexts/                # React Context Providers
│   │   │   ├── AuthProvider.tsx    # Authentication context
│   │   │   └── ...                 # Other contexts
│   │   │
│   │   └── hooks/                   # Custom React Hooks
│   │       └── useTranslation.ts   # Translation hook
│   │
│   ├── scripts/                     # 🔵 BACKEND: Database Scripts
│   │   ├── seed-db.js              # Seed database
│   │   ├── reset-and-seed-db.js    # Reset and seed
│   │   └── create-admin-user.js    # Create admin user
│   │
│   ├── data/                        # ⚠️ DEPRECATED: Old JSON files
│   │   └── *.json                  # Legacy data files (not used)
│   │
│   ├── public/                      # Static Assets
│   │   └── *.svg                   # Images and icons
│   │
│   ├── .env.local                   # Environment variables (not in git)
│   ├── package.json                 # Dependencies
│   ├── tsconfig.json                # TypeScript config
│   └── next.config.ts               # Next.js config
│
├── docs/                            # 📚 DOCUMENTATION
│   ├── API.md                      # API documentation
│   ├── DATABASE.md                 # Database schema
│   ├── DEVELOPMENT.md              # Development guide
│   └── DEPLOYMENT.md               # Deployment guide
│
├── README.md                        # Main project README
└── PROJECT_STRUCTURE.md            # This file
```

## 🎯 Key Directories Explained

### 🔵 Backend Code
Located in `frontend/src/app/api/` and `frontend/src/lib/db/`:
- **API Routes**: Handle HTTP requests, business logic, database operations
- **Database**: Connection management, collection access
- **Scripts**: Database seeding and maintenance

### 🟢 Frontend Code
Located in `frontend/src/app/dashboard/`, `frontend/src/components/`, and `frontend/src/lib/api/`:
- **Pages**: User-facing pages and routes
- **Components**: Reusable UI components
- **API Client**: Functions to call backend APIs

### 📚 Documentation
Located in `docs/`:
- API reference
- Database schema
- Development guidelines
- Deployment instructions

## 🔄 Data Flow

```
User Action
    ↓
Frontend Component (components/)
    ↓
API Client Function (lib/api/)
    ↓
Next.js API Route (app/api/)
    ↓
Database Operations (lib/db/)
    ↓
MongoDB Database
```

## 📝 File Naming Conventions

- **Components**: `PascalCase.tsx` (e.g., `LivestockList.tsx`)
- **Utilities**: `camelCase.ts` (e.g., `date.ts`)
- **Types**: `camelCase.ts` (e.g., `livestock.ts`)
- **API Routes**: `route.ts` (Next.js convention)
- **Pages**: `page.tsx` (Next.js convention)

## 🚫 What NOT to Modify

- `node_modules/` - Dependencies (managed by npm)
- `.next/` - Build output (regenerated on build)
- `data/*.json` - Deprecated, use MongoDB instead
- `.env.local` - Contains secrets, don't commit

## ✅ Safe to Modify

- `src/app/api/` - Backend API routes
- `src/app/dashboard/` - Frontend pages
- `src/components/` - UI components
- `src/lib/` - Shared libraries
- `src/types/` - Type definitions
- `scripts/` - Database scripts

## 🔍 Finding Code

### Looking for Backend Logic?
→ Check `src/app/api/` for API routes
→ Check `src/lib/db/` for database code

### Looking for Frontend UI?
→ Check `src/app/dashboard/` for pages
→ Check `src/components/` for components

### Looking for API Calls?
→ Check `src/lib/api/` for client functions

### Looking for Types?
→ Check `src/types/` for TypeScript definitions

## 📖 Additional Resources

- [README.md](README.md) - Project overview
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) - Development guide
- [docs/API.md](docs/API.md) - API documentation
- [docs/DATABASE.md](docs/DATABASE.md) - Database guide

