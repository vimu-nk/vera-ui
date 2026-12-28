---

## "@vera-ui/react": minor

- Select knows the type of its values, and `value` is a list only with `multiple`. TypeScript now refuses a state that can hold both one value and a list.
- One-Time Code shows whether the code is being checked, accepted or wrong with `status`, takes `autoFocus`, and fits narrow phones.
- Fieldset takes `size="field"`, `optional` and `optionalText`.
- Date Picker and Time Input give `null` while the typed text can't be used, instead of the last good value.
- Date Picker and Time Input fill the width they are given. The two boxes of Date Time Picker have names of their own for screen readers.
- File Upload draws rows of your own with `renderFile`.
- A file limit set in steps of 1024 reads the same as in your hint: `25 * 1024 * 1024` is "25 MB". `formatBytes` takes the limit as its second value.
