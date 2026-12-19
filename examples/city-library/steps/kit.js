// Small blocks shared by the screen steps. Included with « // @include kit ».
const BUTTON = lib('Button'), FIELD = lib('Field'), BADGE = lib('Badge'), TAB = lib('Tab'), EMPTY = lib('Empty state'), DIALOG = lib('Dialog');
// Demo data, in one place: the same books on every screen.
const BOOKS = [
  ['The Lighthouse Keeper', 'Maya Torres', 'Success', 'Available'],
  ['A Map of Small Rivers', 'Idris Cole', 'Neutral', 'Back on 4 May'],
  ['Night Trains', 'Hanne Vik', 'Success', 'Available'],
  ['The Salt Garden', 'Paul Okoro', 'Success', 'Available'],
];
const cover = (parent, w, h) => { const c = add(parent, fixed(center(row('cover')), w, h)); radius(fill(c, 'Surface/Cover'), 'Small'); add(c, icon('book', Math.round(w * 0.45), 'Text/Main')); return c; };
const card = (parent, name) => { const c = addFill(parent, gap(pad(row(name), 12), 12)); shadow(radius(stroke(fill(c, 'Surface/Card'), 'Border/Light'), 'Medium'), 'Shadow/Card'); return c; };
