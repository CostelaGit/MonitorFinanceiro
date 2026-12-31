# financial-calendar Specification

## Purpose

Apresenta uma visão consolidada em calendário mensal para que o usuário visualize rapidamente quando receitas entram e quando despesas, contas recorrentes e parcelas de dívidas vencem.

## Requirements

### Requirement: Monthly calendar grid
The system SHALL render a monthly calendar grid showing all days of the selected month with previous/next month navigation and visual indicators on dates that contain financial events.

#### Scenario: Display events on calendar days
- **WHEN** a user opens the calendar for a month that has an income on day 5, a recurring rent on day 10, and a debt installment on day 15
- **THEN** the system shows distinct indicators on days 5, 10, and 15 representing income, recurring expense, and debt installment entries

#### Scenario: Navigate between months
- **WHEN** a user clicks the next or previous month control
- **THEN** the calendar updates to display the days and financial events (including projected recurring expenses and scheduled debt installments) of the new month

### Requirement: Daily event details
The system SHALL allow users to select any day in the calendar to view the full list of financial events occurring on that date along with the day's total inflows, total outflows, and net delta.

#### Scenario: Select a day with multiple events
- **WHEN** a user taps or clicks a day containing both an income and two expenses
- **THEN** the system displays all three entries with their type, description, amount, status, and the net daily total

#### Scenario: Select a day with no events
- **WHEN** a user selects a day with no scheduled or recorded entries
- **THEN** the system shows an empty daily summary with a shortcut to add a transaction on that date

### Requirement: Filter calendar events by type
The system SHALL allow users to filter the calendar view by event type (income — including recurring income, one-time expenses, recurring expenses, debt installments).

#### Scenario: Filter to show only debt installments
- **WHEN** a user disables all filters except debt installments
- **THEN** the calendar grid and daily summary display only debt installment due dates

#### Scenario: Display projected recurring income on default due day
- **WHEN** a user views a future month in the calendar with an active recurring income whose default due day is 5 and no linked transaction yet
- **THEN** the calendar displays the projected recurring income on day 5 as an inflow event
