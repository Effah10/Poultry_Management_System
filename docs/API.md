# API Documentation

Complete API reference for the Poultry Management System.

## Base URL

- Development: `http://localhost:3000/api`
- Production: `https://your-domain.com/api`

## Authentication

Most endpoints require authentication via JWT token. Include the token in the Authorization header:

```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "data": [...],
  "message": "Success message",
  "success": true
}
```

### Error Response
```json
{
  "message": "Error message",
  "success": false,
  "error": "Detailed error (development only)"
}
```

## Endpoints

### Authentication

#### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "user"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "email": "john@example.com",
    "name": "John Doe",
    "role": "user"
  },
  "token": "jwt_token_here"
}
```

#### POST `/api/auth/login`
Login user.

**Request Body:**
```json
{
  "email": "admin@poultry.com",
  "password": "Admin@123"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "...",
    "email": "admin@poultry.com",
    "name": "Super Admin",
    "role": "super_admin"
  },
  "token": "jwt_token_here"
}
```

### Livestock

#### GET `/api/livestock`
Get list of livestock with filtering and pagination.

**Query Parameters:**
- `q` - Search query
- `page` - Page number (default: 1)
- `pageSize` - Items per page (default: 10)
- `breed` - Filter by breed
- `shed` - Filter by shed ID
- `status` - Filter by health status
- `sortBy` - Sort field (default: arrivalDate)
- `sortOrder` - Sort order: asc/desc (default: desc)

**Response:** `200 OK`
```json
{
  "data": [
    {
      "id": "...",
      "tag": "CHK-001",
      "breed": "Rhode Island Red",
      "ageWeeks": 12,
      "count": 25,
      "shedId": "...",
      "shedName": "Shed A",
      "healthStatus": "Healthy",
      "arrivalDate": "2024-01-15",
      "notes": "...",
      "createdAt": "..."
    }
  ],
  "total": 100,
  "page": 1,
  "pageSize": 10,
  "totalPages": 10
}
```

#### POST `/api/livestock`
Create new livestock record.

**Request Body:**
```json
{
  "tag": "CHK-001",
  "breed": "Rhode Island Red",
  "ageWeeks": 12,
  "count": 25,
  "shedId": "optional_shed_id",
  "healthStatus": "Healthy",
  "arrivalDate": "2024-01-15",
  "notes": "Optional notes"
}
```

**Response:** `201 Created`

#### PUT `/api/livestock/[id]`
Update livestock record.

**Request Body:** (same as POST, all fields optional)

**Response:** `200 OK`

#### DELETE `/api/livestock/[id]`
Delete livestock record.

**Response:** `200 OK`
```json
{
  "message": "Livestock record deleted successfully"
}
```

#### POST `/api/livestock/bulk-delete`
Delete multiple livestock records.

**Request Body:**
```json
{
  "ids": ["id1", "id2", "id3"]
}
```

**Response:** `200 OK`
```json
{
  "message": "Successfully deleted 3 livestock record(s)",
  "deletedCount": 3
}
```

### Sheds

#### GET `/api/sheds`
Get list of sheds.

**Query Parameters:**
- `q` - Search query
- `location` - Filter by location
- `page` - Page number
- `pageSize` - Items per page
- `sortBy` - Sort field
- `sortOrder` - Sort order

**Response:** `200 OK`

#### POST `/api/sheds`
Create new shed.

**Request Body:**
```json
{
  "name": "Shed A",
  "capacity": 100,
  "location": "North Block",
  "description": "Primary layer shed"
}
```

#### PUT `/api/sheds/[id]`
Update shed.

#### DELETE `/api/sheds/[id]`
Delete shed.

### Egg Production

#### GET `/api/egg-production`
Get egg production records.

**Query Parameters:**
- `shedId` - Filter by shed
- `dateFrom` - Start date
- `dateTo` - End date
- `page`, `pageSize`, `sortBy`, `sortOrder`

#### POST `/api/egg-production`
Create egg production record.

**Request Body:**
```json
{
  "date": "2024-01-15",
  "shedId": "...",
  "eggsCollected": 85,
  "crackedRejected": 3,
  "collectedBy": "John Doe",
  "notes": "..."
}
```

### Expenses

#### GET `/api/expenses`
Get expense records.

#### POST `/api/expenses`
Create expense record.

**Request Body:**
```json
{
  "date": "2024-01-15",
  "category": "Feed",
  "amount": 500,
  "paymentMethod": "Bank Transfer",
  "supplierPayee": "AgriFeed Supplies Ltd",
  "notes": "..."
}
```

### Sales

#### GET `/api/sales`
Get sales records.

#### POST `/api/sales`
Create sales record.

**Request Body:**
```json
{
  "date": "2024-01-15",
  "productType": "Eggs",
  "quantity": 100,
  "unitPrice": 0.5,
  "totalAmount": 50,
  "customerName": "John Smith",
  "paymentStatus": "Paid",
  "notes": "..."
}
```

### Mortality

#### GET `/api/mortality`
Get mortality records.

#### POST `/api/mortality`
Create mortality record.

**Request Body:**
```json
{
  "animalId": "CH-001",
  "shedId": "...",
  "dateOfDeath": "2024-01-15",
  "causeOfDeath": "Disease",
  "notes": "..."
}
```

## Error Codes

- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error
- `503` - Service Unavailable (database connection issues)
- `504` - Gateway Timeout (request timeout)

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting for production.

## Pagination

All list endpoints support pagination:
- Default page size: 10
- Maximum page size: 100
- Response includes: `total`, `page`, `pageSize`, `totalPages`

## Filtering

Most list endpoints support:
- Text search via `q` parameter
- Field-specific filters
- Date range filters (where applicable)

## Sorting

All list endpoints support sorting:
- `sortBy` - Field to sort by
- `sortOrder` - `asc` or `desc`

