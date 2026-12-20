# Figma mockups

Each step of the mockups is a script. You paste it into **Scripter**, a free Figma plugin, and it draws its part in a few seconds. It works with a free Figma account.

## Before the first step

1. In Figma, create a new design file and give it the name written at the top of `figma.json` (`file`).
2. Leave it empty: step 1 creates the pages.

## Run a step

1. Open the file in Figma, in the browser or in the app.
2. Start Scripter: press Ctrl + K (⌘ + K on a Mac), type « Scripter » and choose the plugin. If it does not show up, open [its page](https://www.figma.com/community/plugin/757836922707087381) and open it in your file.
3. Delete the sample code in Scripter (Ctrl + A, then Delete).
4. Open the file of the step in the `scripts/` folder, copy **all of it** and paste it into Scripter.
5. Press ▶ (Run) and wait for the message at the bottom of the screen:
   - « Done. … »: Figma shows you what was just created;
   - a red message that starts with « Error »: the script has removed everything it had started. Copy the message and send it to your agent.
6. Take a screenshot of the result and send it to your agent. It cannot see your Figma file.

If Scripter shows a yellow or red bar that talks about an « unexpected token », the paste is probably incomplete or damaged: nothing was run. Empty the editor, copy the whole file again and paste it once.

You can run the same step twice: it says that it is already done and changes nothing.

If Scripter opens on « The connection has timed out », your network cannot reach `scripter.rsms.me`, where the plugin loads its window from. Your file is fine: try another network or a VPN, then open Scripter again.

## Steps

Run them in this order. Each one needs the ones before it.

<!-- steps -->
| Step | File to paste | Status |
|---|---|---|
| Step 1, pages, colours, text styles, shapes and icons | `scripts/1-foundations.js` | to run |
| Step 2, buttons, fields, badges, tabs and messages | `scripts/2-components.js` | to run |
| Step 3, the member's screens, on the phone | `scripts/3-member-phone.js` | to run |
| Step 4, the librarian's screens, on the desktop | `scripts/4-librarian-desktop.js` | to run |
| Step 5, prototype links | `scripts/5-links.js` | to run |
<!-- /steps -->

## If you change something by hand

You can. Tell your agent what you changed: the next scripts will leave your changes alone. Pick colours from the « Colors » collection and use the text styles, so that the file stays consistent.
