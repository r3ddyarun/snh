# Tree API

A production-ready REST API for managing hierarchical tree data structures with
PostgreSQL persistence and React UI.

## Features

- 🌳 Tree data structure management
- 🗄️ PostgreSQL persistence with migrations
- 🧪 Comprehensive testing with Jest
- 🎨 Modern React UI
- 🔒 Production-level security middleware
- 📝 Structured logging with Winston
- 🚀 Rate limiting and CORS protection
- 📊 API documentation

## Tech Stack

### Backend

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with pg driver
- **Testing**: Jest with ts-jest
- **Logging**: Winston
- **Validation**: express-validator

### Frontend

- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React hooks

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Clone and install dependencies**

   ```bash
   git clone <repository-url>
   cd tree-api
   npm install
   ```

2. **Set up environment variables**

   ```bash
   cp env.example .env
   # Edit .env with your database credentials

   # Or use the DATABASE_URL format:
   DATABASE_URL=postgresql://username:password@localhost:5432/tree_api
   ```

3. **Set up database**

   ```bash
   # Create database
   createdb tree_api

   # Run migrations
   npm run db:migrate

   # Seed with sample data (optional)
   npm run db:seed
   ```

4. **Start development server**

   ```bash
   # Backend
   npm run dev

   # Frontend (in another terminal)
   npm run client:dev
   ```

5. **Run tests**
   ```bash
   npm test
   ```

## API Endpoints

### GET /api/tree

Returns all trees in hierarchical structure.

**Response:**

```json
[
  {
    "id": 1,
    "label": "root",
    "children": [
      {
        "id": 3,
        "label": "bear",
        "children": [
          {
            "id": 4,
            "label": "cat",
            "children": []
          }
        ]
      }
    ]
  }
]
```

### POST /api/tree

Creates a new node and attaches it to a parent.

**Request Body:**

```json
{
  "label": "cat's child",
  "parentId": 4
}
```

**Response:**

```json
{
  "id": 5,
  "label": "cat's child",
  "parentId": 4,
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

## Project Structure

```
├── src/
│   ├── controllers/     # Request handlers
│   ├── middleware/      # Express middleware
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── database/        # Database setup and migrations
│   ├── utils/           # Utility functions
│   ├── types/           # TypeScript type definitions
│   └── index.ts         # Application entry point
├── client/              # React frontend
├── tests/               # Test files
├── logs/                # Application logs
└── dist/                # Compiled JavaScript
```

## Development

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:test` - Test database connection
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Run ESLint with auto-fix
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting
- `npm run client:dev` - Start React development server
- `npm run client:lint` - Run ESLint on client code
- `npm run client:lint:fix` - Run ESLint with auto-fix on client code
- `npm run client:format` - Format client code with Prettier
- `npm run client:format:check` - Check client code formatting

### Database Migrations

Database schema changes are managed through migrations in
`src/database/migrations/`. To create a new migration:

1. Add migration file to `src/database/migrations/`
2. Run `npm run db:migrate`

### Testing

Tests are written using Jest and located in the `tests/` directory. Run tests
with:

```bash
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Run tests with coverage report
```

### Code Quality

The project uses ESLint and Prettier for code quality and formatting:

```bash
npm run lint          # Run ESLint
npm run lint:fix      # Run ESLint with auto-fix
npm run format        # Format code with Prettier
npm run format:check  # Check code formatting
```

**ESLint Rules:**

- TypeScript-specific rules for type safety
- Import ordering and organization
- Promise handling best practices
- Node.js specific rules
- Code style consistency

**Prettier Configuration:**

- Single quotes
- 2-space indentation
- 100 character line length
- Trailing commas
- Consistent formatting across the project

## Production Deployment

### Environment Variables

Ensure all production environment variables are properly set:

- Database credentials
- Log levels
- Rate limiting settings
- CORS origins

### Security Features

- Helmet.js for security headers
- Rate limiting to prevent abuse
- CORS configuration
- Input validation with express-validator
- SQL injection protection through parameterized queries

### Monitoring

- Structured logging with Winston
- Request/response logging with Morgan
- Error tracking and monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details.
