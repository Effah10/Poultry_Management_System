# Database Documentation

MongoDB database schema and setup guide for the Poultry Management System.

## Database Configuration

- **Database Name**: `PoultryManagementSystem`
- **Connection**: MongoDB Atlas or local MongoDB instance
- **Driver**: MongoDB Node.js Driver v7.0.0

## Environment Variables

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/?appName=AppName
MONGODB_DB=PoultryManagementSystem
```

## Collections

### Users

**Collection Name**: `Users`

**Schema:**
```typescript
{
  _id: ObjectId,
  name: string,
  email: string (unique),
  hashedPassword: string,
  role: 'super_admin' | 'admin' | 'user',
  createdAt: string (ISO date),
  updatedAt: string (ISO date)
}
```

**Indexes:**
- `email` (unique)

### Livestock

**Collection Name**: `livestock`

**Schema:**
```typescript
{
  _id: ObjectId,
  tag: string (unique),
  breed: string,
  ageWeeks: number,
  count: number,
  shedId?: string,
  shedName?: string,
  healthStatus: 'Healthy' | 'Sick' | 'Quarantined',
  arrivalDate: string (YYYY-MM-DD),
  notes?: string,
  createdAt: string (ISO date),
  updatedAt?: string (ISO date)
}
```

**Indexes:**
- `tag` (unique)
- `shedId`
- `breed`
- `healthStatus`

### Sheds

**Collection Name**: `sheds`

**Schema:**
```typescript
{
  _id: ObjectId,
  name: string (unique),
  capacity: number,
  location: string,
  description?: string,
  assignedLivestockCount: number,
  createdAt: string (ISO date),
  updatedAt: string (ISO date)
}
```

**Indexes:**
- `name` (unique)
- `location`

### Egg Production

**Collection Name**: `egg_production`

**Schema:**
```typescript
{
  _id: ObjectId,
  date: string (YYYY-MM-DD),
  shedId: string,
  shedName: string,
  eggsCollected: number,
  crackedRejected: number,
  collectedBy: string,
  notes?: string,
  createdAt: string (ISO date)
}
```

**Indexes:**
- `date`
- `shedId`
- Compound: `{ date: 1, shedId: 1 }`

### Mortality

**Collection Name**: `mortality`

**Schema:**
```typescript
{
  _id: ObjectId,
  animalId: string,
  shedId: string,
  shedName: string,
  dateOfDeath: string (YYYY-MM-DD),
  causeOfDeath: string,
  notes?: string,
  createdAt: string (ISO date)
}
```

**Indexes:**
- `dateOfDeath`
- `shedId`
- `causeOfDeath`

### Expenses

**Collection Name**: `expenses`

**Schema:**
```typescript
{
  _id: ObjectId,
  date: string (YYYY-MM-DD),
  category: string,
  amount: number,
  paymentMethod: string,
  supplierPayee: string,
  notes?: string,
  createdAt: string (ISO date)
}
```

**Indexes:**
- `date`
- `category`
- `paymentMethod`

### Sales

**Collection Name**: `sales`

**Schema:**
```typescript
{
  _id: ObjectId,
  date: string (YYYY-MM-DD),
  productType: 'Eggs' | 'Livestock' | 'Other',
  quantity: number,
  unitPrice: number,
  totalAmount: number,
  customerName: string,
  paymentStatus: 'Paid' | 'Pending' | 'Overdue',
  notes?: string,
  eggProductionId?: string,
  createdAt: string (ISO date)
}
```

**Indexes:**
- `date`
- `productType`
- `customerName`
- `paymentStatus`

## Database Setup

### 1. Initial Setup

```bash
# Seed database with initial data
cd frontend
node scripts/reset-and-seed-db.js
```

### 2. Create Admin User

```bash
# Create admin user
node scripts/create-admin-user.js
```

**Default Admin Credentials:**
- Email: `admin@poultry.com`
- Password: `Admin@123`
- Role: `super_admin`

### 3. Verify Connection

```bash
# Test database connection
curl http://localhost:3000/api/test-db
```

## Database Operations

### Connection Management

The database connection is managed in `frontend/src/lib/db/mongodb.ts`:

- Connection pooling (min: 2, max: 10)
- Automatic reconnection
- Timeout handling (10s connect, 45s socket)

### Collection Access

Use collection getters from `frontend/src/lib/db/collections.ts`:

```typescript
import { getLivestockCollection } from '@/lib/db/collections';

const collection = await getLivestockCollection();
```

### Database Wrapper

Use `DbWrapper` for all database operations:

```typescript
import { DbWrapper } from '@/lib/api/db-wrapper';

const db = new DbWrapper(collection);
const items = await db.find({});
```

## Data Seeding

### Reset and Seed

```bash
node scripts/reset-and-seed-db.js
```

This script:
1. Clears all collections (except Users)
2. Seeds sheds (5 records)
3. Seeds livestock (8 records)
4. Seeds egg production (3 records)
5. Seeds mortality (2 records)
6. Seeds expenses (2 records)
7. Seeds sales (2 records)
8. Ensures admin user exists

### Seed Data Structure

- **Sheds**: 5 sheds (A through E)
- **Livestock**: 8 livestock records across different sheds
- **Egg Production**: Recent production records
- **Mortality**: Sample mortality records
- **Expenses**: Sample expense records
- **Sales**: Sample sales records

## Backup and Restore

### Backup

```bash
mongodump --uri="your_connection_string" --db=PoultryManagementSystem --out=./backup
```

### Restore

```bash
mongorestore --uri="your_connection_string" --db=PoultryManagementSystem ./backup/PoultryManagementSystem
```

## Indexes

Recommended indexes for performance:

```javascript
// Livestock
db.livestock.createIndex({ tag: 1 }, { unique: true });
db.livestock.createIndex({ shedId: 1 });
db.livestock.createIndex({ breed: 1 });
db.livestock.createIndex({ healthStatus: 1 });

// Sheds
db.sheds.createIndex({ name: 1 }, { unique: true });
db.sheds.createIndex({ location: 1 });

// Egg Production
db.egg_production.createIndex({ date: 1 });
db.egg_production.createIndex({ shedId: 1 });
db.egg_production.createIndex({ date: 1, shedId: 1 });

// Sales
db.sales.createIndex({ date: 1 });
db.sales.createIndex({ productType: 1 });
db.sales.createIndex({ customerName: 1 });
```

## Data Relationships

- **Livestock → Sheds**: Many-to-One (via `shedId`)
- **Egg Production → Sheds**: Many-to-One (via `shedId`)
- **Mortality → Sheds**: Many-to-One (via `shedId`)
- **Sales → Egg Production**: Optional One-to-One (via `eggProductionId`)

## Migration Notes

The system migrated from JSON file storage to MongoDB. Old JSON files in `frontend/data/` are deprecated and should not be used.

## Performance Considerations

- Use indexes for frequently queried fields
- Implement pagination for large datasets
- Use connection pooling
- Monitor query performance
- Consider aggregation pipelines for complex queries

