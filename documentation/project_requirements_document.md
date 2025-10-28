# Project Requirements Document (PRD)

## 1. Project Overview

This project is an interactive Todo List and Calendar Web Application. It allows individual users to register, log in, and maintain a private list of tasks (todos). Each task can have content, completion status, and an optional due date. Users can manage tasks via a rich, responsive list view and visualize them on a calendar to track upcoming deadlines and plan their schedules.

We’re building this app to solve the problem of scattered task management. By combining a classic todo list with a calendar view, the application helps users organize, prioritize, and visualize their tasks from a single, secure dashboard. Success criteria include fully functional CRUD operations (Create, Read, Update, Delete), a responsive interface, secure user authentication, and reliable persistence of data.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1)**
- User registration, login, and logout (session-based authentication)  
- Protected dashboard accessible only to authenticated users  
- Todo CRUD operations (add, view, edit, delete) with optional due dates  
- Todo List view with interactive controls (checkbox to mark complete, edit/delete buttons)  
- Calendar view highlighting dates with todos and showing details on click  
- Form validation and error feedback (using `react-hook-form` + `zod`)  
- Toast notifications for user feedback (e.g., "Todo created")  
- Responsive UI built with `shadcn/ui` components and Tailwind CSS  
- Type-safe database integration via Drizzle ORM + PostgreSQL  
- Docker/Docker Compose setup for local development environment  

**Out-of-Scope (Later Phases)**
- Task sharing or team collaboration features  
- Recurring tasks or reminders via email/SMS  
- File attachments or rich media in tasks  
- Analytics/dashboard metrics beyond basic counts  
- Native mobile applications (beyond responsive web)  
- Third-party calendar integrations (e.g., Google Calendar)  

## 3. User Flow

A new visitor lands on the homepage and sees an invitation to sign up or log in. After creating an account or providing credentials, the user is redirected to a protected Dashboard. The top navigation bar shows links to “Todo List” and “Calendar”. If the user is not authenticated, any attempt to access these pages redirects back to the login screen.

On the **Todo List** page, the user sees all their tasks in a vertical list. Each item displays content, a checkbox for completion, and buttons for edit or delete. An “Add Todo” button opens a modal form to input task details and optional due date. After saving, the list updates immediately. On the **Calendar** page, a monthly calendar highlights days that have tasks. Clicking on a date opens a side panel or modal listing that day’s todos, with the same edit/delete controls. The user can log out at any time, returning to the login screen.

## 4. Core Features

- **Authentication Module**  
  • Register, Login, Logout  
  • Session management, password hashing
- **Protected Dashboard**  
  • Next.js middleware or server-side guard to block unauthenticated access
- **Todo CRUD API**  
  • createTodo(content, dueDate), getTodosForUser(), updateTodo(id,…), deleteTodo(id)  
  • Enforce user ownership on each operation
- **Todo List UI**  
  • `TodoItem` component with content, status checkbox, edit/delete buttons  
  • `AddTodoForm` and `EditTodoForm` in `Dialog` components
- **Calendar UI**  
  • Monthly view from `shadcn/ui` Calendar  
  • Custom day renderer to indicate dates with todos  
  • Date-click opens detail panel/modal
- **Form Handling & Validation**  
  • `react-hook-form` for forms  
  • `zod` schemas for input validation
- **Notifications**  
  • Toasts via `sonner` (e.g., success and error messages)
- **Database Layer**  
  • Drizzle ORM schemas and queries for `users` and `todos` tables
- **Development Workflow**  
  • Docker Compose for Node.js and PostgreSQL  
  • Local environment via `.env` file

## 5. Tech Stack & Tools

- **Frontend & Backend**: Next.js (App Router) + TypeScript  
- **UI Library**: `shadcn/ui` components + Tailwind CSS  
- **Authentication**: `better-auth` or NextAuth.js-equivalent  
- **ORM & Database**: Drizzle ORM + PostgreSQL  
- **Form & Validation**: `react-hook-form` + `zod`  
- **Notifications**: `sonner` (toast library)  
- **Containerization**: Docker & Docker Compose  
- **Testing (future)**: Jest + React Testing Library  
- **IDE & Plugins**: VS Code with ESLint, Prettier, Tailwind CSS IntelliSense  
- **AI / Code Assistance**: GPT-4 via Cursor or Windsurf for code completions

## 6. Non-Functional Requirements

- **Performance**:  
  • Initial page load ≤ 2 seconds on moderate connection  
  • API responses ≤ 200 ms under normal load  
- **Security**:  
  • HTTPS-only cookies, secure session tokens  
  • OWASP Top 10 mitigations: input sanitization, CSRF protection, rate limiting
- **Usability & Accessibility**:  
  • WCAG 2.1 AA compliance (ARIA labels, keyboard navigation)  
  • Fully responsive across desktop and mobile
- **Scalability**:  
  • Modular codebase to add new features (e.g., sharing) without major rewrites
- **Maintainability**:  
  • Enforce linting, formatting, and type‐checking on each commit

## 7. Constraints & Assumptions

- Requires Node.js 18+ and Docker support on development machines  
- PostgreSQL credentials must be provided via environment variables  
- `better-auth` (or chosen auth library) supports session-based auth in Next.js App Router  
- Drizzle ORM must support migrations via `drizzle-kit`  
- Assumes a stable internet connection for external CDNs (if any)

## 8. Known Issues & Potential Pitfalls

- **Server vs Client Components**:  
  • Accidentally including interactive code in a Server Component can cause hydration errors.  
  • Mitigation: Clearly mark client components with `"use client"` and isolate UI interactions there.
- **Database Migrations**:  
  • Schema changes may require careful migration scripts.  
  • Mitigation: Use `drizzle-kit` in development and review generated SQL before applying to production.
- **Calendar Customization**:  
  • The default `shadcn/ui` Calendar may need custom renderers for task badges.  
  • Mitigation: Create a wrapper component that injects badges based on due dates fetched from the server.
- **Docker Volume Permissions**:  
  • Host–container file permission mismatches can block migrations.  
  • Mitigation: Document `chown` commands or use a Docker entrypoint script.
- **Form Validation Edge Cases**:  
  • Users submitting invalid dates or empty content.  
  • Mitigation: Rely on `zod` schemas and show inline error messages before submission.


---

This PRD should serve as the single source of truth for building the interactive Todo List and Calendar application. Subsequent technical documents (Tech Stack Details, Frontend Guidelines, Backend Architecture, App Flow, File Structure, and IDE Rules) should reference this document to ensure alignment and consistency.