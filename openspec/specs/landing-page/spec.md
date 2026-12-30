# landing-page Specification

## Purpose

Apresenta o MonitorFinanceiro na rota inicial pública (`/`) como uma landing page enxuta voltada para recrutadores, destacando o problema resolvido, as funcionalidades, a arquitetura técnica e os links do autor.

## Requirements

### Requirement: Public recruiter-facing landing page
The system SHALL serve a public landing page at `/` accessible without authentication, presenting the project value proposition, core feature highlights, technical stack/architecture summary, author profile/contact links, and clear calls to action to sign in or create an account.

#### Scenario: Unauthenticated visitor opens home route
- **WHEN** an unauthenticated visitor navigates to `/`
- **THEN** the system renders the landing page with hero section, feature highlights (cashflow, debt payoff projection, net worth evolution, financial calendar, mobile PWA), stack/architecture summary, author section, and CTAs linking to `/login` and `/signup`

#### Scenario: Authenticated user opens home route
- **WHEN** an authenticated user navigates to `/`
- **THEN** the system still renders the landing page and replaces or supplements the primary auth CTA with a button navigating to `/dashboard`

### Requirement: Configurable author and repository metadata
The system SHALL source the author's display name, role, bio, GitHub URL, LinkedIn URL, portfolio/email contact, and repository URL from a single centralized configuration module so recruiters see accurate links and the owner can update placeholders without modifying page markup.

#### Scenario: Render configured author links
- **WHEN** the landing page displays the author/recruiter information section
- **THEN** it renders the configured name, role, bio, and external links (opening safely in a new tab where appropriate) strictly from the centralized site configuration

#### Scenario: Omit empty optional links
- **WHEN** an optional external link (such as portfolio or email) is omitted or empty in the configuration
- **THEN** the system omits that link cleanly instead of rendering a broken anchor

### Requirement: Responsive landing page layout
The system SHALL keep the landing page legible, structured, and free of horizontal overflow on both mobile viewports (starting at 360px width) and desktop screens.

#### Scenario: Mobile visitor views landing page
- **WHEN** a recruiter opens `/` on a mobile viewport (360px width)
- **THEN** sections stack vertically with legible typography, accessible tap targets, and no horizontal scrolling
