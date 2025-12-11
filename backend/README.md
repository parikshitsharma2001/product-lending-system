# School Equipment Lending Portal - NestJS Backend

## Overview
This is a NestJS-based backend for the School Lending Equipment Management System. It provides RESTful APIs for equipment management, user authentication, and lending operations.

## Tech Stack
- **Framework**: NestJS 10.x
- **Database**: MySQL (via mysql2)
- **Authentication**: JWT (passport-jwt)
- **Password Hashing**: bcrypt
- **Validation**: class-validator, class-transformer

## Project Structure

```
src/
├── analytics/              # Analytics and repair log module
│   ├── dto/
│   ├── analytics.controller.ts
│   ├── analytics.service.ts
│   └── analytics.module.ts
├── auth/                   # Authentication module
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── jwt.strategy.ts
│   ├── jwt-auth.guard.ts
│   ├── roles.guard.ts
│   └── roles.decorator.ts
├── database/               # Database connection module
│   ├── database.service.ts
│   └── database.module.ts
├── equipment/              # Equipment management module
│   ├── dto/
│   ├── equipment.controller.ts
│   ├── equipment.service.ts
│   └── equipment.module.ts
├── equipment-category/     # Category management module
│   ├── dto/
│   ├── equipment-category.controller.ts
│   ├── equipment-category.service.ts
│   └── equipment-category.module.ts
├── lending/                # Lending operations module
│   ├── dto/
│   ├── lending.controller.ts
│   ├── lending.service.ts
│   └── lending.module.ts
├── users/                  # User management module
│   ├── dto/
│   ├── users.controller.ts
│   ├── users.service.ts
│   └── users.module.ts
├── app.controller.ts
├── app.module.ts
└── main.ts
```

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment Variables**
   
   Create a `.env` file in the root directory:
   ```env
   DB_HOST=db4free.net
   DB_PORT=3306
   DB_USER=your_username
   DB_PASSWORD=your_password
   DB_NAME=school_lending_p
   SECRET_KEY=your_secret_key_here
   ```

## Running the Application

### Development Mode
```bash
npm run start:dev
```
Server runs on `http://127.0.0.1:8000`

### Production Mode
```bash
npm run build
npm run start:prod
```

### Debug Mode
```bash
npm run start:debug
```

## API Endpoints

### Authentication
- `POST /users/signup` - Register new user
- `POST /users/login` - User login (returns JWT token)

### Equipment Management
- `GET /equipment` - List all equipment (with filters)
- `POST /equipment` - Add new equipment
- `PUT /equipment/:id` - Update equipment
- `DELETE /equipment/:id` - Delete equipment

### Equipment Categories
- `GET /equipment_category` - List all categories
- `POST /equipment_category` - Create category
- `PUT /equipment_category/:id` - Update category
- `DELETE /equipment_category/:id` - Delete category

### Lending Operations
- `POST /lending/request` - Create borrowing request
- `POST /lending/approve/:id` - Approve request (Admin/Staff)
- `POST /lending/reject/:id` - Reject request (Admin/Staff)
- `POST /lending/return/:id` - Return equipment (Admin/Staff)
- `GET /lending/overdue` - Get overdue loans (Admin/Staff)
- `GET /lending` - List all requests (Admin/Staff)
- `GET /lending/requests?status=Pending` - Filter by status
- `GET /lending/:id` - Get specific request

### Analytics
- `GET /analytics/usage/top-requested` - Top 5 requested equipment (Admin)
- `GET /analytics/usage/average-duration` - Average loan duration (Admin)
- `POST /analytics/repair-log` - Log damage report
- `PUT /analytics/repair-log/:id` - Complete repair (Admin/Staff)

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Role-Based Access Control
- **Student**: Can view equipment, create requests
- **Staff**: Can manage requests, view analytics
- **Admin**: Full access to all endpoints

## Database Configuration

The application uses MySQL with a connection pool configured in `database.service.ts`. Connection settings are loaded from environment variables.

## Security Features

1. **JWT Authentication**: 24-hour token expiration
2. **Password Hashing**: bcrypt with salt rounds
3. **Role-Based Guards**: Protect endpoints by user role
4. **CORS**: Configured for frontend integration
5. **Input Validation**: Using class-validator decorators
6. **SQL Injection Protection**: Parameterized queries

## Error Handling

The application uses NestJS built-in exception filters:
- `BadRequestException` - 400
- `UnauthorizedException` - 401
- `ForbiddenException` - 403
- `NotFoundException` - 404
- `InternalServerErrorException` - 500

## Development Tips

### Adding New Modules
```bash
nest g module module-name
nest g controller module-name
nest g service module-name
```

### Adding DTOs
Create DTOs in the `dto` folder with validation decorators:
```typescript
import { IsString, IsInt } from 'class-validator';

export class MyDto {
  @IsString()
  name: string;

  @IsInt()
  age: number;
}
```

### Database Queries
Use the `DatabaseService` for all database operations:
```typescript
// Query (SELECT)
const results = await this.databaseService.query('SELECT * FROM table', [params]);

// Execute (INSERT/UPDATE/DELETE)
const result = await this.databaseService.execute('INSERT INTO ...', [params]);
```

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Troubleshooting

### Common Issues

1. **Port already in use**: Change port in `main.ts`
2. **Database connection fails**: Verify `.env` credentials
3. **JWT errors**: Check SECRET_KEY in `.env`
4. **CORS errors**: Update allowed origins in `main.ts`

## Migration Notes from FastAPI

Key differences from the Python FastAPI version:
- Async/await pattern throughout
- Dependency injection via NestJS modules
- Class-based DTOs with decorators
- Guards for authentication instead of dependencies
- Connection pooling with mysql2

All API endpoints maintain the same request/response format as the original FastAPI implementation.

## License

MIT