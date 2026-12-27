# Design

The metaphor is the deck: hosts on cards, with the actions always in the same place. The panel is calm and dense; colour
appears when it means something. The values are in `src/styles/tokens.css` and AA contrast is checked in
`src/test/tokens.test.ts`.

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `bg` | `#fafbfa` | `#17212b` | Work area |
| `panel` | `#edf1f0` | `#10171e` | Side, tab and status bars, footers |
| `raised` | `#ffffff` | `#1e2a35` | Cards, fields, menus |
| `hover` | `#e2e8e7` | `#283643` | Pointer over an item, neutral selection |
| `line` | `#dae1e0` | `#2a3844` | Decorative dividers |
| `edge` | `#74838e` | `#6f8294` | Outline of controls (3:1) |
| `text` | `#17212b` | `#f1f4f3` | Main text |
| `muted` | `#4a5864` | `#a9b6c1` | Secondary text |
| `faint` | `#5a6873` | `#92a1af` | Metadata, still at 4.5:1 |
| `accent` | `#c2391b` | `#ff6f4f` | Links, focus, selection. The coral that is readable as text |
| `cta` | `#ff6f4f` | `#ff6f4f` | Main action, always with `on-cta` text; switches, progress |
| `live` | `#0b7a63` | `#7df0cf` | Connected, running, passed, added. Never an action |
| `danger` | `#b01446` | `#ff93a8` | Error and destructive action |
| `prod-mark` | `#d98a12` | `#d98a12` | Production |
| `scrim` | dark at 50% | black at 65% | Behind dialogs |

- Only these colours exist: `main.css` removes the palette of Tailwind, so a class such as `bg-black/45` has no effect. A test
  looks for them.
