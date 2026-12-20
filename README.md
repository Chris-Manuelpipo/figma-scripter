<div align="center">

<img src=".claude-plugin/icon.png" alt="figma-scripter logo" width="140">

# figma-scripter

**Agent skill that lets coding agents design complete Figma mockups, on a free Figma plan.**

Tokens, components, screens and prototype links, drawn by tested scripts that you paste into Figma.

[![License: MIT](https://img.shields.io/badge/license-MIT-black.svg)](LICENSE)
[![Agent Skills](https://img.shields.io/badge/format-Agent%20Skills-black.svg)](https://agentskills.io)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-black.svg)](#install)
![Node 18+](https://img.shields.io/badge/node-18%2B-black.svg)

<img src="docs/images/screens.png" alt="Four phone screens of the example, a city library" width="860">

[Try it](#try-it-without-an-agent) · [Install](#install) · [What to ask](#what-to-ask-your-agent) · [Local viewer](#local-viewer) · [Gallery](#gallery) · [How it works](#how-it-works) · [FAQ](#faq)

</div>

---

Your agent cannot open your Figma file, and the ways to let it in usually need a paid seat or run out of
quota. This skill takes another road: the agent writes a script, tests it in a fake Figma on your machine,
and you paste it into [Scripter](https://www.figma.com/community/plugin/757836922707087381), a free plugin.
A few seconds later you have real Figma layers: variables, styles, auto layout, components with
properties. Not a picture, not an import to clean up.

**What you get in the Figma file**

- **Variables** for colours (named by role, like `Surface/Action`), corners, spacing and heights, plus text
  and shadow styles.
- **Components** with variants and properties: change a label or an icon without detaching anything.
- **Screens** in auto layout, lined up by role, with their empty, error and confirmation states below.
- **Prototype links**, ready to click through.
- **Scripts that stay in your repository**, so the mockups can be reviewed, replayed and corrected.

## Try it without an agent

Five minutes, a free Figma account, nothing to install:

1. Create an empty Figma design file and open [Scripter](https://www.figma.com/community/plugin/757836922707087381) in it.
2. Delete the sample code, paste the whole of
   [`1-foundations.js`](examples/city-library/scripts/1-foundations.js), press ▶.
3. Do the same with [`2-components.js`](examples/city-library/scripts/2-components.js),
   [`3-member-phone.js`](examples/city-library/scripts/3-member-phone.js),
   [`4-librarian-desktop.js`](examples/city-library/scripts/4-librarian-desktop.js) and
   [`5-links.js`](examples/city-library/scripts/5-links.js), in this order.

You now have the mockups of an invented city library: 6 components, 8 screens and a clickable prototype.

## Install

```
/plugin install figma-scripter --marketplace Chris-Manuelpipo/figma-scripter
```

That is all for Claude Code. Other agents and other methods:

<details>
<summary><b>Claude Code, older versions (two steps)</b></summary>

```
/plugin marketplace add Chris-Manuelpipo/figma-scripter
/plugin install figma-scripter@figma-scripter
```
</details>

<details>
<summary><b>OpenCode, Codex, Cursor, Gemini CLI and other Agent Skills readers</b></summary>

With the [`skills`](https://github.com/vercel-labs/skills) installer. It detects the agents on your machine
and installs the skill for each of them:

```bash
npx skills add Chris-Manuelpipo/figma-scripter
```
</details>

<details>
<summary><b>By hand</b></summary>

```bash
git clone https://github.com/Chris-Manuelpipo/figma-scripter ~/figma-scripter
ln -s ~/figma-scripter/skills/figma-scripter ~/.claude/skills/figma-scripter
# or ~/.config/opencode/skills/, ~/.codex/skills/, …
```

An agent without skill support can still use it: point to `skills/figma-scripter/SKILL.md` from your
project's `AGENTS.md`.
</details>

<details>
<summary><b>Requirements</b></summary>

| Need | Why |
|---|---|
| Node.js 18+ | builds, tests and previews the scripts. Nothing else to install |
| A Figma account, free plan included | you run the scripts in it |
| Chrome, Chromium or Edge *(optional)* | lets the agent look at PNG previews |
</details>

## What to ask your agent

- “Design the Figma mockups of this app. Propose directions first.”
- “Redraw the screens of this site in Figma, with its real colours and fonts.”
- “Add a tablet version of the booking screens.”
- “Here is a screenshot of step 3, the title wraps on two lines.”
- “Link the screens so that I can click through the prototype.”

A session goes like this: you agree on a visual direction and on the list of screens, the agent gives you one
script, you paste it and send back a screenshot, the agent checks it and moves on to the next one.

## Local viewer

See the mockups in your browser while the agent draws them, before anything goes to Figma:

<img src="docs/images/viewer.png" alt="The local viewer: list of pages and screens, canvas, and a button to play the prototype" width="860">

- every page on one canvas, placed as in Figma, with zoom and a list of screens;
- the **prototype**, with the same links as in Figma: click through it, go back, restart;
- **redrawn at each change** of a step, an icon or `figma.json`, without losing your place;
- when a step breaks, the last good drawing stays and the error is shown with its line.

Ask your agent for it, or start it yourself.

### Use the viewer on its own

No agent, no skill, nothing to install: only Node.js. Point it at any folder of Scripter scripts, even ones
that were not made with figma-scripter:

```bash
npx github:Chris-Manuelpipo/figma-scripter view path/to/scripts
```

Then open the address it prints. The scripts (`.js` or `.ts`) run in the order of their names: `1`, `1b`, `2`,
`10`. Save one, and the page is redrawn. To see the example first:

```bash
git clone https://github.com/Chris-Manuelpipo/figma-scripter && cd figma-scripter
npx . view examples/city-library
```

In a project made with the skill, `view` alone is enough from the root of the repository: it finds
`design/figma`.

<details>
<summary><b>What it can and cannot draw</b></summary>

- The scripts must create what they use: they start from an empty file, not from yours. A script that looks
  for a layer you drew by hand does not find it.
- They must use the `figma` API. The shortcuts of Scripter, such as `Frame()` or `Text()`, are not there,
  except `print()`.
- Text widths are estimated, so a line can wrap differently in Figma.
- If a script fails, its error is shown and the others are still drawn.
- It is a viewer, not an editor: to change a screen, change its script or ask your agent.
</details>

<details>
<summary><b>Is it safe with scripts I did not write?</b></summary>

With Node.js 22.13 or later, a plain folder of scripts runs in a separate process that cannot read or change
your files nor start programs. With an older version the viewer warns you: open only scripts you trust.
The steps of a figma-scripter project run without this protection, like any code of your repository. The page
is only reachable from your machine; the one outside request it makes is for the fonts, from Google Fonts.
</details>

## Gallery

All of it comes from [`examples/city-library`](examples/city-library), an invented library with six phone
screens and two desktop screens. These images are the previews that the tool draws before anything is
pasted into Figma.

<details open>
<summary><b>Desktop screen</b> (<a href="examples/city-library/steps/4-librarian-desktop.js">source</a>)</summary>

<img src="docs/images/desktop.png" alt="Table of loans of the librarian" width="760">
</details>

<details>
<summary><b>Components with variants and properties</b> (<a href="examples/city-library/steps/2-components.js">source</a>)</summary>

<img src="docs/images/components.png" alt="Button, field, badge, tab, empty state and dialog" width="620">
</details>

<details>
<summary><b>Colours by role, as Figma variables</b> (<a href="examples/city-library/figma.json">source</a>)</summary>

<img src="docs/images/colors.png" alt="Board of the colour variables" width="620">
</details>

## How it works

```mermaid
flowchart LR
  A[figma.json<br>colours, fonts, pages] --> B[build]
  S[steps/*.js<br>written by the agent] --> B
  B --> T[test<br>fake Figma]
  T -- problem --> S
  T --> P[preview<br>the agent looks]
  P --> F[you paste it<br>into Scripter]
  F -- screenshot --> S
```

A script is not handed to you until it has:

- **run from start to end** in a fake Figma that refuses what the real one refuses;
- **failed on purpose** and put the file back exactly as it was;
- **run twice** without changing anything the second time;
- **shown no layout problem**: overflowing texts, layers outside their frame, empty frames;
- **passed the contrast check** and had its API names compared with Figma's own typings.

The rules of the file are in the scripts too: every colour, corner and space is bound to a variable, every
text uses a style, screens line up in rows with their states below, and what you changed by hand is left
alone.

| Command | What it does |
|---|---|
| `init` | creates `design/figma/` in the project, in English or French |
| `icons` | downloads Lucide or Phosphor icons |
| `build` | writes the scripts to paste |
| `test` | runs them in the fake Figma |
| `check` | contrasts, and API names against the Figma typings |
| `preview` | draws the screens as SVG or PNG, without Figma |
| `view [folder]` | opens the mockups and the prototype in the browser, redrawn at each change; works on any folder of Scripter scripts |

The previews let the agent look at its own screens and fix them before you see anything. The fake Figma keeps
the layers in memory, computes their auto layout and draws them as SVG; a browser already on the machine turns
them into PNG.

## FAQ

<details>
<summary><b>Why not the Figma MCP server?</b></summary>

If you have one that can write and enough quota, use it: the agent then works in your file directly. This
skill is for everyone else, and its scripts stay in your repository: you can read them, run them again in
another file, or review them in a pull request.
</details>

<details>
<summary><b>Is it safe to paste a script that an agent wrote?</b></summary>

A script can change the Figma file in which you run it, so read it or run it in a copy if you have doubts.
The ones built here make no network call. If one fails, it removes what it had created. Figma's version
history covers the rest.
</details>

<details>
<summary><b>Scripter shows a connection error</b></summary>

Its window is loaded from `scripter.rsms.me`, and some networks cannot reach it. Your file is fine: try
another network or a VPN, then open Scripter again.
</details>

<details>
<summary><b>Scripter says “unexpected token”</b></summary>

The paste is probably incomplete. Empty the editor, copy the whole file again and paste it once.
</details>

<details>
<summary><b>Can I change things by hand in Figma?</b></summary>

Yes. A step never runs twice and later steps only add or change what they are meant to. Tell your agent
what you changed.
</details>

<details>
<summary><b>What does it not do?</b></summary>

It cannot read your Figma file, so the agent needs your screenshots. Text widths are estimated before the
real run, and the fake Figma only knows the part of Figma that mockups need: the real one has the last word. On
the free plan, Figma allows three pages per file and no light and dark modes in one
collection.
</details>

## Contributing

```bash
node --test        # no dependency to install
```

The most useful reports: a script that passed the tests and that Figma refused. Include the red message.

## Changelog

**0.2.0**: local viewer (`view`), with the clickable prototype and live updates. It also works on its own, with
`npx`, on any folder of Scripter scripts. Fixed: the two buttons of a
dialog led to the same screen, because the link was placed on the whole dialog.

**0.1.0**: first version. The example was run step by step in the real Figma, on a free plan.

## License

[MIT](LICENSE). Icons in the example: [Lucide](https://lucide.dev), ISC licence. figma-scripter is not
affiliated with Figma.
