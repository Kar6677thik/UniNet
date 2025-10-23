# UniNet Project Documentation

## Overview
UniNet is a university-focused social platform inspired by community servers. It provides authenticated access for students with institutional emails and delivers rich community spaces, club showcases, and discussion servers in a modern dark-themed interface.

## Tech Stack
- **Backend**: Java 17, Spring Boot, Spring Security (JWT), Spring Data JPA, H2 in-memory database, Lombok.
- **Frontend**: React 18 with Vite, TypeScript, React Router, Axios, Lucide icons.
- **Build & Tooling**: Maven for backend, npm for frontend, ESLint/TypeScript for linting and type safety.

## Repository Structure
```
Uninet/
├── backend/
│   ├── src/main/java/com/uninet/backend/
│   │   ├── BackendApplication.java
│   │   ├── config/            // Configuration helpers (e.g., DataSeeder)
│   │   ├── controller/        // REST controllers (Auth, Community, Server, Post)
│   │   ├── dto/               // Request/response records
│   │   ├── exception/         // Custom exceptions
│   │   ├── model/             // JPA entities (AppUser, Community, Server, Post, etc.)
│   │   ├── repository/        // Spring Data repositories
│   │   ├── security/          // JWT filters, security config
│   │   └── service/           // Business logic services
│   ├── src/main/resources/
│   │   └── application.properties // Environment configuration
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── App.tsx            // Route definitions and protected layout
│   │   ├── App.css / index.css// Global styling
│   │   ├── components/        // Shared UI (Sidebar, TopBar, ProtectedRoute, AppShell)
│   │   ├── context/           // Auth context management
│   │   ├── pages/             // Feature pages (Login, Register, Dashboard, Club, Server, Profile)
│   │   ├── services/          // Axios instance configuration
│   │   └── types/             // Shared TypeScript types for API interaction
│   ├── public/
│   └── package.json
├── documentation.md
└── .gitignore
```

## Backend Functionality
- **Authentication**
  - `AuthController` with `/api/auth/register` and `/api/auth/login`
  - `AuthService` handles domain validation (`@iare.ac.in`), password hashing, JWT issuance
  - `SecurityConfig` sets JWT filter, CORS, and public routes for GET access to communities/posts
- **Community Management**
  - `CommunityController` exposes CRUD-like endpoints for listing and fetching by slug, plus server summaries
  - `CommunityService` performs creation, slug uniqueness check, and mapping to response records
- **Server Management**
  - `ServerController` handles getting servers within a community and creating new ones (secured)
  - `ServerService` ensures server slug uniqueness within community, attaches owner/members, and maps to DTOs
- **Posts**
  - `PostController` supports feed retrieval, filtered queries by author/community/server, and posting to communities or servers
  - `PostService` constructs post entities, enforces membership, and orders feed chronologically
- **Seeding**
  - `DataSeeder` populates a demo user, community, server, and sample posts on first boot for developer convenience

## Frontend Functionality
- **Routing/Layout**
  - `App.tsx` defines protected routes under `/` using `ProtectedRoute`; redirect to login if unauthenticated
  - `AppShell` wraps `Sidebar`, `TopBar`, and main outlet
- **Auth Flow**
  - `AuthContext` stores JWT, user ID, and display name in `localStorage`
  - `LoginPage` and `RegisterPage` call backend auth endpoints and update context on success
- **Dashboard (`DashboardPage`)**
  - Fetches communities and global feed via `/api/communities` and `/api/posts`
  - Composer allows selecting a community and posting updates
  - Inline flow for creating new communities (auto-generated slug)
- **Community View (`ClubPage`)**
  - Displays community details, server summaries, and highlights using `/api/communities/{slug}` endpoints
- **Server View (`ServerPage`)**
  - Loads server info plus server-specific posts; supports posting into a server
- **Profile (`ProfilePage`)**
  - Pulls user-specific posts by author ID and displays contextual info (communities, achievements placeholder)

## Development Workflow
- **Backend**
  - Run with `mvn spring-boot:run`
  - Accessible at `http://localhost:8080/api`
  - H2 console available at `/h2-console`
- **Frontend**
  - Start with `npm install` and `npm run dev`
  - Vite serves at `http://localhost:5173`
  - Requires the backend running for API calls; JWT stored in `localStorage`

## Deployment Considerations
- Replace H2 with persistent database (e.g., PostgreSQL) and adjust `application.properties`
- Externalize JWT secrets and environment variables (`.env`)
- Configure production CORS settings appropriately
- Build frontend (`npm run build`) and serve via reverse proxy or static hosting; integrate with backend or deploy separately

## Testing & Future Enhancements
- Automated tests not yet implemented; consider adding JUnit tests for services/controllers and React Testing Library for components
- Expand role management, notifications, and real-time updates (WebSocket) as future milestones
- Improve server creation UI and provide moderation tooling for community owners
