# Frontend Setup & Development Guide

## Overview

The MicroFinance Uganda Platform frontend is built with React 19, TypeScript 5, and Vite 7, providing a modern, fast, and type-safe development experience.

## Technology Stack

### Core
- **React 19.1.1** - UI library with latest features
- **TypeScript 5.8.3** - Type safety and better DX
- **Vite 7.1.7** - Lightning-fast build tool and dev server

### Styling
- **Tailwind CSS 3** - Utility-first CSS framework
- **PostCSS** - CSS processing
- **Autoprefixer** - Browser compatibility
- **@tailwindcss/forms** - Form styling

### State Management
- **@tanstack/react-query** - Server state management
- **Zustand** - Client state management (with persist middleware)

### Routing & Navigation
- **React Router DOM 6** - Client-side routing

### Forms & Validation
- **React Hook Form** - Performant form handling
- **@hookform/resolvers** - Form validation resolvers
- **Zod** - Schema validation

### HTTP & API
- **Axios** - HTTP client with interceptors
- **API Client** - Custom wrapper with auth handling

### UI & Icons
- **Lucide React** - Beautiful icon library
- **date-fns** - Date manipulation
- **clsx** - Conditional classnames
- **tailwind-merge** - Merge Tailwind classes

## Project Structure

```
frontend/
├── public/                      # Static assets
├── src/
│   ├── api/                    # API layer
│   │   ├── client.ts          # Axios instance with interceptors
│   │   └── auth.ts            # Authentication API calls
│   │
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI components
│   │   │   ├── button.tsx    # Button component
│   │   │   ├── input.tsx     # Input component
│   │   │   └── card.tsx      # Card components
│   │   ├── layout/           # Layout components
│   │   │   └── DashboardLayout.tsx  # Main dashboard layout
│   │   ├── auth/             # Auth-specific components
│   │   ├── dashboard/        # Dashboard components
│   │   ├── members/          # Member components
│   │   ├── accounts/         # Account components
│   │   ├── groups/           # Group components
│   │   ├── transactions/     # Transaction components
│   │   ├── loans/            # Loan components
│   │   └── reports/          # Report components
│   │
│   ├── hooks/                # Custom React hooks
│   │   └── useAuth.ts        # Authentication hook
│   │
│   ├── lib/                  # Utility libraries
│   │   └── utils.ts          # Helper functions
│   │
│   ├── pages/                # Page components
│   │   ├── auth/
│   │   │   └── LoginPage.tsx # Login page
│   │   ├── dashboard/
│   │   │   └── DashboardPage.tsx  # Dashboard page
│   │   ├── members/          # Member pages
│   │   ├── accounts/         # Account pages
│   │   ├── groups/           # Group pages
│   │   ├── transactions/     # Transaction pages
│   │   ├── loans/            # Loan pages
│   │   ├── reports/          # Report pages
│   │   └── settings/         # Settings pages
│   │
│   ├── stores/               # Zustand stores
│   │   └── authStore.ts      # Authentication store
│   │
│   ├── types/                # TypeScript definitions
│   │   └── index.ts          # Shared types
│   │
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
│
├── .env                       # Environment variables
├── .env.example              # Environment template
├── eslint.config.js          # ESLint configuration
├── index.html                # HTML template
├── package.json              # Dependencies
├── postcss.config.js         # PostCSS configuration
├── tailwind.config.js        # Tailwind configuration
├── tsconfig.json             # TypeScript configuration
├── tsconfig.app.json         # App TypeScript config
├── tsconfig.node.json        # Node TypeScript config
└── vite.config.ts            # Vite configuration
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create `.env` file:

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_APP_NAME=MicroFinance Uganda
VITE_APP_VERSION=1.0.0
```

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Key Features Implemented

### ✅ Authentication System

**Files:**
- [`src/api/auth.ts`](../frontend/src/api/auth.ts) - Auth API calls
- [`src/stores/authStore.ts`](../frontend/src/stores/authStore.ts) - Auth state
- [`src/hooks/useAuth.ts`](../frontend/src/hooks/useAuth.ts) - Auth hook
- [`src/pages/auth/LoginPage.tsx`](../frontend/src/pages/auth/LoginPage.tsx) - Login UI

**Features:**
- JWT token management
- Automatic token refresh on 401
- Persistent auth state
- Protected routes
- Login/logout functionality

### ✅ API Client

**File:** [`src/api/client.ts`](../frontend/src/api/client.ts)

**Features:**
- Axios instance with base URL
- Request interceptor for auth tokens
- Response interceptor for token refresh
- Automatic retry on token refresh
- Error handling

