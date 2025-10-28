# Backend Structure Document for codeguide-todo-calendar

This document provides a clear overview of the backend architecture, database design, APIs, hosting, infrastructure, security, monitoring, and maintenance strategies for the `codeguide-todo-calendar` project. It is written in everyday language, so anyone can understand how the backend works and how it supports the interactive todo list and calendar application.

## 1. Backend Architecture

**Overall Design**
- We use **Next.js** as a unified framework for handling both server-side logic (API routes or Server Actions) and page rendering. This means the frontend and backend live in one codebase, simplifying development and deployment.
- The backend follows a **modular, component-based pattern**: each feature (authentication, todos, calendar) has its own folder or file, making it easy to find and update.
- We use **Server Components** (for data fetching and static rendering) alongside **Client Components** (for interactive UI elements), leveraging Next.js App Router.

**Frameworks & Patterns**
- **Next.js App Router**: Organizes pages under `/app`, with nested folders for routes like `/app/dashboard` and `/app/api/todos`.
- **Server Actions** or **API Routes**: Choose one approach to implement CRUD operations for todos. Both fit naturally into Next.js.
- **TypeScript**: Ensures type safety across the entire codebase, from database schemas to UI props.
- **Drizzle ORM**: A type-safe ORM for defining schema and writing database queries with full autocompletion and compile-time checks.

**Scalability & Performance**
- The modular structure allows new features to be added without slowing down existing ones.
- Server Components reduce JavaScript sent to clients, speeding up page loads.
- Drizzle ORM’s connection pooling and efficient queries help maintain fast database interactions under load.

## 2. Database Management

**Database Technology**
- Relational database (SQL): **PostgreSQL** for reliable, ACID-compliant data storage.
- ORM: **Drizzle ORM** for type-safe schema definitions and queries.

**Data Structure & Access**
- Data is organized in tables (`users`, `todos`) with clear relationships (each todo belongs to a user).
- We access data through Drizzle’s query builder or generated helper functions, ensuring queries match our TypeScript types.
- Common practices:
  - **Migrations**: Use `drizzle-kit` to push schema changes and track database migrations.
  - **Connection Pooling**: Configure Drizzle to reuse connections, improving performance and resource usage.
  - **Indexing**: Add indexes on frequently queried columns like `user_id` and `due_date` for faster lookups.

## 3. Database Schema

Below is the SQL schema for PostgreSQL, presented in human-readable form.

**Table: users**
- `id`: Unique identifier (primary key).
- `email`: User’s email address (unique).
- `hashed_password`: Securely stored password hash.
- `created_at`: Timestamp of account creation.
- `updated_at`: Timestamp of last update.

**Table: todos**
- `id`: Unique identifier for each todo (primary key).
- `user_id`: Reference to the `users` table (foreign key).
- `content`: Text of the todo item.
- `is_completed`: Boolean flag for completion status (default false).
- `due_date`: Optional timestamp for when the todo is due.
- `created_at`: When the todo was created.
- `updated_at`: When the todo was last updated.

```sql
-- Users table (managed by better-auth, shown for reference)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  hashed_password VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Todos table
CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_due_date ON todos(due_date);
```  

## 4. API Design and Endpoints

We use a **RESTful** approach with Next.js API routes (or Server Actions) to manage todos.

**Key Endpoints** (under `/app/api/todos` or similar)
- `GET /api/todos`  
  Purpose: Fetch all todos for the authenticated user.
- `GET /api/todos/:id`  
  Purpose: Fetch a single todo by its ID, verifying it belongs to the user.
- `POST /api/todos`  
  Purpose: Create a new todo with fields `content`, `due_date`.
- `PUT /api/todos/:id`  
  Purpose: Update an existing todo’s `content`, `is_completed`, or `due_date`.
- `DELETE /api/todos/:id`  
  Purpose: Delete a todo by ID.

**Data Flow**
1. Frontend sends HTTP request (with session cookie) to an API route.
2. Middleware (better-auth) verifies the user session and extracts `user_id`.
3. API handler uses Drizzle ORM to perform the database operation.
4. Response (JSON) is returned to the frontend, which updates the UI.

## 5. Hosting Solutions

**Frontend & Backend**
- Platform: **Vercel** (native support for Next.js) or **AWS Amplify**.
- Benefits:
  - Automatic deployments from GitHub or GitLab.
  - Built-in CDN for fast global content delivery.
  - Serverless functions for API routes, scaling on demand.

**Database**
- Managed Service: **AWS RDS for PostgreSQL** or **Heroku Postgres**.
- Benefits:
  - Automated backups and snapshots.
  - High availability with Multi-AZ deployments.
  - Automatic minor version upgrades and security patches.

## 6. Infrastructure Components

**Load Balancing**
- Handled by the hosting provider (e.g., Vercel’s serverless routing or AWS Application Load Balancer).

**Caching**
- **CDN**: Static assets and SSR pages are cached at edge locations (via Vercel or CloudFront).
- **In-Memory Cache**: Optionally use Redis (e.g., AWS ElastiCache) for session data or frequent queries.

**Content Delivery Network (CDN)**
- All static files, JS bundles, and images are served via a global CDN, reducing latency for users worldwide.

**Containerization**
- **Docker** and **Docker Compose** define services for the Next.js app and PostgreSQL database.
- Ensures consistent environments across development, testing, and (optionally) production.

## 7. Security Measures

**Authentication & Authorization**
- **better-auth** library for secure user sign-up, login, session management.
- HTTP-only, secure cookies store session tokens to prevent XSS attacks.
- Protected API endpoints check the session and `user_id` to ensure users access only their data.

**Data Encryption**
- **TLS/HTTPS** enforced in transit for all client-server and server-database connections.
- Database encryption at rest (provided by managed DB service).

**Input Validation**
- **Zod** schemas validate inputs on both client and server, preventing malformed or malicious data.

**Other Practices**
- Rate limiting on API routes to prevent abuse.
- Helmet or similar middleware to set secure HTTP headers (Content-Security-Policy, X-Frame-Options).

## 8. Monitoring and Maintenance

**Logging & Error Tracking**
- **Sentry** for capturing runtime errors and performance issues in both frontend and backend.
- Structured logs (JSON) streamed to a log management service (e.g., Datadog or Logflare).

**Metrics & Alerts**
- **Prometheus** for custom metrics (request rates, error rates, DB query times).
- **Grafana** dashboards visualize uptime, latency, and resource usage.
- Alerts (via Slack or email) trigger when error rates spike or resource limits are approached.

**Automated Maintenance**
- CI/CD pipeline (GitHub Actions) runs tests, linting, and schema migrations (`drizzle-kit`) on every pull request.
- Automated backups of the database daily; test restores monthly to ensure reliability.
- Dependabot or Renovate automates dependency updates, reducing security risks.

## 9. Conclusion and Overall Backend Summary

The `codeguide-todo-calendar` backend is built on a modern, scalable foundation:
- **Next.js + TypeScript** unify frontend and backend in one codebase.
- **Drizzle ORM + PostgreSQL** ensure type-safe, performant data management.
- **better-auth** secures user accounts and data privacy.
- **Docker**, **Vercel/AWS**, and **CDN** services guarantee reliable deployments and global performance.
- Infrastructure components like load balancers, caching, and monitoring tools keep the system responsive and resilient.

Together, these components deliver a secure, maintainable, and high-performance backend that meets the project’s goals: letting users manage private, interactive todo lists and calendar views with confidence and speed.