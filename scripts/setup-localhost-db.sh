#!/bin/bash

echo "🗄️  Setting up localhost database for Tree API..."

# Check if PostgreSQL is running
if ! pg_isready -h localhost -p 5432 > /dev/null 2>&1; then
    echo "❌ PostgreSQL is not running on localhost:5432"
    echo "   Please start PostgreSQL first:"
    echo "   - macOS: brew services start postgresql"
    echo "   - Ubuntu: sudo systemctl start postgresql"
    echo "   - Windows: Start PostgreSQL service"
    exit 1
fi

echo "✅ PostgreSQL is running on localhost:5432"

# Create database if it doesn't exist
echo "🔧 Creating database 'tree_api'..."
createdb -h localhost -U postgres tree_api 2>/dev/null || {
    echo "   Database 'tree_api' already exists or could not be created"
}

# Create .env file with localhost configuration
if [ ! -f .env ]; then
    echo "📝 Creating .env file with localhost configuration..."
    cat > .env << EOF
# Server Configuration
NODE_ENV=development
PORT=3001
API_VERSION=v1

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=tree_api
DB_USER=postgres
DB_PASSWORD=password
DB_SSL=false

# Database URL (alternative to individual config above)
DATABASE_URL=postgresql://postgres:password@localhost:5432/tree_api

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log

# Security
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CORS_ORIGIN=http://localhost:3000

# JWT (if implementing authentication later)
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
EOF
    echo "   ✅ .env file created with localhost configuration"
else
    echo "   ⚠️  .env file already exists, updating DATABASE_URL..."
    # Update DATABASE_URL if it doesn't exist
    if ! grep -q "DATABASE_URL" .env; then
        echo "DATABASE_URL=postgresql://postgres:password@localhost:5432/tree_api" >> .env
        echo "   ✅ DATABASE_URL added to .env"
    else
        echo "   ℹ️  DATABASE_URL already exists in .env"
    fi
fi

# Test database connection
echo "🧪 Testing database connection..."
npm run db:test

echo ""
echo "🎉 Localhost database setup completed!"
echo ""
echo "Next steps:"
echo "1. Run migrations: npm run db:migrate"
echo "2. Seed database: npm run db:seed"
echo "3. Start backend: npm run dev"
echo "4. Start frontend: npm run client:dev"
echo ""
echo "Database will be available at: postgresql://postgres:password@localhost:5432/tree_api"
