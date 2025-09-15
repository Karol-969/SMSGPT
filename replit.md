# Overview

This is an SMS-ChatGPT bridge service that allows users to send SMS messages and receive AI-generated responses. The application consists of a React frontend dashboard for monitoring and configuration, and an Express.js backend that handles SMS webhooks, integrates with OpenAI's ChatGPT API, and manages SMS delivery through Twilio. The system provides real-time monitoring of message processing, system status tracking, and configuration management through a clean web interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui styling system and Tailwind CSS
- **Routing**: Wouter for client-side routing (lightweight React router alternative)
- **State Management**: TanStack React Query for server state management and caching
- **Styling**: Tailwind CSS with CSS variables for theming, dark mode support
- **Component Structure**: Modular component architecture with separate UI components, layout components, and page components

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Storage Layer**: Abstracted storage interface with both database and in-memory implementations
- **API Design**: RESTful API endpoints for frontend communication
- **Development Setup**: Vite middleware integration for seamless full-stack development

## Database Schema
- **Messages**: Core table storing SMS conversations with status tracking, response times, and error handling
- **Configurations**: Key-value store for system settings (Twilio credentials, OpenAI model, system prompts)
- **System Status**: Service health monitoring table tracking different system components

## Authentication and Authorization
- Currently uses a simple session-based approach without complex authentication mechanisms
- The application appears to be designed for internal/administrative use rather than multi-user scenarios

# External Dependencies

## Third-Party Services
- **Twilio**: SMS service provider for receiving and sending text messages via webhooks
- **OpenAI**: ChatGPT API integration for generating AI responses to incoming SMS messages
- **Neon Database**: PostgreSQL database hosting (based on @neondatabase/serverless dependency)

## Key Libraries and Frameworks
- **Database**: Drizzle ORM with PostgreSQL dialect, Zod for schema validation
- **UI Components**: Extensive Radix UI component library for accessible, unstyled components
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Forms**: React Hook Form with Hookform resolvers for form handling
- **Date Handling**: date-fns for date manipulation and formatting
- **Development Tools**: ESBuild for production builds, TSX for TypeScript execution

## Configuration Management
The system uses environment variables for sensitive configuration:
- Database connection strings
- Twilio API credentials (Account SID, Auth Token)
- OpenAI API keys
- Twilio phone number for outbound messages

The application supports both database-backed and in-memory storage implementations, with database configuration managed through environment variables and Drizzle migrations.