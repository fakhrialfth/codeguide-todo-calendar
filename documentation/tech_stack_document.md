# Tech Stack Document

This document explains the technology choices for the `codeguide-todo-calendar` starter template. It’s written in everyday language so non-technical readers can understand why each tool was chosen and how it supports the todo list and calendar application.

## Frontend Technologies

We’ve selected modern libraries and frameworks to build a responsive, interactive user interface.

- **Next.js (App Router)**
  - Builds both pages and backend routes in one framework
  - Offers server-side rendering for fast initial loads and client-side navigation for smooth interactions
- **TypeScript**
  - Adds type checking to JavaScript to catch errors early
  - Ensures consistency of data shapes across UI components and backend code
- **shadcn/ui**
  - A ready-made component library with accessible, well-designed elements like Buttons, Dialogs, Cards, and a Calendar
  - Speeds up UI development by providing building blocks you can customize
- **Tailwind CSS**
  - A utility-first styling framework that lets you rapidly style components without writing custom CSS files
  - Keeps styles consistent and easy to maintain
- **react-hook-form + zod**
  - `react-hook-form` simplifies building and managing form state (used for Add/Edit Todo dialogs)
  - `zod` provides schema-based validation, ensuring form inputs are correct before sending data to the server
- **Client & Server Components**
  - Next.js lets you split code into Server Components (faster, SEO-friendly initial render) and Client Components (dynamic, interactive parts) to optimize performance and user experience

## Backend Technologies

The backend is powered by a type-safe ORM, a reliable database, and built-in authentication.

- **better-auth**
  - Handles user registration, login, and session management
  - Ensures each user can only access their own todos and calendar events
- **Drizzle ORM**
  - A TypeScript-first ORM for PostgreSQL
  - Lets you define your `todos` table schema in code and get auto-completion and compile-time safety when writing queries
- **PostgreSQL**
  - A robust, open-source relational database
  - Stores users, their todos, and due dates in structured tables
- **Next.js API Routes / Server Actions**
  - Defines endpoints (or server actions) inside the same codebase to handle Create, Read, Update, Delete (CRUD) operations for todos
  - Uses your session information to ensure data privacy

## Infrastructure and Deployment

These tools make setup, collaboration, and deployment reliable and scalable.

- **Docker & Docker Compose**
  - Containerizes the application and database for a consistent developer environment
  - One command spins up both your Next.js app and PostgreSQL with matching configurations
- **Git & GitHub**
  - Version control with Git, hosted on GitHub for code collaboration and review
- **CI/CD Pipeline (e.g., GitHub Actions)**
  - Automates testing and deployment whenever code is pushed or merged
  - Ensures that only tested, production-ready code goes live
- **Deployment Platform (e.g., Vercel)**
  - Optimized for Next.js projects, offers automatic builds and global CDN distribution
  - Provides zero-config deployments and serverless function support

## Third-Party Integrations

We’ve included tools that add essential features without reinventing the wheel.

- **better-auth** (listed above) for user authentication
- **sonner (optional)**
  - Lightweight toast notifications to inform users of successful actions or errors (e.g., "Todo created successfully")
- **Drizzle ORM** (listed above) integrates tightly with PostgreSQL

## Security and Performance Considerations

Our stack includes built-in safeguards and optimizations to protect data and keep the app fast.

Security Measures:
- Session-based authentication via `better-auth` to protect routes
- Server-side access control: Each API route or action checks the user’s session before reading or modifying data
- Type safety (TypeScript + Drizzle) prevents common injection bugs

Performance Optimizations:
- Server Components for data fetching and initial HTML render
- Client Components for interactive elements only when needed
- Tailwind’s utility classes minimize unused CSS
- Docker ensures consistent performance across environments
- Optional optimistic UI updates (e.g., marking a todo complete immediately) for instant feedback

## Conclusion and Overall Tech Stack Summary

This starter template uses a modern, cohesive set of tools designed to help you build an attractive and interactive todo list and calendar application quickly:

- **Frontend:** Next.js, TypeScript, shadcn/ui, Tailwind CSS, react-hook-form, zod
- **Backend:** better-auth, Drizzle ORM, PostgreSQL, Next.js API Routes/Server Actions
- **Infrastructure:** Docker, Git/GitHub, CI/CD (GitHub Actions), Vercel
- **Integrations:** sonner for notifications

Together, these technologies ensure a smooth developer experience, strong type safety, secure data handling, and a responsive, user-friendly interface. This combination not only accelerates development but also scales gracefully as your user base and feature set grow.