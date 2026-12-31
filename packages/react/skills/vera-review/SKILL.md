---
name: vera-review
description: Reviews screens that were made with Vera UI (@vera-ui/react) and lists what to repair, the worst first. Use it when somebody asks to review, check, critique or improve a page or component in an app that has @vera-ui/react, asks if it is ready or accessible, or says that it looks generic, crowded or unfinished. Not for building new screens, and not for reviewing the Vera UI library itself.
---

# Reviewing a Screen Made with Vera UI

`vera-check` finds made-up values. This review finds what a script can't see. It changes no files unless
the user asked for repairs too.

## 1. Prepare

1. Read all of `node_modules/@vera-ui/react/AGENTS.md`. In a monorepo it can be higher up. Its rules are the measure
   for this review, not your own taste. If it is missing, the version is older than 0.3.0: say so.
2. Settle what to review: what the user named, or else the screens that changed in git.
3. Read those files whole, with the components they use. A state can be handled one level up or down.
4. Run `npx vera-check` on them, and the app's own type check.
5. If you can open a browser, look at the screen in light, in dark, in compact and at 375 px, and use it
   with the keyboard alone.

## 2. Look, in This Order

1. **Does it fit the work?** Answer the four questions under "Composing a Page" for this screen. Does the
   first thing people want to know lead the page? Is one of the "Signs That It Was Copied" there?
2. **Can everybody use it?** Names for icon buttons and fields, the keyboard, focus, touch.
3. **Is it finished?** Each list, table and page in every state the rules name.
4. **Is it Vera?** Parts that were rebuilt although Vera has them, settings that don't exist, and money, dates or
   numbers formatted by hand. Look settings up in the `.d.ts` files before you call one wrong.
5. **Is it calm?** Filled buttons, boxes in boxes, color that says nothing. In dark, large areas that are white,
   pastel or bright glare: people look at them all day. In light, large areas that are nearly black weigh
   the page down.
   In fields: empty lines, uneven space, and text that hides behind an icon or a chip.
   Icons that stand higher or lower than the first line of their text, and chosen rows as strong as a button.
   Words in a chart with an outline, and lines that get lost over bars. Motion that people have to wait for:
   after a decision, the next thing comes in about half a second, with a word on what happened.
   Yellow where nothing is wrong. A long row of tools that all look the same.
   Problems hidden among things that are fine, or without the reason and since when.
   A bar or a menu that the app drew itself, and extra lines around the page: App Shell draws that frame.
6. **Does it speak well?** Titles, buttons, and messages for empty and wrong.
7. **Every `vera-ok`:** does it have a reason that a developer would give?

Parts that the app built itself are welcome. They are a finding only when Vera has the same part, or
when they break a rule.

## 3. Answer

Begin with one sentence: is the screen ready, and if not, what matters most. Then the list, the worst first:

> **1. Nobody can tell what the bin button does with a screen reader.** `src/pages/leave.tsx:42`
> The button has only an icon. Use `IconButton` with `label="Delete Request"`.

- Say what a person would notice, then where it is, then the repair. One finding for one cause, even when it
  shows in ten places.
- Keep a broken rule apart from a suggestion. Put suggestions last, three at most.
- Report only what you saw in the code or on the screen. If you aren't sure, say how to find out.
- A good screen gets a short answer. Don't look for problems to fill a list.
- End with what you could not check.
