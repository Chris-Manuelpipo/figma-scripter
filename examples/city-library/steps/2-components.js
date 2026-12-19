// ---------- Step 2: the shared components ----------
const p = await openPage('Components');
if (p.children.some((n) => n.name === 'Actions and messages')) return alreadyDone('Actions and messages');
const s = section('Actions and messages', 'Every component has variants and properties: change its text or its icon without detaching it. Anything to tap is at least 44 px high.');

// Button: 3 types, 2 sizes.
let b = board(s, 'Button', 'One Primary button per screen. Secondary for the other actions, Danger for what cannot be undone.');
const TYPES = { Primary: ['Surface/Action', null, 'Text/On action'], Secondary: ['Surface/Card', 'Border/Strong', 'Text/Action'], Danger: ['Surface/Card', 'Text/Danger', 'Text/Danger'] };
const SIZES = { Normal: ['Button', 16], Large: ['Large button', 24] };
const buttons = [];
for (const [type, [back, line, color]] of Object.entries(TYPES)) for (const [size, [h, side]] of Object.entries(SIZES)) {
  const c = center(component('Type=' + type + ', Size=' + size));
  height(pad(gap(c, 8), 0, side), h); radius(fill(c, back), 'Medium'); if (line) stroke(c, line, 1.5);
  add(c, icon('plus', 18, color)); add(c, T('Save', 'Button/Normal', color, 'label'));
  buttons.push(c);
}
const BUTTON = variants(buttons, b, 'Button', 2);
const label = property(BUTTON, 'Label', 'TEXT', 'Save'), hasIcon = property(BUTTON, 'Has icon', 'BOOLEAN', false), which = property(BUTTON, 'Icon', 'ICON', 'plus');
for (const v of BUTTON.children) {
  bind(v, 'label', { characters: label });
  tint(bind(v, 'icon', { visible: hasIcon, mainComponent: which }), TYPES[v.variantProperties.Type][2]); // linking an icon resets its colour
}

// Field: the label stays visible, the error says how to fix it.
b = board(s, 'Field', 'The label stays above the field. An error says what to do.');
const fields = [];
for (const state of ['Empty', 'Filled', 'Error']) {
  const c = width(gap(component('State=' + state, 'VERTICAL'), 8), 320), bad = state === 'Error';
  text(c, 'Email address', 'Text/Strong', 'Text/Main', 'label');
  const box = addFill(c, row('box', 8)); height(pad(box, 0, 16), 'Field'); box.layoutSizingHorizontal = 'FILL';
  radius(stroke(fill(box, 'Surface/Card'), bad ? 'Text/Danger' : 'Border/Strong', bad ? 2 : 1), 'Medium');
  add(box, icon('search', 20, 'Text/Muted')); text(box, 'text', 'Text/Body', state === 'Empty' ? 'Text/Muted' : 'Text/Main', 'value');
  text(c, 'help', 'Text/Small', bad ? 'Text/Danger' : 'Text/Muted', 'help');
  fields.push(c);
}
const FIELD = variants(fields, b, 'Field', 3);
// A linked text has ONE default value for the whole set: each state that shows something else needs its own property.
const fl = property(FIELD, 'Label', 'TEXT', 'Email address'), fv = property(FIELD, 'Value', 'TEXT', 'ada@example.com'), fp = property(FIELD, 'Placeholder', 'TEXT', 'name@example.com');
const fh = property(FIELD, 'Help', 'TEXT', 'The one on your library card.'), fe = property(FIELD, 'Error', 'TEXT', 'No card has this address. Check the spelling.'), fb = property(FIELD, 'Has help', 'BOOLEAN', true), fi = property(FIELD, 'Has icon', 'BOOLEAN', false);
for (const v of FIELD.children) {
  const state = v.variantProperties.State;
  bind(v, 'label', { characters: fl }); bind(v, 'value', { characters: state === 'Empty' ? fp : fv }); bind(v, 'icon', { visible: fi });
  bind(v, 'help', state === 'Error' ? { characters: fe } : { characters: fh, visible: fb });
}

