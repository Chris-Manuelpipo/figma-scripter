# figma.json

The only configuration file. `build` reads all of it and reports every mistake at once.

| Key | What it is |
|---|---|
| `file` | Name of the Figma file, repeated at the top of every script so that nobody runs it in the wrong one |
| `locale` | `en` or `fr`: names of the collections, messages, and French typography (no-break spaces) |
| `pages` | The **component page first**, then the pages of screens |
| `maxPages` | Pages allowed by the plan. 3 by default (free plan), `0` for no limit |
| `screens` | `{ "Phone": { "width": 390, "height": 844 } }`, one entry per page of screens |
| `cssPrefix` | Prefix of the CSS names written on the variables (`--app-…`), to read them in Dev Mode |
| `tokens` | See below |
| `roles` | Which colour and text style the helpers use by default (`text`, `muted`, `page`, `surface`, `border`, `accent`, `title`, `heading`, `body`, `small`, `strong`, `caption`) |
| `contrast` | `["Text/Main", "Surface/Page", 4.5]`: text, background, minimum |
| `icons` | Names of the files of `icons/`, filled in by the `icons` command |
| `steps` | `{ "id", "title", "builtin"?, "status"? }` in the order in which they run |
| `links` | Rules of the prototype links |
| `names`, `scopes` | Optional: other names for the collections, other name groups for the colour pickers |

## tokens

```json
"tokens": {
  "palette": { "Blue/700": "#1d4fa3", "Ink/Veil": "#14213d8c" },
  "colors":  { "Surface/Action": ["Blue/700", "The main button: one per screen."] },
  "radius":  { "Medium": 12, "Full": 999 },
  "space":   [4, 8, 12, 16, 24, 32],
  "height":  { "Button": 44, "Field": 48 },
  "fonts":   { "title": "Outfit", "body": "Figtree" },
  "text":    { "Title/Screen": { "font": "title", "weight": "Bold", "size": 28, "line": 34, "tracking": -2, "use": "Title of a screen.", "sample": "Good evening" } },
  "shadows": { "Shadow/Card": { "use": "Cards.", "layers": [{ "y": 1, "blur": 3, "color": "Ink/900", "alpha": 0.08 }] } }
}
```

- `colors` point to the palette and carry the sentence shown on the board. Name them `Group/Role`. The
  group decides where Figma offers the colour: `Text/…` on texts and icons, `Surface/…` on fills,
  `Border/…` on strokes.
- Figma refuses `.`, `{`, `}` and `$` in names.
- Weights: Regular, Medium, SemiBold, Bold, ExtraBold. `tracking` is a percentage.
- Use fonts that Figma has: every Google Fonts family works on all plans. The script looks up the exact
  style name by itself (« SemiBold », « Semi Bold », « 24pt Bold »).

## Icons

`node $S icons <set> <name…>` downloads from [Lucide](https://lucide.dev) (ISC licence) or
[Phosphor](https://phosphoricons.com) (MIT): `lucide`, `phosphor`, `phosphor-fill`, `phosphor-bold`,
`phosphor-light`, `phosphor-thin`. Any other SVG works once copied into `icons/` and listed, as long as it
is made of plain shapes with one colour. Use one set for the whole product.

## links

```json
"links": {
  "menuLayers": ["tab bar", "side menu"],
  "menus":   { "C": { "Catalogue": "C1", "My loans": "C3" } },
  "actions": { "C1": { "The Lighthouse Keeper": "C2" }, "C2": { "Borrow this book": "C2b", "#back": "C1" } },
  "back":    ["Cancel"],
  "flows":   { "Member": "C1" }
}
```

- `menus`: for each role letter, text of the menu entry → code of the screen. Only looked for inside the
  layers named in `menuLayers`.
- `actions`: for each screen, text → code. The rules of `C2` also hold on its states. `#back` aims at a
  layer by its **name**, for a button that has no text.
- `back`: texts that lead from a state (`C2b`) to its base screen (`C2`).
- `flows`: starting points of the prototype.

The link goes on the layer that has the same name as its text (a whole card, a menu row), or else on the
component instance that holds the text. A button nested in another component, like the two buttons of a
dialog, gets a transparent zone named `link: …` above it: if you move the button, move its zone too. Links only work inside one page: this is a limit of Figma.
