# Spec Delta

## MODIFIED Requirements

### Requirement: Filter calendar events by type
The system SHALL allow users to filter the calendar view by event type (income — including recurring income, one-time expenses, recurring expenses, debt installments).

#### Scenario: Filter to show only debt installments
- **WHEN** a user disables all filters except debt installments
- **THEN** the calendar grid and daily summary display only debt installment due dates

#### Scenario: Display projected recurring income on default due day
- **WHEN** a user views a future month in the calendar with an active recurring income whose default due day is 5 and no linked transaction yet
- **THEN** the calendar displays the projected recurring income on day 5 as an inflow event
