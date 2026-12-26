---
"@vera-ui/react": patch
"@vera-ui/phone": patch
---

- `words` on `FormatProvider` changes or translates every word inside data tables, Pagination and the phone parts. `englishWords` from `@vera-ui/react/words` has all of them.
- Pagination has buttons to the first and the last page and a box to type a page number in, once there are more than seven pages. Turn them off with `firstLast={false}` and `pageBox={false}`.
- Country Picker, Phone Input and Phone Verification show flags with `mark="flag"` or `mark="both"`. The flags are downloaded only then.
- The country button of Phone Input keeps to the round corners of its box, and Phone Verification puts the cursor back after a wrong code, also on a slow computer.
