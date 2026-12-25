# greatshot.css

A GPLv3 CSS library for dense, game-style menus, with a small optional script.

Menu styling and widget behaviour are derived from the GPLv3 source of Wolfenstein: Enemy Territory
and ET: Legacy. No game artwork is included.
Not affiliated with or endorsed by id Software, ZeniMax or the ET: Legacy team.

## Use

```html
<link rel="stylesheet" href="css/greatshot.min.css">
<script type="module" src="src/greatshot.js"></script>
<body class="gs">
```

Keep `fonts/` next to `css/`. See `index.html` for markup of every component.

| Attribute | Behaviour |
|---|---|
| `data-gs-cycle="Low\|High"` | click for next, right click for previous |
| `data-gs-tri="0"` | off, on, excluded |
| `data-gs-bind="KeyW"` | click, then press a key; Backspace clears, Escape cancels |
| `data-gs-combo` | on a `gs-select`: scripted dropdown, falls back to the native one |
| `data-gs-default="5"` | sets which lower tooth marks the default on a `gs-slider`. The script uses the initial `value` otherwise. |
| `data-gs-number` | digits and a decimal point only |
| `data-gs-fields` | Up and Down move between the text fields inside |
| `data-gs-countdown="15"` | counts down in seconds, then fires `gs-done` |
| `data-team="north"` | switches the accent colours (`north`, `south`) |

For CSS-only sliders, set `--gs-default` to a percentage of the range.

Lists support arrows, Home, End and Page Up/Down; double click or Enter fires
`gs-activate`. Script widgets fire a bubbling `gs-change` event with `detail.value`.
Colours and sizes are `--gs-*` variables on `:root`.

## Develop

`npm install`, `npm run dev`, and `npm run build:css` to regenerate `css/`.

## Licence

GPLv3 with additional terms, see `LICENSE` and `NOTICE`.