// Badge: the word is always written, colour is never alone.
b = board(s, 'Badge', 'The state of a book or of a loan. The word is always written.');
const TONES = { Neutral: ['Surface/Neutral', 'Text/Muted'], Success: ['Surface/Success', 'Text/Success'], Due: ['Surface/Due', 'Text/Due'], Late: ['Surface/Danger', 'Text/Danger'] };
const BADGE = variants(Object.entries(TONES).map(([tone, [back, color]]) => { const c = component('Tone=' + tone); radius(fill(pad(c, 4, 8), back), 'Full'); add(c, T('Available', 'Text/Caption', color, 'label')); return c; }), b, 'Badge');
const bl = property(BADGE, 'Label', 'TEXT', 'Available');
for (const v of BADGE.children) bind(v, 'label', { characters: bl });

// Tab of the phone bar.
b = board(s, 'Tab', 'Bottom bar of the phone. The active tab changes colour and background.');
const TAB = variants(['Yes', 'No'].map((active) => {
  const c = center(gap(component('Active=' + active, 'VERTICAL'), 4)), color = active === 'Yes' ? 'Text/Action' : 'Text/Muted'; fixed(c, 120, 56);
  const pill = add(c, center(pad(row('pill'), 4, 16))); radius(fill(pill, active === 'Yes' ? 'Surface/Selected' : null), 'Full'); add(pill, icon('house', 20, color));
  add(c, T('Catalogue', 'Text/Caption', color, 'label')); return c;
}), b, 'Tab');
const tl = property(TAB, 'Label', 'TEXT', 'Catalogue'), ti = property(TAB, 'Icon', 'ICON', 'house');
for (const v of TAB.children) { bind(v, 'label', { characters: tl }); tint(bind(v, 'icon', { mainComponent: ti }), v.variantProperties.Active === 'Yes' ? 'Text/Action' : 'Text/Muted'); }

// Empty state and dialog: plain components, with a nested button.
b = board(s, 'Empty state', 'Says why it is empty and what to do next.');
const empty = add(b, width(center(gap(pad(component('Empty state', 'VERTICAL'), 24), 12)), 342));
const disc = add(empty, fixed(center(row('disc')), 64, 64)); radius(fill(disc, 'Surface/Selected'), 'Full'); add(disc, icon('book', 28, 'Text/Action'));
for (const [n, style, color] of [['title', 'Title/Section', 'Text/Main'], ['text', 'Text/Body', 'Text/Muted']]) text(empty, n, style, color, n).textAlignHorizontal = 'CENTER';
add(empty, use(BUTTON, { Type: 'Secondary', Label: 'Browse the catalogue' }), 'action');
bind(empty, 'title', { characters: property(empty, 'Title', 'TEXT', 'Nothing here yet') });
bind(empty, 'text', { characters: property(empty, 'Text', 'TEXT', 'Books you borrow will show up here.') });

b = board(s, 'Dialog', 'Asks before something that matters. The button repeats the action, never « OK ».');
const dialog = add(b, width(gap(pad(component('Dialog', 'VERTICAL'), 24), 20), 358)); shadow(radius(fill(dialog, 'Surface/Card'), 'Large'), 'Shadow/Floating');
const words = addFill(dialog, col('words', 8)); text(words, 'title', 'Title/Section', 'Text/Main', 'title'); text(words, 'text', 'Text/Body', 'Text/Muted', 'text');
const acts = addFill(dialog, row('buttons', 12));
for (const [n, type, l] of [['cancel', 'Secondary', 'Cancel'], ['confirm', 'Primary', 'Borrow']]) addFill(acts, use(BUTTON, { Type: type, Label: l }), n);
bind(dialog, 'title', { characters: property(dialog, 'Title', 'TEXT', 'Borrow this book?') });
bind(dialog, 'text', { characters: property(dialog, 'Text', 'TEXT', 'You can keep it for three weeks.') });
