# Quick Start Guide

Get up and running with the Poultry Management System in 5 minutes.

## 🚀 Setup Steps

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
Create `.env.local` file:
```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB=PoultryManagementSystem
JWT_SECRET=your_random_secret_key
```

### 3. Seed Database
```bash
node scripts/reset-and-seed-db.js
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Access Application
- URL: http://localhost:3000
- Login: admin@poultry.com
- Password: Admin@123

## 📁 Where to Find Things

### Backend Code
- **API Routes**: `src/app/api/`
- **Database**: `src/lib/db/`
- **Scripts**: `scripts/`

### Frontend Code
- **Pages**: `src/app/dashboard/`
- **Components**: `src/components/`
- **API Client**: `src/lib/api/`

### Documentation
- **Main README**: `README.md`
- **Project Structure**: `PROJECT_STRUCTURE.md`
- **API Docs**: `docs/API.md`
- **Database**: `docs/DATABASE.md`

## 🔧 Common Tasks

### Add New Feature
1. Define types in `src/types/`
2. Create API route in `src/app/api/`
3. Add API client in `src/lib/api/`
4. Build component in `src/components/`
5. Create page in `src/app/dashboard/`

### Reset Database
```bash
node scripts/reset-and-seed-db.js
```

### Build for Production
```bash
npm run build
npm start
```

## 📚 Need More Help?

- See [DEVELOPMENT.md](DEVELOPMENT.md) for detailed guide
- See [API.md](API.md) for API reference
- See [DATABASE.md](DATABASE.md) for database info

