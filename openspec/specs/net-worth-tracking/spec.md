# net-worth-tracking Specification

## Purpose

Permite acompanhar manualmente ativos e investimentos, registrar snapshots de saldo e aportes, e visualizar a evolução patrimonial ao longo do tempo por meio de gráficos.

## Requirements

### Requirement: Manage net worth assets
The system SHALL allow users to create, edit, and archive or delete asset/investment entries with name, asset class (e.g., fixed income, stocks, crypto, cash/reserve, real estate), and optional notes.

#### Scenario: Register a new investment asset
- **WHEN** a user adds an asset named "Tesouro Selic" under the fixed income class
- **THEN** the system saves the asset and makes it available for recording balance snapshots and contributions

### Requirement: Record manual balance snapshots and contributions
The system SHALL allow users to record dated manual entries for an asset specifying its total balance at that date and an optional contribution amount, and SHALL update existing snapshots if edited.

#### Scenario: Record a monthly balance snapshot
- **WHEN** a user logs a snapshot for "Tesouro Selic" on 2027-01-31 with balance R$ 10.500,00 and contribution R$ 500,00
- **THEN** the system saves the snapshot and recalculates the total net worth for that date

#### Scenario: Reject negative values
- **WHEN** a user submits a snapshot with a negative balance or negative contribution
- **THEN** the system rejects the entry with a validation error

### Requirement: Visualize net worth and investment evolution
The system SHALL display the current total net worth (sum of each active asset's latest recorded balance), breakdown by asset class, and a chronological chart showing total net worth evolution across recorded dates with selectable time ranges (e.g., 3 months, 6 months, 12 months, all time).

#### Scenario: View net worth evolution chart
- **WHEN** a user has snapshots recorded across multiple months and opens the Net Worth view
- **THEN** the system renders a time-series chart showing the total portfolio value per period and highlights the variation versus the previous recorded period

#### Scenario: Empty state for new user
- **WHEN** a user has no recorded asset snapshots yet
- **THEN** the system displays an informative empty state prompting them to register their first asset and balance
