# debt-payoff Specification

## Purpose

Controla dívidas parceladas com prazo definido e calcula automaticamente a data prevista de quitação, os meses restantes e o saldo devedor individual e consolidado.

## Requirements

### Requirement: Manage installment debts
The system SHALL allow users to create, edit, and delete installment debts with name/description, category, installment amount (positive), total number of installments, first due date, and optional initial count of already-paid installments.

#### Scenario: Create an installment debt
- **WHEN** a user registers a debt with R$ 400,00 per month, 12 total installments, first due date 2027-01-15, and 2 installments already paid
- **THEN** the system generates the 12-installment schedule, marks the first 2 as paid, leaves 10 remaining, and computes an outstanding balance of R$ 4.000,00

#### Scenario: Reject invalid debt definition
- **WHEN** a user submits a debt with zero or negative installment amount, total installments less than 1, or paid installments greater than total installments
- **THEN** the system rejects the submission and explains which field is invalid

### Requirement: Track installment payments
The system SHALL allow users to mark individual debt installments as paid or revert them to pending, keeping outstanding balance and remaining installment counts synchronized.

#### Scenario: Mark next installment as paid
- **WHEN** a user marks a pending installment as paid
- **THEN** the system updates the installment status, decreases the remaining balance by the installment amount, and updates the completion progress bar

#### Scenario: Complete final installment
- **WHEN** a user marks the last remaining pending installment of a debt as paid
- **THEN** the system shows the debt status as paid off (`Quitada`) with R$ 0,00 remaining balance

### Requirement: Debt payoff projection
The system SHALL calculate and display for each active debt and across all active debts combined: remaining installment count, remaining balance, estimated payoff month/date (based on the latest pending installment due date), and total monthly debt commitment.

#### Scenario: Multiple active debts payoff date
- **WHEN** a user has Debt A ending in 2027-06 and Debt B ending in 2028-02
- **THEN** the system displays each debt's individual payoff month and displays 2028-02 as the overall debt-free date

#### Scenario: No active debts
- **WHEN** a user has no pending installments across all debts
- **THEN** the system displays a debt-free state indicating zero outstanding debt
