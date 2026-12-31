# user-auth Specification

## Purpose

Garante acesso privado e autenticado ao MonitorFinanceiro para que os dados financeiros de cada usuário permaneçam isolados e sincronizados com segurança entre computador e celular.

## Requirements

### Requirement: User account authentication
The system SHALL allow users to sign up, sign in, and sign out using email and password, persisting the authenticated session across page reloads and devices.

#### Scenario: Successful sign up and sign in
- **WHEN** a user submits a valid email and password on the sign-up or login form
- **THEN** the system authenticates the user and redirects them to `/dashboard`

#### Scenario: Invalid credentials rejected
- **WHEN** a user submits an incorrect email or password on the login form
- **THEN** the system denies access and displays a clear error message without exposing account existence details

#### Scenario: Sign out clears session
- **WHEN** an authenticated user triggers sign out
- **THEN** the system ends the active session and redirects to the login screen

### Requirement: Protected routes and data isolation
The system SHALL prevent unauthenticated users from viewing or modifying any financial data and SHALL restrict each authenticated user strictly to their own records, while keeping public entry routes (`/`, `/login`, `/signup`, `/esqueci-senha`, and `/auth/callback`) accessible without authentication and keeping `/redefinir-senha` accessible to users with an active recovery session without redirecting them away to `/dashboard`.

#### Scenario: Unauthenticated access attempt
- **WHEN** an unauthenticated user navigates directly to a protected application route (`/dashboard`, `/transacoes`, `/dividas`, `/patrimonio`, or `/calendario`)
- **THEN** the system redirects the user to the login screen

#### Scenario: Unauthenticated access to password reset page
- **WHEN** an unauthenticated user navigates directly to `/redefinir-senha`
- **THEN** the system redirects the user to `/login`

#### Scenario: Cross-user data isolation
- **WHEN** an authenticated user queries or mutates financial records
- **THEN** the system only returns and modifies records owned by that user

### Requirement: Password reset request
The system SHALL allow users to request a password reset link by submitting their email address on `/esqueci-senha`, displaying a neutral confirmation message without disclosing whether the email is registered.

#### Scenario: Valid email submitted for password reset
- **WHEN** a user submits a valid email address on `/esqueci-senha`
- **THEN** the system triggers a password recovery email and displays a neutral confirmation notice without revealing account existence

#### Scenario: Invalid email format rejected
- **WHEN** a user submits an empty or malformed email address on `/esqueci-senha`
- **THEN** the system rejects the submission and displays a field validation error

### Requirement: Password recovery callback and update
The system SHALL exchange a valid recovery code on `/auth/callback` into an authenticated session, redirect the user to `/redefinir-senha`, and allow setting a new password that meets minimum strength and confirmation rules.

#### Scenario: Valid recovery link opens password update form
- **WHEN** a user opens `/auth/callback` with a valid recovery `code` and `next=/redefinir-senha`
- **THEN** the system establishes the session and redirects the user to `/redefinir-senha`

#### Scenario: Invalid or expired recovery link rejected
- **WHEN** a user opens `/auth/callback` with a missing, invalid, or expired `code`
- **THEN** the system redirects the user to `/esqueci-senha` with a clear error message

#### Scenario: Successful password update
- **WHEN** an authenticated user on `/redefinir-senha` submits a valid new password and matching confirmation
- **THEN** the system updates the user's password and redirects them to `/dashboard`

#### Scenario: Password mismatch or weak password rejected
- **WHEN** a user on `/redefinir-senha` submits a password shorter than 6 characters or a confirmation that does not match
- **THEN** the system rejects the submission and displays a field validation error
