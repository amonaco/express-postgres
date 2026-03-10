# Express + PostgreSQL TypeScript Backend

Express.js backend boilerplate for integrating TypeScript, PostgreSQL and a Redis middleware for authentication.

## Features

- ✅ Express.js with TypeScript
- ✅ PostgreSQL database integration
- ✅ RESTful API endpoints
- ✅ Error handling middleware
- ✅ Async/await support with error catching
- ✅ Environment configuration
- ✅ Graceful shutdown handling

## Prerequisites

- Node.js 16+
- npm or yarn
- PostgreSQL 12+
- Redis

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and update with your PostgreSQL credentials:

```bash
cp .env.example .env
```

Edit `.env`:
```
DB_USER=postgres
DB_PASSWORD=foo
DB_HOST=localhost
DB_PORT=5432
DB_NAME=users
PORT=3000
NODE_ENV=development
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_AUTH_HEADER=x-auth-key
REDIS_PASSWORD=
```

### 3. Create database tables

Connect to PostgreSQL and run:

```sql
CREATE TABLE "user" (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE user_metadata (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- Optional: Create indexes for better performance
CREATE INDEX idx_user_email ON "user"(email);
CREATE INDEX idx_user_metadata_user_id ON user_metadata(user_id);
```

### 4. Insert sample data

```sql
INSERT INTO "user" (email, username) VALUES
  ('john@example.com', 'john_doe'),
  ('jane@example.com', 'jane_smith');

INSERT INTO user_metadata (user_id, first_name, last_name, phone, address) VALUES
  (1, 'John', 'Doe', '555-0101', '123 Main St'),
  (2, 'Jane', 'Smith', '555-0102', '456 Oak Ave');
```

## Running the Application

### Development mode (with hot reload)

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Start production server

```bash
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/users/:id/with-metadata` - Get user with metadata
- `GET /api/users-with-metadata` - Get all users with metadata

### Redis-auth configuration
Middleware reads the header name from `REDIS_AUTH_HEADER` (defaults to
`x-auth-key`). Add this to your `.env` if you need a custom header name.

#### Applying globally
To enforce Redis auth on every request simply mount the middleware before
other routes:

```ts
import { redisAuth } from './middleware/redisAuth';
app.use(redisAuth);
``` 

It will still look for a key value in the chosen header and validate it against
Redis (exists + TTL).

```ts
// example explicit route; global middleware makes this unnecessary
app.get('/api/secure-data', (req, res) => {
  res.json({ message: 'protected' });
});
```

## Response Format

All endpoints return JSON in this format:

```json
{
  "success": true,
  "data": {},
  "count": 0
}
```

Error responses:
```json
{
  "success": false,
  "error": {
    "statusCode": 404,
    "message": "User not found"
  }
}
```

## Project Structure

```
src/
├── index.ts                 # Express server setup
├── database.ts             # PostgreSQL connection pool
├── types/
│   └── user.ts            # TypeScript interfaces
├── routes/
│   └── userRoutes.ts      # API endpoints
└── middleware/
    └── errorHandler.ts    # Error handling middleware
```

## Development

### Lint code

```bash
npm run lint
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DB_USER | PostgreSQL user | postgres |
| DB_PASSWORD | PostgreSQL password | - |
| DB_HOST | PostgreSQL host | localhost |
| DB_PORT | PostgreSQL port | 5432 |
| DB_NAME | Database name | - |
| PORT | Express server port | 3000 |
| NODE_ENV | Environment | development |

## License

MIT
