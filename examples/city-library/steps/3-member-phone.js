// ---------- Step 3: the member's screens ----------
if (screenExists('Phone', 'C1')) return alreadyDone('C1 - Catalogue');
await openPage('Phone');
// @include kit

// One phone screen: a title, a content area that fills the height, and the bottom bar (a plain frame, so each tab can carry its link).
const phone = (name, title, tab, back) => {
  const f = screen(name);
  const top = addFill(f, gap(pad(row('top bar'), 56, 16, 12), 8)); fill(top, 'Surface/Card');
  if (back) add(add(top, fixed(center(row('back')), 44, 44)), icon('arrow-left', 24)); // 44 px to tap, around a 24 px icon
  text(top, title, back ? 'Title/Section' : 'Title/Screen', 'Text/Main', 'title'); add(top, icon('bell', 24));
  const body = addFill(f, gap(pad(col('content'), 16), 16)); body.layoutSizingVertical = 'FILL';
  const bar = addFill(f, pad(row('tab bar'), 8, 8, 24)); hairline(fill(bar, 'Surface/Card'), 'Border/Light', 'top');
  for (const [l, i] of [['Catalogue', 'library'], ['My loans', 'book-open'], ['Account', 'user']]) addFill(bar, use(TAB, { Active: l === tab ? 'Yes' : 'No', Label: l, Icon: i }), l);
  return { f, body };
};
const book = (parent, [title, author, tone, state]) => {
  const c = card(parent, title); cover(c, 48, 64);
  const w = addFill(c, col('words', 4)); text(w, title, 'Text/Strong'); text(w, author, 'Text/Small', 'Text/Muted');
  add(w, use(BADGE, { Tone: tone, Label: state })); add(c, icon('chevron-right', 20, 'Text/Muted'));
};
const search = (body, state, value) => addFill(body, use(FIELD, { State: state, Label: 'Search', [state === 'Empty' ? 'Placeholder' : 'Value']: value, 'Has help': false, 'Has icon': true }), 'search');

// C1: the catalogue, and a search without result.
const c1 = phone('C1 - Catalogue', 'Good evening, Ada', 'Catalogue');
search(c1.body, 'Empty', 'Title, author or subject');
text(c1.body, 'New this month', 'Title/Section');
const list = addFill(c1.body, col('books', 12)); for (const x of BOOKS) book(list, x);

const c1b = phone('C1b - Catalogue, no result', 'Good evening, Ada', 'Catalogue');
search(c1b.body, 'Filled', 'submarine gardening');
set(set(addFill(c1b.body, use(EMPTY)), { Title: 'No book found', Text: 'Check the spelling, or search by author or subject.' }).findOne((n) => n.name === 'action'), { Label: 'Clear the search' });

// C2: a book, and the question before borrowing it.
const bookScreen = (name) => {
  const { f, body } = phone(name, 'Book', 'Catalogue', true);
  const head = addFill(body, row('head', 16)); cover(head, 104, 144);
  const w = addFill(head, col('words', 8)); text(w, BOOKS[0][0], 'Title/Section'); text(w, BOOKS[0][1], 'Text/Body', 'Text/Muted'); add(w, use(BADGE, { Tone: 'Success', Label: '2 copies available' }));
  text(body, 'On an island with eleven inhabitants, the last keeper finds letters that were never sent.');
  const facts = addFill(body, col('facts', 8));
  for (const [k, v] of [['Pages', '312'], ['Language', 'English'], ['Shelf', 'Fiction, T']]) { const r = addFill(facts, pad(row(k), 8, 0)); hairline(r, 'Border/Light', 'bottom'); text(r, k, 'Text/Small', 'Text/Muted'); add(r, T(v, 'Text/Strong')); }
  addFill(body, use(BUTTON, { Type: 'Primary', Size: 'Large', Label: 'Borrow this book' }), 'borrow');
  return f;
};
bookScreen('C2 - Book');
const ask = bookScreen('C2b - Book, confirm the loan');
veil(ask, 'Surface/Veil');
overlay(ask, use(DIALOG, { Title: 'Borrow this book?', Text: 'Collect it at the front desk today. Bring it back by 12 May.' }), 'bottom', 16);

// C3: the loans, and the empty list.
const c3 = phone('C3 - My loans', 'My loans', 'My loans');
for (const [title, author, tone, state] of [['Winter Bread', 'Ana Duarte', 'Late', '2 days late'], ['The Lighthouse Keeper', 'Maya Torres', 'Due', 'Due on 12 May']]) {
  const c = card(c3.body, title); cover(c, 48, 64);
  const w = addFill(c, col('words', 4)); text(w, title, 'Text/Strong'); text(w, author, 'Text/Small', 'Text/Muted'); add(w, use(BADGE, { Tone: tone, Label: state }));
  add(c, use(BUTTON, { Type: 'Secondary', Label: 'Renew' }), 'renew');
}
const c3b = phone('C3b - My loans, empty', 'My loans', 'My loans');
addFill(c3b.body, use(EMPTY));
