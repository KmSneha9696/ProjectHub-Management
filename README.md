# ProjectHub Management

A comprehensive full-stack project management system built with Node.js, Express, MongoDB, and Next.js. This application provides role-based access control for managing projects, tasks, and team members with a modern, responsive UI.

## ✨ Features

- **Role-Based Access Control**: Admin, Manager, and User roles with different permissions
- **Project Management**: Create, update, delete, and track projects
- **Task Management**: Assign tasks to team members with status tracking
- **Team Management**: Manage team members and their roles
- **Authentication**: JWT-based authentication with password reset functionality
- **Dashboard**: Overview of projects, tasks, and team statistics
- **Responsive Design**: Modern UI built with Next.js and Tailwind CSS
- **Email Integration**: Password reset emails and notifications
- **MongoDB Atlas**: Cloud database integration

## 🚀 Quick Start

### Option 1: Use the Startup Script (Recommended)

```bash
# Run this command in the project root directory
start-project.bat
```

### Option 2: Manual Setup

#### Backend Setup

```bash
cd backend
npm install
npm run dev
```

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## 📋 Features

- **User Management**: Admin, Manager, and User roles
- **Project Management**: Create, update, delete projects
- **Task Management**: Assign tasks to team members
- **Team Management**: Add/remove team members
- **Dashboard**: Overview of projects and tasks
- **Authentication**: JWT-based authentication
- **Role-based Access Control**: Different permissions for different roles

## 🔧 Configuration

### Backend (.env file)

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=8000
NODE_ENV=development
```

### Frontend (.env.local file)

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 🌐 API Endpoints

### Authentication

- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `POST /api/auth/forgot-password` - Forgot password
- `POST /api/auth/reset-password/:token` - Reset password

### Projects

- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get project by ID
- `POST /api/projects` - Create new project (Admin/Manager)
- `PUT /api/projects/:id` - Update project (Admin/Manager)
- `DELETE /api/projects/:id` - Delete project (Admin/Manager)

### Tasks

- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create new task (Admin/Manager)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Admin/Manager)

### Users/Team

- `GET /api/users` - Get all users (Admin/Manager)
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user (Admin)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin)

## 👥 User Roles

### Admin

- Full access to all features
- Can manage users, projects, and tasks
- Can create/delete other users

### Manager

- Can manage projects and tasks
- Can view and manage team members
- Cannot create/delete admin users

### User

- Can view assigned projects and tasks
- Can update own tasks
- Limited access to system features

## 🧪 Testing

Run the API test script:

```bash
node test-project.js
```

## 📱 Frontend Pages

- `/auth/login-modern` - Login page
- `/dashboard` - Main dashboard
- `/dashboard/projects` - Project management
- `/dashboard/tasks` - Task management
- `/dashboard/team` - Team management (Admin/Manager only)

## 🔒 Demo Login Credentials

After setting up your database and running the seed script, you can use these demo accounts to explore the application:

### Admin Account (Full Access)
- **Email:** `admin@projecthub.com`
- **Password:** `Admin@123`
- **Permissions:** Can manage users, projects, tasks, and team members

### Manager Account (Project & Task Management)
- **Email:** `manager@projecthub.com`
- **Password:** `Manager@123`
- **Permissions:** Can manage projects and tasks, view team members

### User Account (Limited Access)
- **Email:** `user@projecthub.com`
- **Password:** `User@123`
- **Permissions:** Can view assigned projects and tasks, update own tasks

### How to Set Up Demo Users:
```bash
cd backend
node scripts/seedUsers.js
```

## 🛠️ Troubleshooting

### Common Issues

1. **Port 8000 already in use**
   - The startup script automatically kills existing processes
   - Or manually run: `netstat -ano | findstr :8000` and kill the process

2. **MongoDB connection issues**
   - Check your MongoDB URI in the .env file
   - Ensure MongoDB is running

3. **Frontend can't connect to backend**
   - Ensure backend is running on port 8000
   - Check CORS settings in server.js

4. **Authentication issues**
   - Clear localStorage in browser
   - Check JWT_SECRET in .env file

### Logs

- Backend logs are displayed in the console
- Check browser console for frontend errors

## 📁 Project Structure

```
ProjectHubManagement/
├── backend/
│   ├── config/          # Database and email configuration
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Authentication middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── scripts/         # Utility scripts
│   └── server.js        # Main server file
├── frontend/
│   ├── app/             # Next.js app directory
│   ├── components/      # React components
│   ├── lib/             # API utilities
│   └── hooks/           # Custom React hooks
└── start-project.bat    # Startup script
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
