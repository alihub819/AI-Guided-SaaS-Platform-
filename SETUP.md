# Quick Setup Guide

## Prerequisites

Before starting, ensure you have:
- Node.js 18+ installed
- PostgreSQL database running
- OpenAI API key (for AI guidance feature)

## Step-by-Step Setup

### 1. Database Setup

Create a PostgreSQL database:
```sql
CREATE DATABASE silisuite;
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env file with your configuration:
# - DATABASE_URL: Your PostgreSQL connection string
# - JWT_SECRET: A secure random string
# - OPENAI_API_KEY: Your OpenAI API key

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Seed database with admin and manager users
npm run seed

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:3001`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start the frontend development server
npm run dev
```

The frontend will run on `http://localhost:3000`

### 4. Create Admin/Manager Users

Run the seed script to create default admin and manager users:
```bash
npm run seed
```

This will create:
- Admin user: `admin@silisuite.com` / `admin123`
- Manager user: `manager@silisuite.com` / `manager123`

**⚠️ IMPORTANT: Change these passwords immediately after first login!**

Alternatively, you can:
1. Register through the frontend (will be created as USER role)
2. Manually update the database:
```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

## Testing the Application

1. Open `http://localhost:3000` in your browser
2. Register a new account
3. Create a new project
4. Start the consultation process
5. Test the AI guidance feature

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check your DATABASE_URL in `.env`
- Verify database credentials

### Port Already in Use
- Backend: Change PORT in `.env` file
- Frontend: Change port in `vite.config.ts`

### OpenAI API Errors
- Verify your API key is correct
- Check API quota/limits
- The app will still work without OpenAI, but AI guidance won't function

### File Upload Issues
- Ensure `uploads/` directory exists in backend folder
- Check file size limits in `.env`

## Production Deployment

### Backend
1. Set `NODE_ENV=production` in `.env`
2. Run `npm run build`
3. Use a process manager like PM2: `pm2 start dist/server.js`

### Frontend
1. Run `npm run build`
2. Serve the `dist/` folder with a web server (nginx, Apache, etc.)
3. Configure reverse proxy for `/api` routes to backend

### Database
- Use a managed PostgreSQL service (AWS RDS, Heroku Postgres, etc.)
- Run migrations: `npm run prisma:migrate deploy`

## Environment Variables Reference

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/silisuite
JWT_SECRET=your-super-secret-key-min-32-characters
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=sk-...
PORT=3001
NODE_ENV=development
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

## Next Steps

- Customize consultation steps in `frontend/src/pages/Consultation.tsx`
- Add more project statuses if needed
- Integrate email notifications
- Set up file storage (S3, etc.) for production
- Add more admin features
