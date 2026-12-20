# What Figma refuses, and what it does in silence

The helpers already avoid most of this. It matters when you call the Figma API directly or read an error.

## Errors

| Message or symptom | Cause and remedy |
|---|---|
| Cannot write to node with unloaded font | A text was changed before its font was loaded. Use `T`, `text`, `changeText` |
| Font not found | The style is named differently (« Semi Bold »). Set the family and weight in `figma.json`, the helper searches the variants |
| Layers land on the wrong page | `openPage` must come before creating anything |
| Property link refused on an instance sublayer | `findOne` walked into a nested instance. Use `bind(variant, name, …)` |
| FILL can only be set on children of auto-layout frames | Set it after the append: `addFill` |
| Reaction destination refused | The target is on another page. A prototype link stays inside one page |
| The 4th page is refused | Free plan: three pages per file, and one mode per variable collection, so no dark mode by modes |
| `.` `{` `}` `$` refused | Characters that are not allowed in variable names |
| Scripter opens on a connection error | Its window is loaded from `scripter.rsms.me` (GitHub Pages) and the network of the person cannot reach it: another network or a VPN |

## Silent surprises

- **A TEXT property has one default value for the whole set.** If the variants must show different texts
  (« Empty », « Error »), each needs its own property, or they all show the last one.
- **Linking an icon to a property resets its colours** to those of the main component. Call `tint` after
  `bind`. Setting the same colour as before the link does nothing: `tint` goes through another colour first.
- **Swapping an icon keeps the colour shape by shape, and only if the layer names match.** Two icons with a
  different number of shapes end up half coloured. This is why outline icons are merged into one path
  called `shape`: do not split or rename it. `use` and `set` also put the colour back.
- **Two-tone icons** carry an opacity on one shape that does not survive a swap with a one-tone icon. Use
  one style of icons.
- **A clipped frame cuts the shadows** of its children. Only screens and tables clip.
- **Children can cover the border** of their parent: in a table with a border, leave the header row
  without fill, or inset it.
- **Styles are assigned in two ways** depending on how the plugin opens the document. `T` and `shadow` try
  one, then the other.
- **A property exposed by a nested instance** only exists once the instance is inside the component.
- **A component cannot be a tab bar whose tabs have their own links**: reactions on the inside of an
  instance cannot be set reliably by script. Build the bar as a plain frame that holds one instance per
  tab; each screen then has its own links.
- **A section does not grow** with its content. `section` takes care of it at the end of the step.
- **Text that hugs its words never wraps.** In a narrow column use `text`, not `T`.

## Limits of the fake Figma

It checks the structure, the order of the calls, the fonts, the property links, the auto layout and the
rollback. It does not know:

- the exact width of the texts: it is estimated, so a label that just fits may wrap in Figma;
- the fonts that are really installed, or the plan of the person;
- the whole API: `test` lists the properties it does not know. Check those in the
  [Plugin API documentation](https://developers.figma.com/docs/plugins/api/api-reference/) before going on.
