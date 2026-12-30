# mobile-pwa Specification

## Purpose

Garante uma experiência de uso fluida tanto no computador quanto no celular, permitindo instalar o MonitorFinanceiro como Progressive Web App (PWA) com sincronização de dados na nuvem.

## Requirements

### Requirement: Responsive mobile-first layout
The system SHALL adapt navigation, forms, tables/lists, charts, and the calendar view to remain legible and operable on small mobile viewports (starting at 360px width) as well as desktop screens without horizontal page overflow.

#### Scenario: Mobile navigation
- **WHEN** a user accesses the app on a mobile viewport (< 768px)
- **THEN** the system renders a thumb-friendly bottom navigation bar providing direct access to Dashboard, Transactions, Debts, Net Worth, and Calendar

#### Scenario: Desktop navigation
- **WHEN** a user accesses the app on a desktop viewport (>= 768px)
- **THEN** the system renders a sidebar navigation layout with clear access to all main views

### Requirement: Installable Progressive Web App
The system SHALL provide a valid web app manifest (name, short name, start URL, display mode `standalone`, theme/background colors, and icons) and appropriate mobile viewport/meta tags so users can install the app to their phone home screen.

#### Scenario: Web app manifest available
- **WHEN** a mobile browser loads the application
- **THEN** the system serves a valid manifest allowing the app to be installed and launched in standalone mode without browser chrome

### Requirement: Cross-device cloud synchronization
The system SHALL persist all user mutations to the remote database so data created or edited on one device is available upon load or refresh on another authenticated device.

#### Scenario: Entry recorded on mobile visible on desktop
- **WHEN** a user records an expense on their phone while authenticated
- **THEN** the expense appears on their desktop session after loading or refreshing the corresponding view
