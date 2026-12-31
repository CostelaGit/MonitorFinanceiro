# Spec Delta

## MODIFIED Requirements

### Requirement: Manage recurring monthly expenses
The system SHALL allow users to create, edit, pause/deactivate, and delete recurring monthly entries (both income and expenses, such as salary, rent, subscriptions, and utilities) with type (`income` or `expense`), description, amount, category, default due day of the month, and active status.

#### Scenario: Add a recurring expense
- **WHEN** a user creates an active recurring expense with due day 10 and monthly amount R$ 1.500,00
- **THEN** the system includes R$ 1.500,00 in the monthly expense commitment for the current and future months until paused or deleted

#### Scenario: Add a recurring income
- **WHEN** a user creates an active recurring income with default due day 5 and monthly amount R$ 5.000,00
- **THEN** the system includes R$ 5.000,00 in the monthly income projection for the current and future months until paused or deleted

#### Scenario: Pause a recurring expense
- **WHEN** a user deactivates an existing recurring item
- **THEN** the system stops projecting that item in future months while preserving prior recorded transactions

#### Scenario: Due day exceeds month length
- **WHEN** a recurring item has due day 31 and the user views February
- **THEN** the system projects the due date on the last valid day of that month (day 28 or 29)

#### Scenario: Override actual date in a specific month
- **WHEN** a user records or edits the linked transaction for a recurring item in a specific month with a different date (for example, day 3 instead of default day 5)
- **THEN** the system uses the recorded date and status for that month while keeping the default due day for future projected months

### Requirement: Monthly cashflow summary
The system SHALL display a monthly summary containing total income (one-time plus active recurring income), total expenses (one-time plus active recurring expenses and debt installments due in that month), and resulting net balance for any selected month.

#### Scenario: Switch selected month
- **WHEN** a user navigates from the current month to a previous or future month
- **THEN** the system updates the summary cards and transaction list to reflect only items belonging to the selected month

## ADDED Requirements

### Requirement: Create recurring item from transaction form
The system SHALL allow users to mark a new income or expense transaction as recurring monthly directly in the transaction creation form, specifying an editable default due day (pre-filled from the selected transaction date).

#### Scenario: Create recurring income with initial transaction settled
- **WHEN** a user creates an income transaction on day 3 with status `settled` and enables the recurring monthly option with default due day 5
- **THEN** the system creates the recurring income rule with `due_day = 5` and creates the linked initial transaction on day 3 with status `settled`, while projecting subsequent months on day 5 as `pending`
