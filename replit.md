# ijaraNazorat - Rental Property Management System

## Overview

ijaraNazorat is a comprehensive rental property management application designed for landlords in Uzbekistan. The system provides a full-stack solution for managing properties, tenants, payments, and notifications through a modern web interface. The application features a bilingual interface (Uzbek/Russian) with a green-themed design and includes a public landing page alongside a private dashboard for authenticated users.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The client-side is built using **React with TypeScript** and follows a modern component-based architecture:

- **UI Framework**: Radix UI components with shadcn/ui styling system
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: React Query (@tanstack/react-query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth UI transitions
- **Form Handling**: React Hook Form with Zod validation
- **Theme System**: Custom context-based theme provider supporting light/dark modes
- **Internationalization**: Custom context-based solution for Uzbek/Russian translations

The architecture separates concerns with dedicated contexts for theme, language, and authentication, while using a component library approach for consistent UI elements.

### Backend Architecture

The server-side follows a **Node.js Express** architecture with TypeScript:

- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL store
- **API Design**: RESTful endpoints with proper error handling and logging
- **Development Setup**: Vite for development server and hot module replacement

The server implements a storage abstraction layer that encapsulates all database operations, making it easy to test and maintain.

### Data Storage Solutions

**Primary Database**: PostgreSQL with the following schema design:

- **Users Table**: Stores user profile information (mandatory for Replit Auth)
- **Sessions Table**: Handles authentication sessions (mandatory for Replit Auth)
- **Properties Table**: Contains property details (address, square meters, room count, rent price)
- **Tenants Table**: Manages tenant information with relationships to properties
- **Payments Table**: Tracks payment records with status and amounts
- **Notifications Table**: Stores user notifications and reminders

The database uses UUID primary keys and proper foreign key relationships with cascade delete constraints.

### Authentication and Authorization

**Authentication Strategy**: Replit Auth with OpenID Connect
- Phone number + SMS verification flow for initial registration
- Session-based authentication with PostgreSQL session storage
- Middleware-based route protection for API endpoints
- User context management on the client side

**Authorization**: Role-based access where each user can only access their own data through user ID filtering in all database operations.

### External Dependencies

**Core Runtime Dependencies**:
- **@neondatabase/serverless**: PostgreSQL database connection via Neon
- **drizzle-orm**: Type-safe database ORM with PostgreSQL dialect
- **@tanstack/react-query**: Server state management and caching
- **framer-motion**: Animation library for smooth UI transitions

**Authentication & Session Management**:
- **openid-client**: OpenID Connect authentication
- **passport**: Authentication middleware
- **connect-pg-simple**: PostgreSQL session store
- **express-session**: Session management

**UI & Styling Dependencies**:
- **@radix-ui/***: Headless UI component primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management
- **lucide-react**: Icon library

**Development Tools**:
- **vite**: Build tool and development server
- **typescript**: Type safety across the stack
- **@replit/vite-plugin-runtime-error-modal**: Development error handling

**Form & Validation**:
- **react-hook-form**: Form state management
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation
- **drizzle-zod**: Automatic Zod schema generation from Drizzle schemas

The application is designed to be deployed on Replit with PostgreSQL provisioned through their database service, with proper environment variable configuration for database connection and authentication secrets.