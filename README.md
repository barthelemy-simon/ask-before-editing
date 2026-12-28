# Ask Before Editing

An [Obsidian](https://obsidian.md) plugin for the pages you use but don't write in: home pages, dashboards, tables of
contents. A page marked with a property opens in reading view, and switching it to editing asks for confirmation first.

Only editing its text is guarded. **Everything on the page keeps working**: ticking tasks shown by a query, clicking
buttons, following links, and other plugins writing to the note.

## Use

Add a checkbox property to the page and tick it. It's called `locked`, unless you choose another name in the settings:

```yaml
---
locked: true
---
```

- The page always opens in reading view, even in a pane that was in editing view.
- A padlock takes the place of the pencil. The padlock and the editing shortcut both ask "Edit anyway?".
- Once confirmed, a banner says the page is unlocked. It locks again when the pane shows another note, or with the
  padlock added to the header.
- To unlock a page for good, edit it anyway and untick the property.

It works the same on computers and phones.

## Settings

| Setting | Default | |
| --- | --- | --- |
| Property | `locked` | The checkbox property that locks a page |
| Hide properties | On | Don't show the properties at the top of a locked page |
| Language | Obsidian's | Of the messages: English or French |

## What it isn't

It prevents changes made by mistake, not on purpose: it neither encrypts nor protects the file. To block tasks,
buttons and other plugins as well, see [Page Lock](https://github.com/haivri/obsidian-page-lock) or
[Note Locker](https://github.com/felvesthe/Note-Locker).

The padlock is drawn on Obsidian's own reading/editing button, which isn't part of its official API. If an update
changes it, the pencil comes back and the rest still works.

## Install

With [BRAT](https://github.com/TfTHacker/obsidian42-brat): "Add beta plugin", then `barthelemy-simon/ask-before-editing`.

## Develop

`npm install`, `npm test`, `npm run build`. `src/lock.ts` decides, `src/panes.ts` applies it to Obsidian's panes.

To release: change the version in `manifest.json`, `package.json` and `versions.json`, add it to `CHANGELOG.md`, then
merge the pull request into `main`. GitHub tests and builds it, and prepares a draft release to publish by hand.

`main` is protected: changes go through a pull request that passes the "verify" check. `.github/ruleset-main.json` holds
these rules, to import in Settings > Rules > Rulesets.
