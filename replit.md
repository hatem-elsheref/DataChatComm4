# DataHub - Data Analysis & Collaboration Platform

## Overview

DataHub is a modern enterprise-grade data analysis platform that combines powerful data management capabilities with AI-powered insights. Built as a React SPA with TypeScript, it provides data analysts with tools for uploading datasets, creating visualizations, collaborating with teams, and generating client reports. The platform features full internationalization (English/Arabic with RTL support), multiple theme options, and an AI chatbot for data analysis assistance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Core Framework**: React SPA with Vite build system
- TypeScript for type safety across the application
- React Router (wouter) for client-side routing
- React Query (@tanstack/react-query) for server state management
- Zustand for global client state management with persistence

**UI Framework**: Shadcn/ui component library
- Built on Radix UI primitives for accessibility
- TailwindCSS for styling with custom design tokens
- Cairo font family for consistent typography across English and Arabic
- Framer Motion for UI animations

**Form Management**: React Hook Form with Zod validation
- Type-safe form schemas using Zod
- Client-side validation before API submission

**Internationalization**: 
- i18next with browser language detection
- Full RTL/LTR layout switching for Arabic/English
- Namespaced translations for modular i18n management

**Theme System**:
- Light, dark, and system theme modes
- CSS custom properties for dynamic theme switching
- Theme persistence in localStorage

### Backend Architecture

**Server Framework**: Express.js with TypeScript
- HTTP server for API endpoints and static file serving
- Middleware for JSON parsing, error handling, and logging
- Session management capabilities (connect-pg-simple)

**Data Storage Pattern**: In-memory storage with interface abstraction
- IStorage interface defines contract for all data operations
- Allows easy migration to database (Drizzle ORM configured for PostgreSQL)
- Mock data storage currently implemented in server/storage.ts

**API Structure**: RESTful endpoints organized by resource type
- `/api/datasets` - Dataset upload, retrieval, and management
- `/api/projects` - Project CRUD operations
- `/api/reports` - Report generation and retrieval
- `/api/chat` - AI chatbot interactions
- `/api/comments` - Commenting system
- `/api/activities` - Activity feed tracking

**File Processing**: 
- Multer for multipart file uploads
- PapaParse for CSV parsing
- XLSX library for Excel file processing
- Automatic column type detection (string, number, date, boolean)

### External Dependencies

**AI Integration**: OpenAI API
- GPT-4o model for chat-based data analysis
- Environment-based API key configuration
- Lazy initialization to handle missing credentials gracefully

**Database**: Drizzle ORM with PostgreSQL (Neon)
- Schema defined in shared/schema.ts
- Migration system configured via drizzle-kit
- Currently using in-memory storage but ready for database integration

**Build System**:
- Vite for frontend bundling and HMR
- esbuild for server bundling in production
- Custom build script that bundles allowlisted dependencies for faster cold starts

**Development Tools**:
- Replit-specific plugins for development environment
- Runtime error overlay
- Cartographer for code mapping
- Development banner

**UI Component Dependencies**:
- Extensive Radix UI primitives for accessible components
- Recharts for data visualization
- react-dropzone for file upload UX
- date-fns for date manipulation

**Key Design Decisions**:

1. **Monorepo Structure**: Client, server, and shared code in single repository with path aliases for clean imports

2. **Type Safety**: Shared Zod schemas between client and server ensure type consistency across the full stack

3. **Modular State Management**: Separate Zustand stores for different domains (datasets, projects, reports, chat, activities) with persistence where appropriate

4. **Progressive Enhancement**: Application works without OpenAI API key, gracefully degrading chat features

5. **Accessibility First**: Built on Radix UI primitives ensuring WCAG compliance

6. **Internationalization Architecture**: Complete i18n support with RTL/LTR layout switching, not just text translation

7. **Theme System**: CSS custom properties allow runtime theme switching without page reload