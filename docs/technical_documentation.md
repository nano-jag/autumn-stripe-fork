# Technical Documentation

This document provides a comprehensive technical overview of the Autumn application, including its technology stack, architecture, entry points, testing infrastructure, and dependencies.

## 1. Technology Stack

The Autumn application is a full-stack TypeScript monorepo built with a modern technology stack. It consists of three main components: a server, a shared library, and a Vite-based frontend.

### 1.1 Programming Languages

*   **TypeScript:** The entire codebase is written in TypeScript, providing strong typing and improved developer experience.

### 1.2 Frameworks and Libraries

#### Server (`@autumn/server`)

*   **[Hono](https://hono.dev/):** A fast, lightweight, and flexible web framework for Node.js.
*   **[Drizzle ORM](https://orm.drizzle.team/):** A modern TypeScript ORM for building type-safe SQL queries.
*   **[Stripe](https://stripe.com/):** The payment processing platform used for all transactions.
*   **[Sentry](https://sentry.io/):** An error tracking and monitoring platform.
*   **[Pino](https://getpino.io/):** A fast and low-overhead logger for Node.js.
*   **[BullMQ](https://bullmq.io/):** A fast and robust queue system for background jobs.
*   **[React (for emails)](https://react.dev/):** Used for creating email templates with `@react-email/components`.

#### Shared (`@autumn/shared`)

*   **[Drizzle ORM](https://orm.drizzle.team/):** Defines the database schema and relations.
*   **[Zod](https://zod.dev/):** A TypeScript-first schema declaration and validation library.

#### Frontend (`@autumn/vite`)

*   **[Vite](https://vitejs.dev/):** A fast and modern build tool for web development.
*   **[React](https://react.dev/):** A popular JavaScript library for building user interfaces.
*   **[React Router](https://reactrouter.com/):** A declarative routing library for React.
*   **[Tailwind CSS](https://tailwindcss.com/):** A utility-first CSS framework for rapid UI development.
*   **[Radix UI](https://www.radix-ui.com/):** A collection of unstyled, accessible UI components.
*   **[SWR](https://swr.vercel.app/):** A React Hooks library for data fetching.
*   **[Zustand](https://zustand-demo.pmnd.rs/):** A small, fast, and scalable state management library.

### 1.3 Build Tools and Package Managers

*   **[Bun](https://bun.sh/):** The package manager used for the entire monorepo.
*   **[Vite](https://vitejs.dev/):** The build tool for the frontend application.
*   **[Nodemon](https://nodemon.io/):** Used for automatic server restarts during development.
*   **[tsx](https://github.com/esbuild-kit/tsx):** A TypeScript execution and scripting tool.

### 1.4 Database Technologies and ORM

*   **[PostgreSQL](https://www.postgresql.org/):** The primary relational database.
*   **[Drizzle ORM](https://orm.drizzle.team/):** The TypeScript ORM used to interact with the database.

## 2. Architectural Overview

The Autumn application follows a **monorepo architecture** with a clear separation of concerns between the server, shared library, and frontend. The high-level architecture pattern is a hybrid of **MVC (Model-View-Controller)** and a **service-oriented architecture**.

```mermaid
graph TD
    subgraph "User"
        A[User Browser]
    end

    subgraph "Autumn Infrastructure"
        B[Vite Frontend]
        C[Hono Server]
        D[PostgreSQL Database]
        E[BullMQ Worker]
    end

    subgraph "External Services"
        F[Stripe]
        G[Sentry]
        H[PostHog]
        I[Resend]
        J[Svix]
        K[Upstash]
        L[Supabase]
    end

    A -- HTTP Request --> B
    B -- API Call --> C
    C -- Database Query --> D
    C -- Job Enqueue --> E
    C -- API Call --> F
    C -- API Call --> G
    C -- API Call --> H
    C -- API Call --> I
    C -- API Call --> J
    C -- API Call --> K
    C -- API Call --> L
```

### 2.1 Directory Structure and Module Organization

```
.
├── server/         # Hono-based backend application
│   ├── src/
│   │   ├── honoMiddlewares/ # Custom middleware for Hono
│   │   ├── internal/        # Core business logic and services
│   │   ├── external/        # Third-party service integrations
│   │   ├── routers/         # Application routes
│   │   └── ...
│   └── package.json
├── shared/         # Shared code between server and frontend
│   ├── db/             # Drizzle ORM schema and relations
│   ├── models/         # Database model definitions
│   └── package.json
├── vite/           # Vite-based frontend application
│   ├── src/
│   │   ├── components/    # Reusable React components
│   │   ├── views/         # Application views
│   │   ├── hooks/         # Custom React hooks
│   │   └── ...
│   └── package.json
└── ...
```

### 2.2 Core Components and Their Responsibilities

*   **Server:**
    *   **Hono:** The web framework that handles HTTP requests and responses.
    *   **Drizzle ORM:** The ORM that provides a type-safe interface to the database.
    *   **Services:** The core business logic is encapsulated in services (e.g., `PaymentService`, `AuthService`).
    *   **Routers:** The routers define the API endpoints and map them to the appropriate services.
*   **Shared:**
    *   **Database Schema:** The `shared` library contains the Drizzle ORM schema, which is the single source of truth for the database structure.
    *   **Validation:** Zod schemas are used to validate data throughout the application.
*   **Frontend:**
    *   **Vite:** The build tool that bundles the frontend assets.
    *   **React:** The UI library for building the user interface.
    *   **React Router:** The routing library that handles client-side navigation.
    *   **SWR and Zustand:** The state management libraries for fetching and managing data.

### 2.3 Database Schema

```mermaid
erDiagram
    organizations {
        text id PK
        text slug
        text name
        text logo
        text default_currency
        jsonb stripe_config
        jsonb test_stripe_connect
        jsonb live_stripe_connect
    }

    products {
        text id PK
        text organization_id FK
        text name
        text description
    }

    prices {
        text id PK
        text product_id FK
        text type
        integer amount
        text currency
        text interval
    }

    features {
        text id PK
        text product_id FK
        text name
        text type
    }

    customers {
        text id PK
        text org_id FK
        text name
        text email
        text processor_id
    }

    customer_products {
        text id PK
        text customer_id FK
        text product_id FK
        text status
    }

    customer_entitlements {
        text id PK
        text customer_product_id FK
        text feature_id FK
        integer used
    }

    invoices {
        text id PK
        text customer_id FK
        integer amount
        text currency
        text status
    }

    users {
        text id PK
        text email
        text hashed_password
    }

    members {
        text user_id FK
        text org_id FK
        text role
    }

    invitations {
        text id PK
        text org_id FK
        text email
        text role
    }

    organizations ||--o{ products : "has"
    products ||--o{ prices : "has"
    products ||--o{ features : "has"
    organizations ||--o{ customers : "has"
    customers ||--o{ customer_products : "has"
    customer_products ||--o{ customer_entitlements : "has"
    customers ||--o{ invoices : "has"
    users ||--o{ members : "has"
    organizations ||--o{ members : "has"
    organizations ||--o{ invitations : "has"
```

### 2.4 Design Patterns

*   **Monorepo:** The codebase is organized as a monorepo, which allows for easy code sharing and a unified development experience.
*   **Service-Oriented Architecture (SOA):** The backend is structured as a collection of services, each responsible for a specific business domain.
*   **Middleware:** Hono middleware is used to handle cross-cutting concerns such as authentication, logging, and error handling.
*   **Dependency Injection:** The application uses a form of dependency injection by passing services and other dependencies to the routers and middleware.

## 3. Entry Points Analysis

### 3.1 Main Application Entry Points

*   **Server:** `server/src/index.ts` is the main entry point for the backend application.
*   **Frontend:** `vite/src/main.tsx` is the main entry point for the frontend application.

### 3.2 Bootstrapping/Initialization Process

*   **Server:** The `server/src/index.ts` file creates a new Hono application, applies middleware, and starts the server.
*   **Frontend:** The `vite/src/main.tsx` file renders the root React component and mounts it to the DOM.

### 3.3 Request/Response Flow (Web Applications)

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Server
    participant Middleware
    participant Service
    participant Database

    User->>Frontend: Makes a request
    Frontend->>Server: Sends API call
    Server->>Middleware: Executes middleware (auth, logging, etc.)
    Middleware->>Service: Forwards request to the appropriate service
    Service->>Database: Queries the database
    Database-->>Service: Returns data
    Service-->>Server: Returns response
    Server-->>Frontend: Sends response to frontend
    Frontend-->>User: Renders the response
```

### 3.4 Background Processes or Scheduled Jobs

*   **BullMQ:** The application uses BullMQ for background jobs, which are processed by a separate worker process started from `server/src/workers.ts`.
*   **Cron Jobs:** The application has a cron job that runs periodically to perform tasks such as sending summary emails. The cron job is started from `server/src/cron.ts`.

## 4. Testing Infrastructure

### 4.1 Testing Frameworks in Use

*   **[Bun Test](https://bun.sh/docs/test/writing):** A fast and modern testing framework built into Bun.
*   **[Chai](https://www.chaijs.com/):** An assertion library for Node.js and the browser.
*   **[Mocha](https://mochajs.org/):** A feature-rich JavaScript test framework.
*   **[Puppeteer](https://pptr.dev/):** A Node.js library for controlling a headless Chrome browser.

### 4.2 Test Directory Structure

*   **Server:** Tests for the server are located in the `server/tests` directory.
*   **Shared:** There are no dedicated tests for the shared library, as it is tested implicitly by the server and frontend tests.
*   **Frontend:** There are no dedicated tests for the frontend in the provided codebase.

### 4.3 Types of Tests Implemented

*   **Unit Tests:** There are some unit tests for individual functions and services.
*   **Integration Tests:** The majority of the tests are integration tests that test the interaction between different services and the database.
*   **End-to-End (E2E) Tests:** There are some E2E tests that use Puppeteer to test the application from the user's perspective.

### 4.4 CI/CD Integration for Testing

The codebase includes a `docker-compose.ci.yml` file, which suggests that the application is tested in a CI/CD environment using Docker.

### 4.5 Test Coverage Reporting

There is no configuration for test coverage reporting in the provided codebase.

## 5. Dependencies and Integration

### 5.1 External Service Integrations

*   **[Stripe](https://stripe.com/):** For payment processing.
*   **[Sentry](https://sentry.io/):** For error tracking and monitoring.
*   **[PostHog](https://posthog.com/):** For product analytics.
*   **[Resend](https://resend.com/):** For sending emails.
*   **[Svix](https://www.svix.com/):** For sending webhooks.
*   **[Upstash](https://upstash.com/):** For Redis and serverless functions.
*   **[Supabase](https://supabase.com/):** For authentication and database services.

### 5.2 API Contracts

The API contracts are not explicitly defined in a separate file, but they can be inferred from the Zod schemas in the `shared` library and the Hono routers in the `server` directory.

### 5.3 Third-Party Service Dependencies

The application has a number of third-party service dependencies, which are listed in the `package.json` files. These dependencies are essential for the application to function correctly.
