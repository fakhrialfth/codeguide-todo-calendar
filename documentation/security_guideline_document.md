# Security Guidelines for codeguide-todo-calendar

This document outlines security best practices tailored to the **codeguide-todo-calendar** repository. It integrates secure-by-design principles into every layer—from authentication and data handling to infrastructure and dependency management.

---

## 1. Authentication & Access Control

• **Leverage `better-auth` securely**
  - Ensure all API routes and Server Actions that handle todos verify the user’s session (`getSession`) before proceeding.  
  - Reject any request where the session is missing or expired (respond with HTTP 401 Unauthorized).  

• **Enforce strong password policies**
  - Configure `better-auth` to require minimum password length (e.g., ≥ 12 characters), complexity, and rotation for sensitive accounts (admins).
  - Store passwords using Argon2 or bcrypt with a unique salt per user (default provided by `better-auth`).

• **Secure session management**
  - Set session cookies with `HttpOnly`, `Secure`, and `SameSite=Strict` attributes.  
  - Define idle timeout (e.g., 15 minutes) and absolute timeout (e.g., 8 hours).  
  - Invalidate sessions on logout and rotate session identifiers to prevent fixation.

• **Role-Based Access Controls (RBAC)**
  - Define at least two roles: `user` (default) and `admin`.  
  - Server-side checks: only allow the authenticated user to CRUD their own todos by comparing `session.userId` with `todo.userId`.

• **Multi-Factor Authentication (MFA)**  
  - For production deployments, consider integrating an MFA mechanism (e.g., TOTP, SMS) for account-sensitive actions (password changes).

---

## 2. Input Handling & Output Encoding

• **Server-side validation**
  - Use `zod` schemas on every form and API payload:  
    ```ts
    const todoSchema = z.object({
      content: z.string().min(1).max(500),
      dueDate: z.date().optional(),
      isCompleted: z.boolean().default(false)
    });
    ```
  - Reject invalid inputs with HTTP 400 and a generic error message.

• **Prevent SQL/Injection**
  - Always use Drizzle ORM’s prepared statements and query builders—avoid string interpolation.  
  - Example:  
    ```ts
    await db.insert(todos)
      .values({ userId: session.userId, ...todoData });
    ```

• **Prevent XSS**
  - Encode all user-supplied content before rendering in React; by default, React escapes HTML.  
  - If you dangerously set inner HTML, sanitize with a library like DOMPurify.

• **Secure file uploads (if added)**
  - Whitelist file extensions and MIME types.  
  - Scan uploads for malware and store them outside the webroot with randomized filenames.

• **Validate redirects**
  - On any login or logout redirect, restrict URLs to an allow-list of internal routes.

---

## 3. Data Protection & Privacy

• **Encrypt data in transit**
  - Enforce HTTPS (TLS 1.2+) in Next.js by setting `next.config.js` to redirect HTTP to HTTPS and configuring your hosting environment.

• **Encrypt sensitive data at rest**  
  - If storing PII beyond usernames (e.g., email addresses), encrypt columns using application-level AES-256 with a managed key (e.g., AWS KMS).

• **Secrets management**
  - Do **not** hard-code database credentials, API keys, or JWT secrets.  
  - Use environment variables stored in a secret manager (HashiCorp Vault, AWS Secrets Manager).  
  - In Docker Compose, reference secrets rather than embedding values.

• **Prevent information leakage**
  - Configure Next.js to hide stack traces in production (`react` and `serverRuntimeConfig.debug` off).  
  - Log only high-level errors; avoid logging PII or sensitive fields.

---

## 4. API & Service Security

• **Rate limiting & brute-force protection**
  - Add middleware (e.g., [express-rate-limit] or Next.js middleware) to throttle endpoints like `/api/auth/login` and `/api/todos` (e.g., 5 requests/minute per IP).

• **Strict CORS policy**
  - Configure `headers()` in `next.config.js` or a custom Next.js middleware to allow only the application’s origin.

• **Use correct HTTP verbs**
  - GET for reads (`getTodosForUser()`), POST for create, PUT/PATCH for updates, DELETE for removal.

• **Minimize payload data**
  - Return only necessary fields in API responses (omit internal IDs, timestamps if not needed).  
  - Use DTOs (data transfer objects) or `select` in Drizzle to return a subset of columns.

• **API versioning**
  - Prefix your routes with `/api/v1/…` to allow future changes without breaking clients.

---

## 5. Web Application Security Hygiene

• **Anti-CSRF**
  - Use built-in Next.js CSRF protection for Server Actions or integrate `@shopify/csrf` for API routes.  
  - Require a valid CSRF token on all state-changing requests.

• **Security HTTP headers**
  - Configure `next.config.js` or a middleware to add:  
    ```text
    Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
    X-Content-Type-Options: nosniff
    X-Frame-Options: DENY
    Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' https://cdn.jsdelivr.net; frame-ancestors 'none'
    Referrer-Policy: same-origin
    ```

• **Secure cookies**
  - For any custom cookies, set `HttpOnly`, `Secure`, and `SameSite=Strict`.

• **Avoid localStorage for PII**
  - Keep all sensitive session data in HttpOnly cookies—never expose tokens in client-side storage.

• **Subresource Integrity (SRI)**
  - If loading third-party scripts or styles (e.g., CDN for Tailwind CSS), use integrity hashes.

---

## 6. Infrastructure & Configuration

• **Harden Docker containers**
  - Run the app container as a non-root user.  
  - Use minimal base images (e.g., `node:18-alpine`).  
  - Mount only necessary volumes; restrict write permissions.

• **Environment segregation**
  - Separate development, staging, and production configurations.  
  - Disable Next.js dev-mode flags and verbose logging in production.

• **TLS configuration**
  - On your load balancer or reverse proxy, disable weak ciphers and enforce TLS 1.2+.

• **Continuous updates & patching**
  - Regularly update Node, Next.js, Drizzle, and all dependencies to their latest patched versions.

---

## 7. Dependency Management

• **Use lockfiles**
  - Commit `package-lock.json` or `yarn.lock` to ensure deterministic installs.

• **Vet third-party libraries**
  - Audit new dependencies for known vulnerabilities (e.g., `npm audit`, Snyk).  
  - Remove unused packages (e.g., if you add file-upload, only include the uploader library required).

• **Minimal footprint**
  - Only install the modules you need. For example, if you don’t need serverless functions beyond Next.js, avoid adding Express.

• **Automated scanning**
  - Integrate an SCA tool (Dependabot, Renovate, Snyk) into your CI pipeline to catch emerging CVEs.

---

Adhering to these guidelines will ensure that your **codeguide-todo-calendar** application remains secure, maintainable, and resilient against common threats throughout its lifecycle.