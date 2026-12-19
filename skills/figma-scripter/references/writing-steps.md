# Writing a step

A step is `steps/<id>.js`: plain JavaScript with `await`, without `import` or `fetch`, that runs in Figma
after the shared helpers. Add it to `steps` in `figma.json`, then build.

## Skeleton

```js
// ---------- Step 3: the member's screens ----------
if (screenExists('Phone', 'C1')) return alreadyDone('C1 - Catalogue');   // 1. run twice = nothing changes
await openPage('Phone');                                                 // 2. always before creating layers
// @include kit                                                          // 3. pastes steps/kit.js here

const f = screen('C1 - Catalogue');                                      // placed on the page by itself
const body = addFill(f, gap(pad(col('content'), 24, 16), 16));
body.layoutSizingVertical = 'FILL';
text(body, 'New this month', 'Title/Section');
addFill(body, use('Button', { Type: 'Primary', Label: 'Borrow this book' }), 'borrow');
```

The tool adds the rest: the placement, the final message, and the rollback if anything fails.

Think in auto layout from the outside in: a screen is a column, its content is a column that fills the
height, and lists, rows and cards are nested `col` and `row`. Absolute positions are only for `overlay`.

## Helpers

Every helper that takes a layer returns it, so calls can be nested. `g`, `top`… are numbers: if the value
is in `space`, it is bound to its variable.

**Frames**

| Call | Effect |
|---|---|
| `row(name, g)` / `col(name, g)` | auto-layout frame, hugging its content, without fill |
| `add(parent, n, name?)` / `addFill(…)` | append; `addFill` also takes the available width |
| `pad(n, top, right?, bottom?, left?)` / `gap(n, g)` | padding in CSS order / space between children |
| `center(n)` | centre on both axes |
| `fixed(n, w, h)` / `width(n, w)` / `height(n, 'Button')` | both sizes / fixed width and free height / height of `tokens.height` |
| `spacer(parent)` / `grid(parent, w, gx, gy)` | pushes what follows to the end / row that wraps |

Full height: `n.layoutSizingVertical = 'FILL'`, after it has been added to its parent.

**Look**: `fill(n, 'Surface/Card')` (or `null`), `stroke(n, color, weight)`,
`hairline(n, color, 'top' | 'right' | 'bottom' | 'left')`, `radius(n, 'Medium', corners?)`,
`shadow(n, 'Shadow/Card')`.

**Text and icons**

| Call | Effect |
|---|---|
| `text(parent, words, style?, color?, name?)` | text that takes the width and wraps |
| `T(words, style?, color?, name?)` | text that hugs its words; append it with `add` |
| `icon('search', 20, 'Text/Muted')` | icon instance, always named `icon` |
| `tint(n, color)` | colour of an icon |

**Component page**

| Call | Effect |
|---|---|
| `section(title, note, row = 1)` | section placed beside the others of its row; returns its content column |
| `board(section, title, note)` | titled block for one component |
| `component('Type=Primary, Size=Large', 'VERTICAL'?)` | one variant, or a plain component if the name has no `=` |
| `variants(list, board, 'Button', columns)` | component set, laid out as a table |
| `property(set, 'Label', 'TEXT', 'Save')` | also `'BOOLEAN'` and `'ICON'`; returns the key to give to `bind` |
| `bind(variant, 'label', { characters: key })` | links a layer, by its name; also `visible`, `mainComponent` |

**Using components**: `use('Button', { Type: 'Primary', Label: 'Save', Icon: 'plus' })` makes an instance,
`set(instance, { … })` changes it. Variants and properties go by their plain names, and a wrong one fails
with the list of the right ones. For a button inside a dialog:
`set(d.findOne((n) => n.name === 'confirm'), { Label: 'Send' })`.

**Screens**: `screen('C1 - Name')`, `screenExists(page, code)`, `veil(f, 'Surface/Veil')`,
`overlay(f, n, 'center' | 'bottom' | { x, y }, margin)` for dialogs and sheets. Create the veil first.

**Existing layers**: `change(n, { visible: false })` and `await changeText(t, 'New words')` can be undone.
Register any other change with `onUndo(() => …)`, **before** making it.

`N`, `ROLE`, `M`, `CONFIG`, `row`, `col`, `set`, `layer`, `page`, `lib`, `width`, `height`… are taken: choose
other names for your constants.

## A component with properties

```js
const s = section('Actions', 'Change the text or the icon without detaching the component.');
const b = board(s, 'Button', 'One Primary button per screen.');
const TYPES = { Primary: ['Surface/Action', 'Text/On action'], Secondary: ['Surface/Card', 'Text/Action'] };
const BUTTON = variants(Object.entries(TYPES).map(([type, [back, color]]) => {
  const c = center(component('Type=' + type));
  height(pad(gap(c, 8), 0, 16), 'Button'); radius(fill(c, back), 'Medium');
  add(c, icon('plus', 18, color)); add(c, T('Save', 'Button/Normal', color, 'label'));
  return c;
}), b, 'Button', 2);
const label = property(BUTTON, 'Label', 'TEXT', 'Save');
const which = property(BUTTON, 'Icon', 'ICON', 'plus'), has = property(BUTTON, 'Has icon', 'BOOLEAN', false);
for (const v of BUTTON.children) {
  bind(v, 'label', { characters: label });
  tint(bind(v, 'icon', { visible: has, mainComponent: which }), TYPES[v.variantProperties.Type][1]);
}
```

Order matters: build the variants, combine them, create the properties, then bind.

## A correction after the step was run

Never run a finished step again, and never delete its screens. Add a step:

```js
// ---------- Step 3b: « New this month » becomes « Just arrived » ----------
const p = await openPage('Phone');
const todo = p.findAll((n) => n.type === 'TEXT' && n.characters === 'New this month');
if (!todo.length) return alreadyDone('Just arrived');
for (const t of todo) await changeText(t, 'Just arrived');
```

For the label of a button, change the property of the instance rather than its text:
`onUndo(() => set(b, { Label: 'Renew' })); set(b, { Label: 'Keep longer' });`

## Size

Keep a step under about 15 screens. Above that, a failure costs too much, the paste gets heavy and the
person has too much to look at in one go.
