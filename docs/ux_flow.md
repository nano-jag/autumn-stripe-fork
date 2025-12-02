# UX Flow and Information Architecture

This document outlines the user experience (UX) flow and information architecture for Autumn, from the perspective of our two primary user personas: the **Developer** and the **Product Manager**.

---

## High-Level Information Architecture

The application is divided into two main parts: the **Vite-based Frontend (Dashboard)** and the **Hono-based Backend (API)**.

```mermaid
graph TD
    A[End User] --> B{Interaction Channel};
    B --> C[Vite Frontend (Dashboard)];
    B --> D[User's Application];
    C --> E[Hono Backend (API)];
    D --> E;

    subgraph Autumn Platform
        C
        E
    end

    subgraph User's Environment
        D
    end
```

---

## Persona 1: The Developer

The developer's primary goal is to integrate Autumn's billing logic into their application with minimal effort. Their journey is API-centric.

### Developer User Flow

```mermaid
flowchart TD
    A[Start: Signs Up on Autumn Dashboard] --> B{Has Stripe Account?};
    B -- No --> C[Connects Stripe Account];
    B -- Yes --> D;
    C --> D[Copies API Keys from Dashboard];
    D --> E[Installs Autumn SDK (`npm install autumn-js`)];
    E --> F[Integrates `/track` endpoint in their app to meter usage];
    E --> G[Integrates `/check` endpoint to gate features];
    E --> H[Integrates `/attach` endpoint for checkout];
    F --> I{Usage Recorded};
    G --> J{Access Granted/Denied};
    H --> K{Checkout Session Created};
    I & J & K --> L[End: Billing logic is live in their application];
```

### Key Touchpoints for the Developer

*   **Dashboard (`/developer`):** The primary hub for getting API keys, viewing API logs, and managing environment settings.
*   **User's Application Codebase:** Where the developer spends most of their time, integrating the Autumn SDK.
*   **Documentation:** A critical resource for understanding the API and its capabilities.

---

## Persona 2: The Product Manager

The product manager's primary goal is to define and manage the company's pricing strategy. Their journey is dashboard-centric.

### Product Manager User Flow

```mermaid
flowchart TD
    A[Start: Logs In to Autumn Dashboard] --> B[Navigates to the "Products" Page];
    B --> C{Create or Modify?};
    C -- Create New --> D[Clicks "New Product"];
    C -- Modify Existing --> E[Selects an Existing Product to Edit];
    D --> F[Defines Product Details (Name, Type)];
    F --> G[Adds Features to the Product];
    G --> H{Configure Feature?};
    H -- Yes --> I[Sets Feature Type (Metered, Boolean) and Pricing];
    I --> G;
    H -- No --> J[Saves Product];
    E --> F;
    J --> K[Reviews Product on the Dashboard];
    K --> L[Notifies Development Team of New/Updated Product ID];
    L --> M[End: Pricing model is configured and ready for integration];
```

### Key Touchpoints for the Product Manager

*   **Dashboard (`/products`, `/features`):** The central workspace for creating, editing, and managing the organization's billing models.
*   **Dashboard (`/customers`):** Used to view customer data, subscriptions, and usage patterns.
*   **Dashboard (`/analytics`):** To monitor revenue, feature adoption, and other key business metrics.

## Navigation and Content Hierarchy (Dashboard)

This diagram outlines the primary navigation structure of the Autumn dashboard.

```mermaid
graph TD
    subgraph Main Navigation
        A(Dashboard) --> B(Customers);
        A --> C(Products);
        A --> D(Features);
        A --> E(Developer);
        A --> F(Settings);
    end

    subgraph Customers
        B --> B1(Customer List);
        B1 --> B2(Customer Detail View);
        B2 --> B3(Invoices);
        B2 --> B4(Subscriptions);
        B2 --> B5(Usage Analytics);
    end

    subgraph Products
        C --> C1(Product List);
        C1 --> C2(Product Editor);
        C2 --> C3(Feature Configuration);
    end

    subgraph Developer
        E --> E1(API Keys);
        E --> E2(API Logs);
        E --> E3(Webhooks);
    end
```
