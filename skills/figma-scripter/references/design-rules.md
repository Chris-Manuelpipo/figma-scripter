# Design rules

Defaults. If the project has a brand or a design system, it wins; keep the accessibility part anyway.

## Direction

- Proposals must differ by shape, type, density and mood. Three colour themes of one layout are one
  proposal.
- Start from the product: who uses it, where, on what device, for what task. A till used standing up, a
  course platform and a bank do not look alike.
- No decoration without a job. No gradients, glows, emojis as icons, or cards inside cards just to fill
  the space.
- One accent colour for actions. Another colour appears only if it means something.

## Colour

- A colour has a **role** (`Text/Muted`, `Surface/Danger`), and screens only use roles. The palette holds
  the raw shades and is hidden from the pickers.
- Contrast of at least 4.5 for text, 3 for large text (24 px, or 19 px bold), for the edge of a field and
  for an icon that carries meaning. Declare each pair in `contrast`: the build stops if one fails.
- Colour is never alone: a state also has a word or an icon.

## Type and space

- Two families at most. Six to eight text styles cover an app.
- Running text is 16 px on phones, never under 12 px anywhere.
- Spacing comes from one scale (4, 8, 12, 16, 20, 24, 32, 48). The space inside a group is smaller than
  the space between groups.

## Actions

- Anything to tap is at least 44 × 44 px, even when its icon is 20 px.
- One primary button per screen. The others are secondary. Red is for what cannot be undone.
- A button says what it does (« Send the reminder »), never « OK » or « Submit ».
- A dangerous action asks for confirmation, and the confirm button repeats the verb.

## Forms and states

- The label stays visible above the field; the placeholder is only an example.
- An error says how to fix the problem, next to the field.
- Every list has an empty state: why it is empty, and what to do next.
- Loading shows the shape of the content (a skeleton), not a lonely spinner.
- Think of slow networks, long names, large numbers, a user without permission.

## Desktop

- Not a stretched phone: a side menu, tables, several columns, the main action at the top right.
- Running text stays under about 75 characters per line.

## The Figma file

- The free plan allows three pages per file: components, phone, desktop is a good split.
- Screens sit in rows, one row per role, in the order of the flow. States go **under** their screen. The
  helpers do this: do not place screens by hand.
- Screen frames are named `C1 - Catalogue`. No sections around screens, and no arrows between them: the
  prototype links already say where a button leads.
- Layers are named by what they are (`top bar`, `books`), not « Frame 214 ».

## Data

- Realistic and the same everywhere: the book that is late on the phone is late on the desktop too. Keep
  it in one included file.
- Invented people, `example.com` addresses, and no real logo without permission.