### ✅ Dashboard Layout

**File:** [`src/components/layout/DashboardLayout.tsx`](../frontend/src/components/layout/DashboardLayout.tsx)

**Features:**
- Responsive sidebar navigation
- Mobile hamburger menu
- User profile display
- Branch information
- Active route highlighting
- Logout functionality

### ✅ Dashboard Page

**File:** [`src/pages/dashboard/DashboardPage.tsx`](../frontend/src/pages/dashboard/DashboardPage.tsx)

**Features:**
- KPI cards (Members, Deposits, Loans, Outstanding)
- Recent activity feed
- Quick actions
- Responsive grid layout

### ✅ UI Components

**Files:**
- [`src/components/ui/button.tsx`](../frontend/src/components/ui/button.tsx)
- [`src/components/ui/input.tsx`](../frontend/src/components/ui/input.tsx)
- [`src/components/ui/card.tsx`](../frontend/src/components/ui/card.tsx)

**Features:**
- Multiple button variants
- Form input with validation support
- Card components for content layout
- Consistent styling with Tailwind

### ✅ Routing

**File:** [`src/App.tsx`](../frontend/src/App.tsx)

**Routes:**
- `/login` - Login page (public)
- `/dashboard` - Dashboard (protected)
- `/members` - Members management (protected)
- `/accounts` - Accounts management (protected)
- `/groups` - Groups management (protected)
- `/transactions` - Transactions (protected)
- `/loans` - Loans management (protected)
- `/reports` - Reports (protected)
- `/settings` - Settings (protected)

### ✅ Type Safety

**File:** [`src/types/index.ts`](../frontend/src/types/index.ts)

**Types Defined:**
- User & Authentication types
- Member types with enums
- Account types
- Group types
- Transaction types
- Loan types
- Dashboard statistics
- API response types

## Development Workflow

### Running the App

```bash
# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Code Style

- Use functional components with hooks
- Implement proper TypeScript typing
- Follow React best practices
- Use custom hooks for reusable logic
- Keep components small and focused

### State Management

- **Server State:** Use React Query for API data
- **Client State:** Use Zustand for UI state
- **Form State:** Use React Hook Form
- **Auth State:** Zustand with localStorage persistence

### API Integration

```typescript
// Example: Using the auth hook
import { useAuth } from '../hooks/useAuth';

function MyComponent() {
  const { user, login, logout, isLoggingIn } = useAuth();
  
  const handleLogin = async () => {
    await login({ email, password });
  };
  
  return <div>{user?.firstName}</div>;
}
```

## Testing Credentials

```
Email: admin@microfinance-uganda.com
Password: Admin@123456
```

## Available Endpoints

### Backend API
- Base URL: `http://localhost:3000/api/v1`
- Swagger Docs: `http://localhost:3000/api/docs`

### Frontend
- Dev Server: `http://localhost:5173`
- Login: `http://localhost:5173/login`
- Dashboard: `http://localhost:5173/dashboard`

## Next Steps

### Immediate Tasks
1. ✅ Authentication system
2. ✅ Dashboard layout
3. ✅ Basic UI components
4. 🔄 Member management UI
5. 🔄 Account management UI
6. 🔄 Transaction processing UI
7. 🔄 Loan management UI
8. 🔄 Reports and analytics

### Future Enhancements
- Add more UI components (tables, modals, dropdowns)
- Implement data tables with sorting/filtering
- Add form builders for complex forms
- Create chart components for analytics
- Add export functionality (PDF, Excel)
- Implement real-time notifications
- Add dark mode support
- Optimize performance with code splitting

## Troubleshooting

### Port Already in Use
Vite will automatically use the next available port if 5173 is taken.

### API Connection Issues
- Verify backend is running on port 3000
- Check `VITE_API_URL` in `.env`
- Ensure CORS is configured on backend

### Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules .vite
npm install
```

### TypeScript Errors
- Check `tsconfig.json` configuration
- Ensure all types are properly imported
- Run `npm run build` to see all errors

## Performance Optimization

### Code Splitting
```typescript
// Lazy load pages
const MembersPage = lazy(() => import('./pages/members/MembersPage'));
```

### React Query Configuration
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});
```

## Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [React Query](https://tanstack.com/query/latest)
- [React Router](https://reactrouter.com)
- [Zustand](https://github.com/pmndrs/zustand)

## Support

For issues or questions:
- Check the [main README](../README.md)
- Review [API documentation](./API_SPECIFICATION.md)
- See [architecture docs](./ARCHITECTURE.md)

---

**Frontend Status:** ✅ Core features implemented and running
**Last Updated:** 2025-01-01