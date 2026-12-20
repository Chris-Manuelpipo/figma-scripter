---
name: figma-scripter
description: Design complete mockups in Figma from any coding agent on a free Figma plan - design tokens as variables, text styles, components with variants, phone and desktop screens, prototype links. Writes and tests scripts that the person pastes into the free Scripter plugin, so it needs no paid seat, API key or MCP quota. Use whenever the user wants Figma mockups, wireframes, a UI kit, a design system or a clickable prototype, wants an existing app or HTML page redrawn in Figma, or when a Figma MCP server is missing, read-only or out of quota. Also known as maquettes Figma, maquette d'application, prototype cliquable.
license: MIT
compatibility: Needs Node.js 18 or later, and a person with a free Figma account to run the scripts. Chrome, Chromium or Edge is optional, for PNG previews.
---

# Figma mockups, drawn by scripts

You cannot open the person's Figma file. You write **steps**: small scripts that draw one part of the
mockups. A tool builds them, runs them in a fake Figma and shows you the result. Then the person pastes
each script into [Scripter](https://www.figma.com/community/plugin/757836922707087381), a free Figma
plugin, presses Run and sends you a screenshot.

If a Figma MCP server with write access works in this session, tell the person that it is the shorter
way and let them choose. Scripts remain the way that has no quota.

Talk to the person in their language. The texts on the screens follow the language of the product.

`S=<path to this skill>/scripts/figma-scripter.mjs` in the commands below.

## The order of the work

Each stage needs the answer to the one before. Do not draw forty screens on a direction nobody chose.

### 1. Agree on a direction

Skip this stage if the project already has a visual identity (a brand, a running app, CSS tokens): read
it and reuse it.

Otherwise make two or three **really different** proposals as one local HTML page, each showing the same
real screen of the product: different shapes, fonts, density and mood, not one layout in three colours.
The person picks one, or mixes them. Read [references/design-rules.md](references/design-rules.md) first.

### 2. List the screens

Write the inventory with the person before drawing: one line per screen with a code, a name, its states
and where its buttons lead. Codes are a role letter and a number: `C1 - Catalogue`, and `C1b - Catalogue,
no result` for a state. The states people forget: empty, loading, error, no permission, confirmation.

### 3. Set up the project

```bash
node $S init                         # creates design/figma/ ; --locale fr for French names and typography
node $S icons lucide search house    # or phosphor, phosphor-fill ; book=book-marked renames an icon
```

Fill in `design/figma/figma.json`: pages, screen sizes, palette, colours by role, fonts, text styles and
contrast pairs. Every key: [references/config.md](references/config.md).

### 4. Draw, one step at a time

| Step | Content |
|---|---|
| `1-foundations` | built in: pages, variables, styles, icons and their boards, all from `figma.json` |
| `2-components` | the shared components, with variants and properties; split it above about 8 components |
| `3-…`, `4-…` | the screens, one step per role or per flow, phone first when the product is used on phones |
| last | built in (`"builtin": "links"`): prototype links, from the `links` rules of `figma.json` |

Before writing a step, read [references/writing-steps.md](references/writing-steps.md) (the helpers and a
full model) and [references/figma-pitfalls.md](references/figma-pitfalls.md) (what Figma refuses, and
what it silently does wrong). Working example: `examples/city-library/` at the root of the repository.

### 5. Check before you hand over

```bash
node $S test               # failure + rollback, normal run, second run, layout problems
node $S check              # contrasts, and API names against the official Figma typings
node $S preview C1 --png   # then LOOK at the images; without a browser, read the SVG files
```

Never give the person a script that has not passed `test` and `check`. Look at the preview of every new
screen: the tests see overflows and missing layers, they do not see that a screen is ugly or empty.

Let the person look too. Start the viewer in the background and give them its address:

```bash
node $S view               # http://127.0.0.1:4680/ ; every page, the clickable prototype, redrawn when a step changes
```

It runs until it is stopped. The person can ask for changes on what they see there, before anything is pasted
in Figma: correcting a step that was not run yet is free. If a step breaks, the page keeps the last good
drawing and shows the error with its line. Stop it at the end of the work.

### 6. Hand over one script

Tell the person which file to paste (`design/figma/scripts/<step>.js`), what they should see, and ask for
a screenshot. `design/figma/README.md` explains Scripter to them, point to it the first time. Then
**wait**: the next step relies on this one existing in the real file.

- A screenshot comes back: compare it with your preview. Text widths are estimated, so look for wrapped
  or cut texts first.
- An error comes back: the script has already undone its work. Fix the step, build, test, and give it
  again. If the fake Figma accepted what the real one refused, write it down in the project's
  `design/figma/README.md` so that it does not happen twice.
- When a step has been run, set its `"status": "done"` in `figma.json` and build again.

## Rules that do not bend

- **The Figma file belongs to the person.** Never overwrite, move or delete what they made or changed by
  hand. A step that was already run is finished: a correction is a new step (`3b-…`) that changes only
  what is needed, with `change()` and `changeText()`.
- **Steps are the source.** Edit `steps/` and `figma.json`, never the files of `scripts/`.
- **Everything is found by name** in the file (variables, styles, components). Never write down a Figma id.
- **Colours, corners and spacing come from variables, texts from text styles.** If one is missing, add it
  to `figma.json` with the person's agreement, do not hard-code it.
- **Say what is verified.** A passing test means the fake Figma accepted it. Only the screenshot proves
  that the mockup exists.
- **Demo data is invented but believable**: no « Lorem ipsum », and no real person's name, phone or email.

The design rules apply by default. When the project has its own rules, the project wins.
