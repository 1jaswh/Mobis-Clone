# MicroFinance Uganda - Frontend

React + TypeScript + Vite frontend application for the MicroFinance Uganda Platform.

## Tech Stack

- **React 19** - UI library
- **TypeScript 5** - Type safety
- **Vite 7** - Build tool and dev server
- **Tailwind CSS 3** - Utility-first CSS framework
- **shadcn/ui** - UI component patterns
- **React Router 6** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Axios** - HTTP client
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 20 LTS or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_APP_NAME=MicroFinance Uganda
VITE_APP_VERSION=1.0.0
```

## Project Structure

```
frontend/
├── src/
│   ├── api/              # API client and services
│   │   ├── client.ts     # Axios instance with interceptors
│   │   └── auth.ts       # Authentication API
│   ├── components/       # React components
│   │   ├── ui/          # Reusable UI components
│   │   ├── layout/      # Layout components
│   │   ├── auth/        # Authentication components
│   │   ├── dashboard/   # Dashboard components
│   │   ├── members/     # Member management components
│   │   ├── accounts/    # Account management components
│   │   ├── groups/      # Group management components
│   │   ├── transactions/# Transaction components
│   │   ├── loans/       # Loan management components
│   │   └── reports/     # Reporting components
│   ├── hooks/           # Custom React hooks
│   │   └── useAuth.ts   # Authentication hook
│   ├── lib/             # Utility libraries
│   │   └── utils.ts     # Helper functions
│   ├── pages/           # Page components
│   │   ├── auth/        # Authentication pages
│   │   ├── dashboard/   # Dashboard pages
│   │   ├── members/     # Member pages
│   │   ├── accounts/    # Account pages
│   │   ├── groups/      # Group pages
│   │   ├── transactions/# Transaction pages
│   │   ├── loans/       # Loan pages
│   │   ├── reports/     # Report pages
│   │   └── settings/    # Settings pages
│   ├── stores/          # Zustand stores
│   │   └── authStore.ts # Authentication store
│   ├── types/           # TypeScript type definitions
│   │   └── index.ts     # Shared types
│   ├── App.tsx          # Main app component with routing
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── public/              # Static assets
├── .env                 # Environment variables
├── .env.example         # Environment variables template
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── tailwind.config.js   # Tailwind CSS configuration
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Features

### Authentication
- ✅ Login with email/password
- ✅ JWT token management
- ✅ Automatic token refresh
- ✅ Protected routes
- ✅ Role-based access control

### Dashboard
- ✅ Key performance indicators
- ✅ Recent activity feed
- ✅ Quick actions
- ✅ Statistics overview

### Layout
- ✅ Responsive sidebar navigation
- ✅ Mobile-friendly design
- ✅ User profile display
- ✅ Branch information

## Default Credentials

For testing purposes:

```
Email: admin@microfinance-uganda.com
Password: Admin@123456
```

## API Integration

The frontend connects to the backend API at `http://localhost:3000/api/v1` by default.

### API Client Features
- Automatic JWT token injection
- Token refresh on 401 errors
- Request/response interceptors
- Error handling
- TypeScript types for all endpoints

## Styling

The application uses Tailwind CSS with a custom design system based on shadcn/ui patterns.

### Color Scheme
- Primary: Blue (#3B82F6)
- Secondary: Gray
- Success: Green
- Danger: Red
- Warning: Yellow

### Responsive Breakpoints
- sm: 640px
- md: 768px
- lg: 1024px
- xl: 1280px
- 2xl: 1536px

## Development Guidelines

### Component Structure
- Use functional components with hooks
- Implement proper TypeScript typing
- Follow React best practices
- Use custom hooks for reusable logic

### State Management
- Use React Query for server state
- Use Zustand for client state
- Avoid prop drilling with context when needed

### Form Handling
- Use React Hook Form for forms
- Validate with Zod schemas
- Provide clear error messages
- Handle loading and error states

### Code Style
- Follow ESLint rules
- Use Prettier for formatting
- Write meaningful component names
- Add comments for complex logic

## Building for Production

```bash
# Build the application
npm run build

# The build output will be in the dist/ directory
# Serve it with any static file server
```

## Troubleshooting

### Port Already in Use
If port 5173 is already in use, Vite will automatically try the next available port.

### API Connection Issues
- Ensure the backend is running on `http://localhost:3000`
- Check the `VITE_API_URL` environment variable
- Verify CORS is properly configured on the backend

### Build Errors
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

## Contributing

Please read [CONTRIBUTING.md](../CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.
