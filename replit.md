# GitHub PR Analytics Dashboard

## Overview

GitHub PR Analytics Dashboard is a data visualization tool designed for development managers to track and analyze pull request metrics across their GitHub repositories. The application provides comprehensive insights into team performance, PR completion times, review cycles, and contributor activity through an interactive dashboard interface.

The tool integrates directly with the GitHub API to fetch real-time PR data, processes it to generate meaningful analytics, and presents the information through charts, tables, and metric cards in a clean, modern interface inspired by developer tools like Linear and Vercel Analytics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite for fast development and optimized production builds
- **Routing:** Wouter for lightweight client-side routing
- **State Management:** TanStack Query (React Query) for server state management and caching
- **UI Framework:** Shadcn/ui components built on Radix UI primitives
- **Styling:** Tailwind CSS with custom design tokens following a neutral color scheme

**Design System:**
- Custom CSS variables for theming (light/dark mode support)
- Component library based on shadcn/ui "new-york" style variant
- Typography: Inter for UI elements, JetBrains Mono for code references
- Consistent spacing system using Tailwind's scale (2, 4, 6, 8, 12)
- Elevation system for hover/active states using opacity overlays

**Key Components:**
- **AppSidebar:** Fixed navigation with repository selector and theme toggle
- **MetricCard:** Displays key statistics with trend indicators
- **PRChart:** Recharts-based visualizations (line and bar charts)
- **PRTable:** Sortable table for team member statistics
- **PRListItem:** Expandable PR details with commit history
- **DateRangeFilter:** Time range selector for filtering analytics

**Rationale:** React with TypeScript provides type safety and component reusability. TanStack Query handles API caching and loading states elegantly, reducing boilerplate. Vite offers superior development experience with instant HMR. Shadcn/ui provides accessible, customizable components without the overhead of a full component library.

### Backend Architecture

**Technology Stack:**
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js for HTTP server and API routes
- **GitHub Integration:** Octokit REST client for GitHub API v3
- **Data Layer:** Drizzle ORM with PostgreSQL schema (extensible for future persistence needs)

**API Structure:**
- `GET /api/repositories` - Fetches user's accessible GitHub repositories
- `GET /api/stats/:owner/:repo` - Retrieves aggregated repository statistics
- `GET /api/pulls/:owner/:repo` - Fetches pull request data with filtering options

**Data Processing:**
- GitHub data is fetched in real-time via Octokit
- Statistics are computed server-side (completion times, review metrics, contributor counts)
- Query parameters support time-based filtering (days back) and PR state filtering

**Authentication:**
- GitHub Personal Access Token stored in environment variables
- Token used for authenticated API requests to increase rate limits

**Rationale:** Express provides a minimal, flexible foundation for the API layer. Octokit abstracts GitHub API complexity and handles pagination, rate limiting, and authentication. Server-side processing reduces client load and enables consistent metric calculations. Drizzle ORM provides type-safe database operations when persistence is needed.

### Data Storage

**Current Implementation:**
- In-memory storage using Map-based implementations (MemStorage class)
- User schema defined with Drizzle for future PostgreSQL integration
- Database migrations configured but optional for basic operation

**Schema Design:**
- Users table with UUID primary keys, username, and password fields
- Extensible schema ready for storing cached GitHub data or user preferences

**Rationale:** In-memory storage keeps the application simple for initial deployment while Drizzle schema prepares for production-grade persistence. This allows the app to function without database setup but scales when needed. The schema can be extended to cache GitHub API responses and reduce API calls.

### Build & Deployment

**Development:**
- `npm run dev` - Runs tsx watch mode for backend + Vite dev server
- Hot module replacement for instant frontend updates
- TypeScript checking with `npm run check`

**Production:**
- Frontend: Vite builds optimized static assets to `dist/public`
- Backend: esbuild bundles server code to `dist/index.js` as ESM
- Single production server serves both API and static files

**Configuration:**
- Path aliases: `@/` for client, `@shared/` for shared types
- Environment variables: `DATABASE_URL`, `GITHUB_TOKEN`
- TypeScript strict mode enabled across all modules

## External Dependencies

### GitHub API Integration

**Service:** GitHub REST API v3  
**Purpose:** Fetches repository data, pull requests, commits, and user information  
**Authentication:** Personal Access Token (PAT) required  
**Rate Limits:** 5,000 requests/hour for authenticated requests  
**Key Endpoints Used:**
- `/user/repos` - List user repositories
- `/repos/{owner}/{repo}/pulls` - List pull requests
- `/repos/{owner}/{repo}/pulls/{number}/reviews` - PR review data
- `/repos/{owner}/{repo}/pulls/{number}/commits` - PR commits

**Configuration:** Set `GITHUB_TOKEN` environment variable with a PAT having `repo` scope.

### Database (Optional)

**Service:** PostgreSQL (via Neon serverless driver)  
**Purpose:** Persistent storage for user data and cached analytics  
**Connection:** `@neondatabase/serverless` package for edge-compatible queries  
**ORM:** Drizzle ORM for type-safe database operations  

**Configuration:** Set `DATABASE_URL` environment variable. The application functions without a database but loses user session persistence.

### UI Components

**Library:** Radix UI primitives  
**Purpose:** Accessible, unstyled component primitives (dialogs, popovers, dropdowns, etc.)  
**Customization:** Wrapped with Tailwind CSS via shadcn/ui patterns  

**Key Dependencies:**
- `@radix-ui/react-*` packages for various UI primitives
- `class-variance-authority` for component variant management
- `tailwind-merge` for class name conflict resolution

### Data Visualization

**Library:** Recharts  
**Purpose:** Renders line and bar charts for PR analytics  
**Components Used:** LineChart, BarChart, CartesianGrid, Tooltip, ResponsiveContainer  

**Alternatives Considered:** Chart.js (more configuration required), Victory (larger bundle size). Recharts chosen for React-first API and composable chart components.

### Utility Libraries

- **date-fns:** Date formatting and manipulation for time-based analytics
- **lucide-react:** Icon set for UI elements
- **wouter:** Lightweight routing (alternative to react-router for smaller bundle)
- **nanoid:** Unique ID generation for client-side operations