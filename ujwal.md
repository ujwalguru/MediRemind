# Medicine Reminder — Modern UI (with Sound)

## Overview

A complete, production-ready medicine reminder web application built with React, TypeScript, and Tailwind CSS. The application provides real-time medication reminders with visual and audio alerts, browser notifications, photo uploads, and comprehensive data management. Features include a digital clock display, snooze functionality, recurring reminders, and local data persistence with import/export capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern functional component architecture using React hooks for state management
- **shadcn/ui Components**: Accessible, pre-built UI components built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework for responsive, mobile-first design
- **Vite**: Fast build tool and development server with hot module replacement
- **Wouter**: Lightweight client-side routing solution

### State Management
- **Local State**: React hooks (useState, useEffect) for component-level state
- **Custom Hooks**: Centralized business logic in hooks like `useReminders`, `useSound`, `useNotifications`
- **React Query**: Server state management and caching (configured but minimal usage in current implementation)

### Data Persistence
- **localStorage**: Primary storage mechanism for reminders and user settings
- **JSON Import/Export**: Backup and restore functionality for data portability
- **Type-safe Storage**: Custom storage interface with TypeScript types for data integrity

### Real-time Features
- **Interval-based Checking**: 1-second intervals to check for reminder triggers
- **Audio System**: Preloaded alarm sounds with volume control and mute functionality
- **Browser Notifications**: Native notification API with fallback to in-app modals

### UI/UX Patterns
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Component Composition**: Reusable components for forms, cards, and modals
- **Accessibility**: ARIA labels, keyboard navigation, and screen reader support
- **Toast Notifications**: User feedback system for actions and errors

### Backend Infrastructure
- **Express.js**: Node.js server framework (minimal implementation)
- **Drizzle ORM**: Database toolkit with PostgreSQL configuration
- **Session Management**: Cookie-based sessions with PostgreSQL storage

## External Dependencies

### UI Framework
- **@radix-ui/***: Accessible headless UI components (dialogs, dropdowns, forms, etc.)
- **class-variance-authority**: Utility for creating component variants
- **tailwindcss**: CSS framework for styling

### Development Tools
- **TypeScript**: Type safety and development experience
- **Vite**: Build tool and development server
- **ESBuild**: Fast JavaScript bundler for production builds

### Audio/Media
- **External Alarm Sound**: Uses Google Actions alarm sound URL for audio alerts
- **File API**: Browser File API for image uploads and camera capture

### Database (Configured)
- **@neondatabase/serverless**: Serverless PostgreSQL database adapter
- **drizzle-orm**: Type-safe SQL query builder
- **connect-pg-simple**: PostgreSQL session store for Express

### Notification System
- **Browser Notification API**: Native browser notifications
- **Service Worker Ready**: Architecture supports service worker integration for background notifications

### Form Handling
- **React Hook Form**: Form state management and validation
- **@hookform/resolvers**: Validation resolvers for form schemas
- **Zod**: Runtime type validation and schema definition
