# @vera-ui/phone

## 0.1.1

### Patch Changes

- 1547df7: - `words` on `FormatProvider` changes or translates every word inside data tables, Pagination and the phone parts. `englishWords` from `@vera-ui/react/words` has all of them.
  - Pagination has buttons to the first and the last page and a box to type a page number in, once there are more than seven pages. Turn them off with `firstLast={false}` and `pageBox={false}`.
  - Country Picker, Phone Input and Phone Verification show flags with `mark="flag"` or `mark="both"`. The flags are downloaded only then.
  - The country button of Phone Input keeps to the round corners of its box, and Phone Verification puts the cursor back after a wrong code, also on a slow computer.
- Updated dependencies [1547df7]
  - @vera-ui/react@0.1.1

## 0.1.0

### Minor Changes

- 89d4b20: The first release. Names can still change until 1.0, and when one does, this file says what to replace.

### Patch Changes

- Updated dependencies [89d4b20]
  - @vera-ui/react@0.1.0
