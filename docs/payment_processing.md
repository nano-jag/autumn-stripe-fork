# Payment Processing

This document provides a detailed analysis of the payment processing flow in the Autumn application. It covers the payment flow, database models, and error handling patterns.

## 1. Payment Flow

The payment flow is initiated from the frontend when a user decides to purchase a plan. The flow involves the frontend, backend, and the Stripe payment gateway.

### 1.1 Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Stripe

    User->>Frontend: Clicks "Attach Plan"
    Frontend->>Backend: POST /v1/attach/preview
    Backend->>Frontend: Returns preview data
    Frontend->>User: Displays AttachModal with preview
    User->>Frontend: Clicks "Checkout"
    Frontend->>Backend: POST /v1/attach
    Backend->>Stripe: Creates Checkout Session
    Stripe->>Backend: Returns Checkout Session URL
    Backend->>Frontend: Returns Checkout Session URL
    Frontend->>User: Redirects to Stripe Checkout
    User->>Stripe: Enters payment details
    Stripe->>Backend: Sends `checkout.session.completed` webhook
    Backend->>Database: Updates payment status
```

### 1.2 Frontend

The payment flow is initiated from the `AttachModal` component (`vite/src/views/customers/customer/product/components/AttachModal.tsx`).

*   **`AttachButton.tsx`**: This component renders the button that opens the `AttachModal` and fetches the initial preview data from the `/v1/attach/preview` endpoint.

*   **`AttachModal.tsx`**: This component displays the details of the plan and provides the option to checkout. When the user clicks the checkout button, it calls the `handleAttachClicked` function, which in turn calls the `CusService.attach` method.

*   **`CusService.tsx`**: This service contains the `attach` method that sends a POST request to the `/v1/attach` endpoint.

### 1.3 Backend

The backend is responsible for creating the Stripe Checkout Session and handling the webhook events.

*   **`billingRouter.ts`**: This router defines the `/v1/attach` endpoint, which is handled by the `handleAttachV2` handler.

*   **`handleAttachV2.ts`**: This handler is responsible for creating the Stripe Checkout Session. It calls the `handleCreateCheckout` or `handleCreateInvoiceCheckout` function based on the checkout type.

*   **`handleCreateCheckout.ts`**: This function creates the Stripe Checkout Session using the Stripe API.

*   **Webhook Handling**: The backend exposes a webhook endpoint to receive events from Stripe. The `checkout.session.completed` event is used to update the payment status in the database.

## 2. Database Models

The database schema is defined using `drizzle-orm`. The relevant tables for payment processing are `customers`, `products`, `prices`, and `invoices`.

### 2.1 `customers`

This table stores information about the customers.

*   `internal_id`: Primary key.
*   `id`: Stripe customer ID.
*   `org_id`: Foreign key to the `organizations` table.
*   `env`: Environment (`live` or `test`).
*   `processor`: Stripe customer ID.
*   `processors`: Information about other payment processors.
*   `metadata`: Additional customer information.

### 2.2 `products`

This table stores information about the products or plans.

*   `internal_id`: Primary key.
*   `id`: Stripe product ID.
*   `org_id`: Foreign key to the `organizations` table.
*   `version`: Product version.
*   `group`: Group for related products.
*   `is_add_on`, `is_default`, `archived`: Flags for product management.
*   `processor`: Stripe product ID.

### 2.3 `prices`

This table stores information about the prices for the products.

*   `id`: Primary key (Stripe Price ID).
*   `internal_product_id`: Foreign key to the `products` table.
*   `config`: Pricing model configuration (`FixedPriceConfig` or `UsagePriceConfig`).
*   `billing_type`: Billing frequency (`one_time` or `recurring`).
*   `is_custom`: Flag for custom prices.
*   `entitlement_id`: Foreign key to the `entitlements` table.
*   `proration_config`: Proration configuration.

### 2.4 `invoices`

This table stores information about the invoices.

*   `id`: Primary key.
*   `internal_customer_id`: Foreign key to the `customers` table.
*   `stripe_id`: Stripe Invoice ID.
*   `status`: Invoice status (`draft`, `open`, `paid`).
*   `hosted_invoice_url`: URL to the Stripe-hosted invoice page.
*   `items`: Line items for the invoice.
*   `discounts`: Discounts for the invoice.

## 3. Error Handling

The payment flow includes robust error handling to ensure a smooth user experience. The main error handling logic is located in the `handleAttachErrors.ts` file.

### 3.1 `handleNonCheckoutErrors`

This function handles errors that occur when a checkout is not required. It checks for the following conditions:

*   **Invalid Request**: Throws an error if a publishable key is used to perform an action that requires a secret key.
*   **No Payment Method**: Throws an error if the customer does not have a payment method on file.

### 3.2 `handlePrepaidErrors`

This function handles errors related to prepaid plans. It validates the following conditions:

*   **Quantity**: Ensures that the `quantity` is a positive integer.
*   **Usage Limit**: Ensures that the requested `quantity` does not exceed the `usage_limit` of the feature.

### 3.3 `handleCustomPaymentMethodErrors`

This function handles errors related to custom payment methods. It checks for the following conditions:

*   **Custom Payment Method**: Throws an error if the customer is using a custom payment method and tries to use Stripe to manage their billing.

### 3.4 `handleAttachErrors`

This is the main function that orchestrates the error handling. It calls the other error handling functions based on the `AttachBranch`, which represents the type of action being performed (e.g., `Upgrade`, `Downgrade`, `NewVersion`). This ensures that the appropriate error handling is applied for each scenario.