- The light and dark themes are the ones of [portopus.dev](https://portopus.dev): ink, paper, coral and mint. Coral is what you can do, mint
  (`live`) is what is working: never one for the other. Danger is a pinker red, away from coral; amber is only for production.
- What is chosen in the rail and in the filters is inverted (`text` behind, `bg` in front), so that coral stays rare.
- Claude, GitHub Dark, Dracula and Ayu Dark are listed in `src/lib/app-themes.ts`, with the terminal's colours, and have their
  own block in `tokens.css`. They define every token and pass the same contrast test, so some colours are lighter than in the
  original palette. Where the accent comes close to a colour with a meaning, that colour moves away: danger is pinker in Claude
  and production is a stronger orange in Ayu Dark.
- Production has three marks: a striped band at the top of the card, tab and pane, a `PROD` badge and a block in the status
  bar. The stripe makes it recognisable without telling colours apart.
- The seven tag colours (`tag-*`) are the user's choice and never indicate state.
- `syn-*` colours code, in the editor and in SQL.

## Typography

IBM Plex Sans in the UI, JetBrains Mono for code, addresses and paths, and Fredoka (`font-display`) only for the title of a page, of its groups
and of its empty state. Names of hosts and other data are never in Fredoka. All are embedded.

| Token | Size/line | Use |
|---|---|---|
| `2xs` | 11/14 | Badges, permissions |
| `xs` | 12/16 | Metadata, hints |
| `sm` | 13/18 | UI default |
| `base` | 14/20 | Dialog and section titles |
| `lg`, `xl` | 17/24, 22/28 | Groups of a page, vault screens |
| `title` | 28/34 | Title of a page |

## Shape and space

- Radii: 6 px on badges, 9 px on fields, 16 px on dialogs and on the sheet, 18 px on cards. Buttons and filters are pills. 4 px step.
- The window is the ground (`panel`): rail, side bar, tabs and status bar lie on it without dividers. The work is a sheet (`bg`) over it.
- Heights: 28 px on controls, 24 to 28 px on list rows, 44 px on the tab bar, 34 px on tool bars, 28 px on the status bar.
- The transfers are a second sheet, under the first. The panel of the terminal, its input and its messages (`.strip`) lie on the sheet with a
  margin of 8 px, and rows inside a panel have no dividers.
- A panel beside the work (structure, requests, environments, options of a run) is a `.side-card`, and what is inside it reads its background
  from `--sheet`. In a narrow pane it is a drawer. A pane listed in `OPEN` of `PaneFrame.vue` has no divider under its header.
- Two kinds of tab inside a pane: `.work-tab` for what is open (queries, requests) and `.seg` for the parts of something (`SegmentedTabs.vue`).
  Both are neutral. A dot in coral means unsaved; a neutral one, that the part has content.
- Folders and paused progress are neutral: coral would say that there is something to do.
- Separation by line and tone. The shadow (`--shadow`) only exists in menus and dialogs. No cards inside cards, no glass
  effects or decorative gradients, and no emojis as icons. The icons are Lucide; the only exception are
  the logos of operating systems and databases, on a tile of the brand's colour (`BrandIcon.vue`).

## Pages

- Every page uses `ViewPage.vue`: a tool bar with the search or one sentence on the left and the actions on the right, the main
  one last. Lists use the whole width; forms and settings (`layout="text"`) stay in a 760 px column, on the left under the title.
- Parts of a page use `ViewSection.vue`, with their own actions in the title.
- `heading` shows the title in the page, over the tool bar, without a divider. Every page of the rail uses it. With
  `under`, and in `HEADED` of `PaneFrame.vue`, the pane header above does not repeat the title.
- The title of a pull request or an issue is data: it is large, but in the font of the interface. Its pane is in `HEADED` too.
- Dense tables (containers, images) keep rows of 30 px without dividers, in one card for each group, under a header that stays.
- The columns of a board are wells (`panel`) in the sheet, and the cards are `raised`.
- Rows that open something go in one `.list-card`, each with its icon in a `.list-icon`.
- Content under a bar that says what it is (a list with its filters, a comment, a file of a diff) is a `.box` with a `.box-head`. Rows whose text may
  take two lines are `.list-line`. The parts of one thing, as in a pull request or a project, are `SegmentedTabs` with `line`.
- **Git is laid out like GitHub**, so that nobody has to learn it again: the state is a coloured icon before the title (`StateMark`), the title has its
  labels and the check of the pipeline, and a pull request is a conversation on a line (`.timeline`), with reviewers, assignees and labels at the side
  and what is missing to merge at the end (`MergeBox`). Approving stays at the top, since it is also done from the changes.
- **Boards are laid out like Jira**: columns named in small capitals, cards with the title first and type, key, priority and person below, faces to filter
  by person, and a card with its fields in "Details". Types and priorities get their icon from their name (`typeKind`, `priorityKind`): each team writes its own.
- Labels are `UiTag`, people are `UiAvatar` (letters only: asking the site for the picture would tell it what is being seen) and the status of a card is a
  `.status-tag` with `.tone-toDo`, `.tone-doing` or `.tone-done`. Their text is always `--text`; the colour is only in the background.
- The logo of a host carries its port (`HostMark.vue`): lit in `live` while connected, turning while it connects, absent when it is off.
- An empty page has no tool bar: `UiEmpty` with `fill`, in the middle, says what the page is for and carries the actions.
- The rail has a group for each purpose: servers, projects, notes and tools, access. The app itself (agents, sync, preferences) stays at the
  bottom, always in sight; in a low window the buttons are shorter and only the groups scroll. A new page goes in the group of what it is for.
- The order of the rail is in `src/lib/nav.ts`, and the icon of each page in `src/lib/pane-info.ts`.
- Buttons that import only say "Import" and open `ImportHub.vue`, where the source is chosen. A new source goes into
  `src/lib/import-sources.ts`.
- **Dashboards** are widgets as cards on the sheet. Lists of logs, errors, traces and spans go in a `.box`, with the count and what can be done with them in
  its head. Charts keep the colours of the series, never coral or mint.
- **Notes**: the text has the whole sheet, without dividers above or below. Properties, code and callouts are blocks with rounded corners. A callout is a soft
  tint of its colour (8%, so that links inside keep the AA contrast), without a stripe at the side. The mode of the editor is neutral.
- **Preferences** are one card for each subject, with the list of subjects beside them.
- What is on lights its icon: the `.list-icon` of an open tunnel is `live-soft` with `live`, as the port of a host.
- **The vault** is a card (`bg`, radius 24) on the ground (`panel`), with the symbol sitting on its edge. It is the only place where the symbol is large.
- **AI agents**: access has the colour of what it allows: none is neutral, read is mint and write is coral.

## Behaviour

- Visible 2 px focus in `accent` on every control. Dialogs focus the first field or the safe action.
- Every action has to be reachable from the keyboard. Shortcuts are configurable; the defaults are in `src/stores/keymap.ts`.
- Tooltips use `v-tip` (`src/lib/tooltip.ts`), not `title`: `IconButton` already has one with its label and shortcut. They also show
  with keyboard focus, never hold an action and never the only copy of something needed to continue.
- Items of the sidebar are dragged with the pointer or moved with Alt+Up and Alt+Down.
- Short, functional motion, only with `transform` and `opacity`; `prefers-reduced-motion` removes it.
- Every empty, waiting and error state is designed. The error says what happened and what to do, by `ErrorCode`, with the
  technical message apart.
- An irreversible action asks for confirmation. Destructive SQL requires typing the object's name or, for a statement that
  could not be analysed, its first keyword.
- New text goes into `src/i18n/en.ts` and `pt-BR.ts`; a test checks parity. English is the default language.
