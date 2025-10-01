#!/bin/bash

# MicroFinance Uganda Platform - Setup Script
# This script sets up the development environment

set -e

echo "🇺🇬 MicroFinance Uganda Platform - Setup Script"
echo "================================================"
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20 LTS or higher."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js version must be 20 or higher. Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js $(node -v)"

# Check Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker."
    exit 1
fi
echo "✅ Docker $(docker --version)"

# Check Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose."
    exit 1
fi
echo "✅ Docker Compose $(docker-compose --version)"

echo ""
echo "📦 Installing dependencies..."
npm install

echo ""
echo "🐳 Starting Docker services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

echo ""
echo "🔧 Setting up backend..."
cd backend

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update .env with your configuration"
fi

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Generate Prisma client
echo "🔨 Generating Prisma client..."
npm run prisma:generate

# Run database migrations
echo "🗄️  Running database migrations..."
npm run prisma:migrate

# Seed database
echo "🌱 Seeding database with Ugandan demo data..."
npm run seed

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🚀 To start development:"
echo "   1. Backend:  cd backend && npm run start:dev"
echo "   2. Frontend: cd frontend && npm run dev"
echo "   3. Mobile:   cd mobile && npm start"
echo ""
echo "📍 Services:"
echo "   - API:          http://localhost:3000/api/v1"
echo "   - API Docs:     http://localhost:3000/api/docs"
echo "   - Frontend:     http://localhost:5173"
echo "   - PostgreSQL:   localhost:5432"
echo "   - Redis:        localhost:6379"
echo "   - MailHog:      http://localhost:8025"
echo "   - MinIO:        http://localhost:9001"
echo "   - Adminer:      http://localhost:8080"
echo ""
echo "🇺🇬 Configured for Uganda:"
echo "   - Currency: UGX (Ugandan Shilling)"
echo "   - Timezone: Africa/Kampala (EAT, UTC+3)"
echo "   - Mobile Money: MTN Uganda, Airtel Uganda"
echo "   - SMS: Africa's Talking ready"
echo ""
echo "📚 Documentation: ./docs/"
echo "🆘 Quick Start: ./QUICKSTART.md"
echo ""