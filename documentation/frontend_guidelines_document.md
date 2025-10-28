# Frontend Guideline Document

This document outlines the frontend architecture, design principles, styling, components, state management, routing, performance strategies, testing practices, and development workflow for the **codeguide-todo-calendar** project. Anyone reading this can understand how the frontend is structured and why certain choices were made.

## 1. Frontend Architecture

**Framework & Libraries**
- **Next.js (App Router)**: Single codebase for UI and backend endpoints. Supports server-side rendering, server components, and client components.
- **TypeScript**: End-to-end type safety, catching errors at compile time and boosting code confidence.
- **shadcn/ui + Tailwind CSS**: Prebuilt, accessible UI components styled with utility-first classes.
- **React Hook Form + Zod**: Lightweight form state management and schema-based validation.

**How It Scales & Stays Maintainable**
- **Server vs. Client Components**: Fetch data on the server for fast initial loads; isolate interactive parts on the client.
- **API Routes or Server Actions**: CRUD logic lives alongside UI code, staying close to where it’s used.
- **Modular Folders**: Separate `app`, `components`, `db`, and `lib` directories make it easy to locate and update code.
- **Type-Safe ORM**: Drizzle ORM with PostgreSQL keeps database access consistent and error-free.

**Performance Benefits**
- **Server-Rendered Pages**: Fast first paint and SEO benefits.
- **Tailwind JIT**: Generates only the CSS you use, reducing bundle size.

## 2. Design Principles

1. **Usability**: Clear, straightforward flows—add, edit, delete, and check off todos with minimal clicks.
2. **Accessibility**: All shadcn/ui components are ARIA-ready and keyboard-navigable by default.
3. **Responsiveness**: Fluid layouts adapt from mobile to desktop using Tailwind’s responsive utilities.
4. **Consistency**: Shared components and color palette ensure a uniform look across pages.

**Application in UI**
- Buttons and inputs follow the same padding and corner-radius rules.
- Dialogs and modals use consistent focus traps and close behaviors.
- Calendar highlights and interactions match the todo list’s style.

## 3. Styling and Theming

**Approach**
- **Utility-First with Tailwind CSS**: Build styles by composing small, reusable classes.
- **No Separate CSS Files**: All styling lives in the component via class names.

**Design Style**
- **Modern Flats**: Clean panels, sharp edges, minimal shadows.
- **Glassmorphism Accents**: Subtle translucent backgrounds on modals for depth.

**Color Palette**
| Role         | Color (Hex) |
|--------------|-------------|
| Primary      | #3B82F6     |  // Blue-500
| Secondary    | #10B981     |  // Green-500
| Background   | #F3F4F6     |  // Gray-100
| Surface      | #FFFFFF     |  // White
| Accent       | #F59E0B     |  // Amber-500
| Text Primary | #111827     |  // Gray-900
| Text Secondary | #4B5563   |  // Gray-600

**Font**
- **Inter**: Versatile, highly legible. Imported via a link in `_app.tsx` or `layout.tsx` and applied globally.

## 4. Component Structure

**Folder Organization**
```
/components
  ├── TodoItem.tsx       # Displays a single todo
  ├── TodoList.tsx       # Maps and renders TodoItem components
  ├── AddTodoForm.tsx    # Form inside a Dialog for add/edit
  ├── TodoCalendar.tsx   # Renders calendar with markers on dates
  └── common/            # Shared UI bits (e.g., icons, buttons)

/app/dashboard
  ├── page.tsx           # Main todo list (server component)
  └── calendar/page.tsx  # Calendar view (server component)
```

**Why Component-Based?**
- **Reusability**: Use `TodoItem` in list and calendar details view.
- **Isolation**: Fix or improve one component without touching others.
- **Readability**: Smaller files focused on a single concern.

## 5. State Management

- **Server Components** fetch data (todos) via Drizzle ORM and server actions.
- **Client Components** handle interactions (form state, editing, deleting) using React Hook Form and local `useState` for UI toggles.
- **Session State** from `better-auth` accessed in `lib/auth.ts` on the server to scope data by user.
- **No Global State Library** needed; data flows down via props or is refetched after an action.

## 6. Routing and Navigation

- **Next.js App Router** manages routes under `/app`.
- **Protected Routes**: Middleware or `getSession` guard pages under `/dashboard` to ensure only logged-in users can access.
- **Navigation Patterns**:
  - Dashboard sidebar or top nav links to “My Todos” and “Calendar.”
  - Next.js `<Link>` for client-side transitions and prefetching.

## 7. Performance Optimization

- **Code Splitting**: Each page and component chunk loads only when needed.
- **Lazy Loading**: Dynamic imports for heavy components (e.g., calendar) with `React.lazy` or `next/dynamic`.
- **Image & Asset Optimization**: Use Next.js `<Image>` for any icons or illustrations.
- **Tailwind Purge**: Removes unused CSS in production builds.
- **Server-Side Fetching** minimizes client-side JavaScript for initial page render.

## 8. Testing and Quality Assurance

- **Unit Tests**: Jest + React Testing Library for components like `TodoItem` and `AddTodoForm`.
- **Integration Tests**: Test form flows—adding, editing, and deleting todos—using your API routes or server actions.
- **End-to-End Tests**: Cypress or Playwright to verify user journeys: sign up, login, manage todos, view calendar.
- **Linting & Formatting**: ESLint with Next.js plugin and Prettier to enforce code style.
- **Continuous Integration**: Run tests and lint checks on every pull request.

## 9. Development Workflow and Environment

- **Docker & Docker Compose**: One-step setup to run the Next.js app and PostgreSQL.
- **Local Development**: `npm run dev` inside the container for hot reloads.
- **Database Migrations**: Use `drizzle-kit` to apply schema changes (`drizzle-kit push`).
- **Environment Variables**: Store secrets (database URL, auth keys) in a `.env.local` file.

## 10. Conclusion and Overall Frontend Summary

The **codeguide-todo-calendar** frontend is built for clarity, scalability, and performance. By leveraging Next.js App Router, TypeScript, shadcn/ui, and Tailwind CSS, we ensure:
- Fast initial loads with server components.
- Consistent, accessible UI with prebuilt components.
- Type-safe interactions from database to browser.
- Simple, maintainable code structure with reusable components.

Together, these guidelines provide a roadmap for adding features, maintaining quality, and delivering a polished, user-friendly todo and calendar application.