#!/bin/bash

echo "🌳 Setting up Tree API Project..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. You'll need to install it or use Docker."
    echo "   For Docker: docker run --name postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=tree_api -p 5432:5432 -d postgres:15"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p logs

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "🔧 Creating .env file..."
    cp env.example .env

    # Set localhost database URL
    if ! grep -q "DATABASE_URL" .env; then
        echo "   Adding localhost database URL..."
        echo "DATABASE_URL=postgresql://postgres:password@localhost:5432/tree_api" >> .env
    fi

    echo "   Please edit .env file with your database credentials if needed"
fi

# Database setup
echo "🗄️  Setting up database..."

# Check if PostgreSQL is running and accessible
if command -v psql &> /dev/null; then
    # Try to create database
    if psql -h localhost -U postgres -c "CREATE DATABASE tree_api;" 2>/dev/null; then
        echo "   ✅ Database 'tree_api' created successfully"
    else
        echo "   ⚠️  Could not create database. It might already exist or PostgreSQL is not running."
    fi

    # Run migrations
    echo "   🔄 Running database migrations..."
    npm run db:migrate

    # Seed database
    echo "   🌱 Seeding database with sample data..."
    npm run db:seed
else
    echo "   ⚠️  PostgreSQL not accessible. Please ensure it's running and accessible."
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "To start the application:"
echo "   Backend:  npm run dev"
echo "   Frontend: npm run client:dev"
echo ""
echo "Or use Docker:"
echo "   docker-compose up"
echo ""
echo "API will be available at: http://localhost:3001"
echo "Frontend will be available at: http://localhost:3000"
echo ""
echo "Happy coding! 🌳✨"
