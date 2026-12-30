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
The system SHALL prevent unauthenticated users from viewing or modifying any financial data and SHALL restrict each authenticated user strictly to their own records, while keeping public entry routes (`/`, `/login`, and `/signup`) accessible without authentication.

#### Scenario: Unauthenticated access attempt
- **WHEN** an unauthenticated user navigates directly to a protected application route (`/dashboard`, `/transacoes`, `/dividas`, `/patrimonio`, or `/calendario`)
- **THEN** the system redirects the user to the login screen

#### Scenario: Cross-user data isolation
- **WHEN** an authenticated user queries or mutates financial records
- **THEN** the system only returns and modifies records owned by that user
