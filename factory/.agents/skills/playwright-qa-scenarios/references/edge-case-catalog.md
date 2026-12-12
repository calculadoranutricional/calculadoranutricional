# Edge-Case Heuristics by Control Type

Use after the constraint matrix is populated. For each interactive control present in the UI, apply the matching heuristics. Keep cases that map to real constraints (confirmed in code, `DESIGN.md`, or `wiki-spec/`).

## Date / Date of Birth
- Empty / cleared state
- Invalid format (wrong separators, impossible calendar date like `31/02`)
- **Max bound:** tomorrow (invalid for birthdate), today (valid boundary)
- **Min bound:** below minimum age, exactly minimum age (valid boundary), above maximum age
- Timezone shift safety (local date vs UTC ISO string)

## Text / Names / Slugs
- Empty, whitespace-only strings
- Min/max length: below min, exact min, exact max, above max
- Leading and trailing whitespace trim
- Special characters, emoji inputs, and script tag injection inertness (rendered as text, no execution)

## Numbers / Quantities / Currency
- Empty or non-numeric characters
- Min/max/step values: below min, exact min, exact max, above max
- Floating point precision (too many decimals)
- Negative numbers or zero when disallowed
- Large numbers (bounds checking against overflow or NaN)

## Select / Radio / Checkbox
- None selected (if required)
- Default option vs explicit change
- Disabled options cannot be clicked
- Form submit with valid option updates application state

## Modals & Dialogs
- Opening sets focus inside dialog
- Backdrop click or Escape key closes dialog cleanly
- Background marked `inert` while dialog is modal
- Closing restores focus to the triggering button

## Lists / Tables / Filters
- Empty state message rendered when 0 results
- Search filtering updates item count dynamically
- Clear filter restores full list
- Pagination / infinite scroll boundary limits

## Permissions & Sessions
- Unauthenticated access redirects or shows login prompt
- Insufficient permissions disables action or shows forbidden message
- Logout clears active session state and redirects safely
