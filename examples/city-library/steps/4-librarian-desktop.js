// ---------- Step 4: the librarian's screens ----------
if (screenExists('Desktop', 'L1')) return alreadyDone('L1 - Loans');
await openPage('Desktop');
// @include kit

const ROWS = [
  ['Winter Bread', 'Ada Lindqvist', '28 April', 'Late', '2 days late'], ['Night Trains', 'Omar Haddad', '29 April', 'Late', '1 day late'],
  ['The Salt Garden', 'June Park', '30 April', 'Due', 'Due today'], ['A Map of Small Rivers', 'Leo Marchetti', '4 May', 'Neutral', 'On loan'], ['The Lighthouse Keeper', 'Ada Lindqvist', '12 May', 'Neutral', 'On loan'],
];
const COLS = [['Book', 0], ['Member', 200], ['Due date', 140], ['State', 140], ['', 200]]; // 0: takes the remaining width
const loans = (name) => {
  const f = screen(name); f.layoutMode = 'HORIZONTAL';
  const menu = add(f, pad(gap(width(col('side menu'), 248), 8), 24, 16)); menu.layoutSizingVertical = 'FILL'; hairline(fill(menu, 'Surface/Card'), 'Border/Light', 'right');
  text(menu, 'City Library', 'Title/Section', 'Text/Action', 'brand');
  for (const [l, i, on] of [['Loans', 'book-open', true], ['Catalogue', 'library'], ['Members', 'users']]) {
    const r = addFill(menu, height(gap(pad(row(l), 0, 12), 12), 'Button')); r.layoutSizingHorizontal = 'FILL'; radius(fill(r, on ? 'Surface/Selected' : null), 'Medium');
    add(r, icon(i, 20, on ? 'Text/Action' : 'Text/Muted')); text(r, l, 'Text/Strong', on ? 'Text/Action' : 'Text/Muted');
  }
  const main = addFill(f, gap(pad(col('main'), 40), 24)); main.layoutSizingVertical = 'FILL';
  const head = addFill(main, row('head', 16)), w = addFill(head, col('words', 4));
  text(w, 'Loans', 'Title/Screen'); text(w, '5 books out, 2 late', 'Text/Body', 'Text/Muted');
  add(head, use(BUTTON, { Type: 'Primary', Label: 'New loan', 'Has icon': true, Icon: 'plus' }), 'new loan');
  const table = addFill(main, col('table')); radius(stroke(fill(table, 'Surface/Card'), 'Border/Light'), 'Large'); table.clipsContent = true;
  const line = (cells, header) => {
    const r = addFill(table, pad(row(header ? 'header' : cells[0], 16), header ? 12 : 10, 20)); if (!header) hairline(r, 'Border/Light', 'top');
    COLS.forEach(([, size], i) => { const c = size ? add(r, fixed(row('cell'), size, header ? 20 : 44)) : addFill(r, row('cell')); if (typeof cells[i] === 'string') text(c, cells[i], i || header ? 'Text/Small' : 'Text/Strong', header ? 'Text/Muted' : 'Text/Main'); else if (cells[i]) add(c, cells[i]); });
  };
  line(COLS.map(([l]) => l), true);
  for (const [title, who, due, tone, state] of ROWS) line([title, who, due, use(BADGE, { Tone: tone, Label: state }), tone === 'Late' ? use(BUTTON, { Type: 'Secondary', Label: 'Send a reminder' }) : null]);
  return f;
};
loans('L1 - Loans');
const l1b = loans('L1b - Loans, send a reminder');
veil(l1b, 'Surface/Veil');
const d = overlay(l1b, use(DIALOG, { Title: 'Send a reminder to Ada?', Text: 'An email about « Winter Bread », 2 days late.' }), 'center');
set(d.findOne((n) => n.name === 'confirm'), { Label: 'Send' });
