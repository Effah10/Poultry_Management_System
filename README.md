# Poultry Management System

A comprehensive web application for managing poultry farm operations including livestock tracking, production monitoring, sales, expenses, and reporting.

## 📁 Project Structure

```
poultry_system/
├── frontend/              # Next.js Application
│   ├── src/
│   │   ├── app/          # Next.js App Router
│   │   │   ├── api/      # 🔵 BACKEND: API Routes (thin wrappers)
│   │   │   ├── dashboard/# 🟢 FRONTEND: Pages
│   │   │   └── ...
│   │   │
│   │   ├── components/   # 🟢 FRONTEND: React Components
│   │   ├── lib/          # 🟢 FRONTEND: Frontend Libraries
│   │   │   └── api/      # API Client Functions
│   │   ├── types/        # TypeScript Type Definitions
│   │   └── contexts/     # React Context Providers
│   │
│   ├── scripts/          # Database Seeding Scripts
│   └── package.json
│
├── backend/              # 🔵 BACKEND: Backend Logic (Root Level)
│   ├── database/         # Database connection & operations
│   ├── middleware/       # Authentication & authorization
│   ├── services/         # Business logic services
│   └── utils/            # Backend utilities
│
├── docs/                 # 📚 Documentation
│   ├── API.md           # API Documentation
│   ├── DATABASE.md      # Database Schema & Setup
│   ├── DEPLOYMENT.md    # Deployment Guide
│   ├── DEVELOPMENT.md   # Development Guide
│   └── QUICK_START.md   # Quick Start Guide
│
├── PROJECT_STRUCTURE.md  # Detailed Structure Guide
└── README.md            # This file
```

## 🏗️ Architecture Overview

### Frontend (`frontend/`)
- **Framework**: Next.js 15 with App Router
- **UI**: React 19, Tailwind CSS
- **State Management**: React Context API
- **API Client**: Custom fetch wrappers in `lib/api/`

### Backend (`backend/` & `frontend/src/app/api/`)
- **API Framework**: Next.js API Routes (in `frontend/src/app/api/`)
- **Backend Logic**: Separated in root-level `backend/` folder
  - Database: MongoDB connection & operations
  - Middleware: Authentication & authorization
  - Services: Business logic (to be expanded)
  - Utils: Error handling, JWT, etc.
- **Database**: MongoDB with native driver
- **Authentication**: JWT tokens
- **Error Handling**: Centralized error handling system

### Database
- **Type**: MongoDB (Atlas or local)
- **Connection**: Managed in `backend/database/mongodb.ts`
- **Collections**: Defined in `backend/database/collections.ts`

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB connection string
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd poultry_system
   ```

2. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your configuration:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   MONGODB_DB=PoultryManagementSystem
   JWT_SECRET=your_jwt_secret_key
   ```

4. **Seed the database**
   ```bash
   node scripts/reset-and-seed-db.js
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Login: admin@poultry.com / Admin@123

## 📚 Documentation

- [API Documentation](docs/API.md) - API endpoints and usage
- [Database Schema](docs/DATABASE.md) - Database structure and collections
- [Development Guide](docs/DEVELOPMENT.md) - Development setup and guidelines
- [Deployment Guide](docs/DEPLOYMENT.md) - Production deployment instructions

## 🔑 Key Features

- ✅ Livestock Management (CRUD operations)
- ✅ Shed Management
- ✅ Egg Production Tracking
- ✅ Mortality Tracking
- ✅ Sales & Expenses Management
- ✅ Food & Vaccine Inventory
- ✅ Comprehensive Reporting
- ✅ User Authentication & Authorization
- ✅ Responsive UI Design

## 🛠️ Technology Stack

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, MongoDB
- **Authentication**: JWT, bcrypt
- **Charts**: Recharts
- **PDF Generation**: jsPDF, html2canvas

## 📝 Development Guidelines

### Code Organization

1. **Backend Logic** (`frontend/src/app/api/`)
   - API routes follow RESTful conventions
   - Use `withErrorHandler` wrapper for error handling
   - Use `DbWrapper` for database operations

2. **Frontend Components** (`frontend/src/components/`)
   - Organized by feature/module
   - Reusable components in `common/`
   - Feature-specific components in their own folders

3. **Type Definitions** (`frontend/src/types/`)
   - One file per entity
   - Shared types in separate files

4. **API Client** (`frontend/src/lib/api/`)
   - One file per resource
   - Centralized error handling
   - Type-safe API calls

### Adding New Features

1. Create TypeScript types in `src/types/`
2. Add API routes in `src/app/api/`
3. Create API client functions in `src/lib/api/`
4. Build UI components in `src/components/`
5. Add pages in `src/app/dashboard/`
6. Update sidebar navigation in `src/components/Sidebar.tsx`

## 🔒 Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Environment variables for sensitive data
- Input validation on all API endpoints

## 📄 License

[Your License Here]

## 👥 Contributors

[Your Team/Contributors]

## 📞 Support

For issues and questions, please open an issue in the repository.

