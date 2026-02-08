# Sync - Social Network Platform

A modern, Reddit-style social networking platform built with React, TypeScript, and Vite.

## Features

- **Authentication**: JWT-based auth with signup, login, logout, and password reset
- **User Management**: Profile management, preferences, follow/unfollow, block/unblock
- **Posts**: Create, edit, delete posts with media support, like/dislike, save, share
- **Comments**: Threaded comment system with like/dislike support
- **Communities**: Create and manage communities with moderation features
- **Dark Mode**: Full dark mode support with auto-detection
- **Responsive Design**: Mobile-first, Reddit-inspired UI
- **Real-time Updates**: Live feed updates and notifications

## Tech Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand (for complex state) + React Context
- **Form Handling**: React Hook Form with Zod validation
- **HTTP Client**: Axios with interceptors
- **Icons**: Heroicons
- **Error Handling**: Error boundaries and comprehensive error handling

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── auth/         # Authentication components
│   ├── comment/      # Comment components
│   ├── community/    # Community components
│   ├── layout/       # Layout components
│   ├── post/         # Post components
│   ├── shared/       # Shared/common components
│   └── user/         # User components
├── contexts/         # React contexts (Auth, Theme)
├── features/         # Feature-based modules
├── hooks/            # Custom React hooks
├── layouts/          # Page layouts
├── pages/            # Page components
│   ├── auth/         # Auth pages (Login, Signup)
│   ├── community/    # Community pages
│   ├── home/         # Home/feed pages
│   ├── post/         # Post pages
│   └── user/         # User profile pages
├── services/         # API services
│   ├── api.ts        # Axios instance and interceptors
│   ├── authService.ts
│   ├── commentService.ts
│   ├── communityService.ts
│   ├── postService.ts
│   └── userService.ts
├── types/            # TypeScript type definitions
│   ├── auth.ts
│   ├── comment.ts
│   ├── common.ts
│   ├── community.ts
│   ├── post.ts
│   └── user.ts
├── utils/            # Utility functions
├── App.tsx           # Main app component
└── main.tsx          # Entry point
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:8080` (or update `.env`)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd sync-web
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
```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_APP_NAME=Sync
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

4. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🔧 CORS Setup (Important!)

The frontend uses **Vite proxy** to avoid CORS issues in development:

### Development Setup
- Requests go to `/api/v1/...` (relative path)
- Vite proxy forwards them to `http://localhost:8080/api/v1/...`
- **No CORS configuration needed in development!**

### Backend Requirements
Your backend must be running on `http://localhost:8080` with these CORS headers for production:

```
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

**See [CORS_SETUP.md](./CORS_SETUP.md) for detailed backend configuration.**

### Troubleshooting
- ❌ **Seeing OPTIONS requests?** → Backend needs to handle OPTIONS method
- ❌ **401 errors?** → Check Authorization header is allowed in CORS
- ❌ **Connection refused?** → Ensure backend is running on port 8080

## API Integration

The app integrates with the Sync Backend API. Key endpoints:

### Authentication
- `POST /auth/signup` - Create account
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `POST /auth/refresh-token` - Refresh access token
- `POST /auth/google` - Google OAuth

### Users
- `GET /user/me` - Get current user
- `PUT /user/me` - Update profile
- `GET /user/search` - Search users
- `POST /user/follow/:userId` - Follow user

### Posts
- `POST /post/create` - Create post
- `GET /post/get/:postId` - Get post
- `POST /post/like/:postId` - Like post
- `GET /post/feed` - Get feed
- `GET /post/trending` - Get trending posts

### Comments
- `POST /comment/post/create` - Create comment
- `POST /comment/post/reply/create` - Reply to comment
- `GET /comment/post/:postId` - Get post comments

### Communities
- `POST /community/create` - Create community
- `GET /community/:communityId` - Get community
- `POST /community/user/join/:communityId` - Join community
- `GET /community/search` - Search communities

## Features Breakdown

### Authentication & Authorization
- JWT-based authentication with automatic token refresh
- Protected routes with auth guards
- Persistent sessions with localStorage
- Google OAuth integration ready

### Error Handling
- React Error Boundaries for graceful error recovery
- Toast notifications for user feedback
- Axios interceptors for API error handling
- Form validation with Zod schemas
- Comprehensive error messages

### User Experience
- Loading states for async operations
- Optimistic UI updates
- Infinite scroll pagination
- Responsive design for all screen sizes
- Dark mode with system preference detection

### Security
- XSS protection
- CSRF protection via JWT
- Input validation and sanitization
- Secure password requirements
- HTTP-only cookie support ready

## Code Quality

- **TypeScript**: Fully typed codebase
- **ESLint**: Code linting configured
- **Modular Architecture**: Feature-based organization
- **Reusable Components**: DRY principles
- **Error Boundaries**: Fault isolation
- **File Size Limit**: No file exceeds 700 lines

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@sync.com or open an issue in the repository.
