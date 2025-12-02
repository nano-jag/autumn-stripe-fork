# User Authentication Flow

This document provides a detailed analysis of the user authentication flow in the Autumn application. It covers the frontend components, backend implementation, system flow, and security considerations.

## 1. Frontend Components

The frontend authentication flow is handled by a set of React components located in the `vite/src/views/auth` directory. The main component is `SignIn.tsx`, which orchestrates the different authentication methods.

### 1.1 Authentication Views

*   **`vite/src/views/auth/SignIn.tsx`**: The main sign-in page that allows users to sign in with Google or email.
*   **`vite/src/views/auth/components/OTPSignIn.tsx`**: A component that handles the one-time password (OTP) verification.
*   **`vite/src/views/auth/components/PasswordSignIn.tsx`**: A component that handles the password verification.
*   **`vite/src/views/auth/AcceptInvitation.tsx`**: A page that allows users to accept an invitation to an organization.

### 1.2 Event Handling and State Management

*   **State Management:** The `SignIn.tsx` component uses the `useState` hook to manage the state of the authentication flow, including the email address, whether the OTP has been sent, and loading states.
*   **Event Handling:** The `handleEmailSignIn` and `handleGoogleSignIn` functions are responsible for handling the form submissions and initiating the authentication process.
*   **Error Handling:** The `toast` library is used to display error messages to the user.

## 2. Backend Implementation

The backend authentication logic is handled by the `better-auth` library, which is configured in the `server/src/utils/auth.ts` file.

### 2.1 API Routes

The authentication API routes are defined in `server/src/init.ts`:

```typescript
app.all("/api/auth/*", toNodeHandler(auth));
```

This line of code tells us that all requests to `/api/auth/*` are handled by the `auth` object from `better-auth`.

### 2.2 Key Route Handlers

The `better-auth` library provides a set of pre-built route handlers for different authentication methods. The key handlers are:

*   **`/api/auth/email/otp`**: Handles the sending and verification of one-time passwords.
*   **`/api/auth/google`**: Handles the Google OAuth flow.
*   **`/api/auth/session`**: Handles session management, including creating and validating sessions.

## 3. System Flow

### 3.1 Email + OTP Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Enters email and clicks "Continue with Email"
    Frontend->>Backend: POST /api/auth/email/otp (send OTP)
    Backend->>Database: Generates and stores OTP
    Backend->>User: Sends OTP via email
    User->>Frontend: Enters OTP
    Frontend->>Backend: POST /api/auth/email/otp (verify OTP)
    Backend->>Database: Verifies OTP
    Backend->>Frontend: Returns session token
    Frontend->>User: Redirects to dashboard
```

### 3.2 Google OAuth Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant Google
    participant Database

    User->>Frontend: Clicks "Continue with Google"
    Frontend->>Backend: GET /api/auth/google
    Backend->>Google: Redirects user to Google for authentication
    Google-->>User: Redirects user back to the application with an authorization code
    User->>Backend: GET /api/auth/callback/google
    Backend->>Google: Exchanges authorization code for an access token
    Google-->>Backend: Returns access token
    Backend->>Google: Fetches user profile
    Google-->>Backend: Returns user profile
    Backend->>Database: Creates or updates user
    Backend->>Frontend: Returns session token
    Frontend->>User: Redirects to dashboard
```

## 4. Security Considerations

### 4.1 Sensitive Data Handling

*   **Passwords:** Passwords are not directly stored in the database. The `better-auth` library handles password hashing and verification.
*   **Session Tokens:** Session tokens are used to authenticate users after they have signed in. These tokens are stored in the database and are associated with a user.

### 4.2 Session Management

The `better-auth` library handles session management. Sessions are created after a successful authentication and are validated on subsequent requests.
