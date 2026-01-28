# SiliSuite - AI-Guided SaaS Platform

SiliSuite is a comprehensive SaaS platform that guides users from consultation to delivered software within a single portal. The platform features role-based access control, dynamic multi-step consultation flows with AI guidance, file uploads, project management, and a complete state machine for project lifecycle management.

## Features

- **Role-Based Access Control**: User, Admin, and Manager roles with appropriate permissions
- **AI-Guided Consultations**: Multi-step consultation process with OpenAI integration for real-time guidance
- **Project Management**: Complete project lifecycle from submission to maintenance
- **File Uploads**: Secure file and asset management for projects
- **Notifications**: Real-time notifications for project updates and status changes
- **Admin Dashboard**: Comprehensive admin interface for project review and management
- **State Machine**: Projects flow through: Submitted → Under Review → Building → Live → Maintenance

## Tech Stack

### Backend
- **Node.js** with **Express** and **TypeScript**
- **PostgreSQL** database with **Prisma ORM**
- **JWT** authentication
- **OpenAI API** for AI guidance
- **Multer** for file uploads

### Frontend
- **React** with **TypeScript**
- **Vite** for build tooling
- **React Router** for routing
- **React Query** for data fetching
- **Zustand** for state management
- **Tailwind CSS** for styling
- **React Hook Form** for form management

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── routes/          # API route handlers
│   │   ├── middleware/      # Auth middleware
│   │   ├── services/        # Business logic (AI service)
│   │   └── server.ts        # Express server
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── store/           # State management
│   │   ├── api/             # API client
│   │   └── App.tsx
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- OpenAI API key (for AI guidance feature)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: Your PostgreSQL connection string
- `JWT_SECRET`: A secure random string for JWT signing
- `OPENAI_API_KEY`: Your OpenAI API key
- `PORT`: Backend server port (default: 3001)

4. Set up the database:
```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

5. Start the development server:
```bash
npm run dev
```

The backend API will be available at `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## Database Schema

The application uses the following main models:

- **User**: Authentication and user management
- **Project**: Project records with status tracking
- **Consultation**: Multi-step consultation data storage
- **ProjectFile**: File uploads associated with projects
- **ProjectUpdate**: Project updates and status changes
- **Notification**: User notifications

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - List projects (filtered by role)
- `GET /api/projects/:id` - Get project details
- `POST /api/projects` - Create new project
- `PATCH /api/projects/:id` - Update project
- `PATCH /api/projects/:id/status` - Update project status (admin/manager)

### Consultations
- `GET /api/consultations/project/:projectId` - Get consultations for project
- `POST /api/consultations` - Submit consultation step
- `POST /api/consultations/guidance` - Get AI guidance
- `PATCH /api/consultations/:id/complete` - Mark consultation complete

### Files
- `POST /api/files/project/:projectId` - Upload file
- `GET /api/files/project/:projectId` - List project files
- `DELETE /api/files/:id` - Delete file

### Notifications
- `GET /api/notifications` - Get user notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PATCH /api/notifications/:id/read` - Mark as read
- `PATCH /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Admin
- `GET /api/admin/users` - List all users (admin only)
- `GET /api/admin/stats` - Get dashboard statistics
- `POST /api/admin/projects/:id/updates` - Create project update

## User Roles

- **USER**: Can create projects, submit consultations, upload files, view own projects
- **ADMIN**: Full access including user management, project review, status updates
- **MANAGER**: Can review projects, update statuses, create updates (similar to admin but no user management)

## Project Status Flow

1. **SUBMITTED**: Initial state when project is created
2. **UNDER_REVIEW**: Project is being reviewed by admin/manager
3. **BUILDING**: Project is in development
4. **LIVE**: Project is live and operational
5. **MAINTENANCE**: Project is in maintenance mode

## Development

### Running in Development Mode

Backend:
```bash
cd backend
npm run dev
```

Frontend:
```bash
cd frontend
npm run dev
```

### Building for Production

Backend:
```bash
cd backend
npm run build
npm start
```

Frontend:
```bash
cd frontend
npm run build
```

The built frontend files will be in `frontend/dist/` and can be served by any static file server or integrated with the backend.

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/silisuite
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
OPENAI_API_KEY=your-openai-api-key
PORT=3001
NODE_ENV=development
MAX_FILE_SIZE=10485760
UPLOAD_DIR=./uploads
```

## Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Role-based access control on all protected routes
- File upload validation and size limits
- SQL injection protection via Prisma ORM
- CORS configuration for frontend-backend communication

## Future Enhancements

- Email notifications
- Real-time updates via WebSockets
- Advanced file storage (S3 integration)
- Project templates
- Export consultation data
- Advanced analytics dashboard
- Multi-language support
- Payment integration

## License

This project is proprietary software.

## Support

For issues or questions, please contact the development team.
