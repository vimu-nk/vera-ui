---

"@vera-ui/react": minor
"@vera-ui/tokens": minor
---

- The Bulk Action Bar takes the place of the Table Toolbar while rows are chosen, so no row moves and it stays in view at the top. On phones it is still at the bottom. If people export chosen rows, put an `ExportMenu` in the bar too, because the one in the toolbar is covered.
- Copying says so: the copy button of the Bulk Action Bar and the Export Menu show how many rows were copied, or that it failed, and the rows flash.
- Status labels (Lozenge) are stronger in light mode.
- The tokens `bulk.count-background` and `bulk.radius` are gone, because the number of chosen rows has no box anymore.
