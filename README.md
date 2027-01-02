# greatshot.css

A GPLv3 CSS library for dense, game-style menus, with a small optional script.

Menu styling and widget behaviour are derived from the GPLv3 source of Wolfenstein: Enemy Territory
and ET: Legacy. No game artwork is included.
Not affiliated with or endorsed by id Software, ZeniMax or the ET: Legacy team.

Samuel Breznjak’s [cs16.css](https://github.com/ekmas/cs16.css) inspired the project layout.

![greatshot.css menu with six buttons spelling ET. and CSS in two rows](./social-preview.png)

## Showcase

[DancingSoldat](https://dance.greatshot.xyz/) uses greatshot.css for its interface.
[View the source on GitHub](https://github.com/mittermichal/DancingSoldat).

## Use

```html
<link rel="stylesheet" href="css/greatshot.min.css">
<script type="module" src="src/greatshot.js"></script>
<body class="gs">
```

Keep `fonts/` next to `css/`. See `index.html` for markup of every component.

Use `<input type="checkbox" class="gs-check">` for a two-state checkbox with a hand-drawn X. Add the class `gs-check--tick` for a checkmark instead, such as for agreeing to terms. Add `data-gs-tri="0"` for a three-state filter.

All use the normal text color and brighten on hover or keyboard focus. To keep the marks white, set `--gs-check-mark-color: #fff` on a checkbox or its container. The demo also highlights the active filter borders in `demo/browser.css`.

| Attribute | Behaviour |
|---|---|
| `data-gs-cycle="Low\|High"` | click for next, right click for previous |
| `data-gs-tri="0"` | empty for off, ✓ for included, × for excluded |
| `data-gs-bind="KeyW"` | click, then press a key; Backspace clears, Escape cancels |
| `data-gs-combo` | on a `gs-select`: scripted dropdown, falls back to the native one |
| `data-gs-default="5"` | sets which lower tooth marks the default on a `gs-slider`. The script uses the initial `value` otherwise. |
| `data-gs-number` | digits and a decimal point only |
| `data-gs-fields` | Up and Down move between the text fields inside |
| `data-gs-countdown="15"` | counts down in seconds, then fires `gs-done` |
| `data-team="allies"` | switches the accent colours (`allies` for blue, `axis` for red) |

For CSS-only sliders, set `--gs-default` to a percentage of the range.

Lists support arrows, Home, End and Page Up/Down; double click or Enter fires
`gs-activate`. Script widgets fire a bubbling `gs-change` event with `detail.value`.
Colours and sizes are `--gs-*` variables on `:root`.

Sorting highlights the header and column. Add `gs-list--sort-arrows` to the
`gs-list` wrapper to show ↑ or ↓ next to the sorted heading. The script sets
`aria-sort` in either mode.

## Server browser demo

The example uses simulated server data in `demo/browser.js` and page-specific
styles in `demo/browser.css`. Click the Source value to cycle through Local,
Internet and Favorites without clearing filters. Right-click cycles backwards.
The three source buttons reset filters. Favorites last until the page reloads.

The Play preview pairs each selected map with an original 4:3 landscape.
Several demo maps share an illustration. The message of the day uses
`.gs-marquee`. Click or press Space to toggle a static copy with the optional
script. Reduced-motion mode displays the entire message without scrolling.

```html
<button type="button" class="gs-marquee" aria-label="Pause message of the day"
        aria-pressed="false" aria-describedby="daily-message">
  <span id="daily-message">*** Welcome to greatshot.css! ***</span>
</button>
```

## Tooltips

Add `.gs-tooltip` to a settings row or wrap a control in a span. Link the
control to the tooltip with `aria-describedby`. Use `<code>` for an optional
command or variable hint.

```html
<span class="gs-tooltip">
  <button class="gs-btn" aria-describedby="save-tip">Save</button>
  <span role="tooltip" id="save-tip">Applies on the next map.</span>
</span>
```

Hover or focus the control to show the tip. With the optional script and
browser popover support, tips stay within the viewport, appear above the
control when space is tight below, and dismiss on Escape.

On touch screens, the script shows the tip on a long press. The control is not
used when the finger lifts, and the tip stays until the next touch or scroll.
Links, text fields and sliders keep their normal long press. In a settings row,
long-press the label instead. A tip on a `data-gs-cycle` or `data-gs-tri` control
replaces stepping back by long press on Android.

## Dialogs

Open a native `<dialog class="gs-dialog">` with `showModal()`. The optional
script adds a × button automatically. Add `data-gs-no-close` to the dialog
to omit it. Back and Escape still work.

Place `.gs-dialog__body` between the title and actions to scroll just the
content. The icon is optional. Omit the SVG for a plain ET title, or use
the same class on an image.

```html
<dialog class="gs-dialog" aria-labelledby="join-title" data-gs-no-close>
  <form method="dialog" class="gs-window">
    <h2 class="gs-window__title" id="join-title">
      <svg class="gs-window__icon" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path fill-rule="evenodd" d="M0 1h14v5H0z M2 3h6v1H2z M10 2h2v2h-2z
                                     M0 8h14v5H0z M2 10h6v1H2z M10 9h2v2h-2z"/>
      </svg>Join server
    </h2>
    <div class="gs-dialog__body" tabindex="0" autofocus>Join Night Shift?</div>
    <div class="gs-actions"><button class="gs-btn" value="join">Join</button><button class="gs-btn">Cancel</button></div>
  </form>
</dialog>
```

## Help windows

Use `.gs-help` for demo playback. Add `.gs-help--spectator` for the
multiview panel with right-aligned keys. Both size to their contents and
wrap descriptions on narrow screens. Position the panel in your own layout.

```html
<section class="gs-help">
  <h2 class="gs-help__title">Demo controls</h2>
  <dl>
    <dt>SPACE</dt><dd>pause demo</dd>
    <dt class="gs-help__alt">ALT</dt><dd>more options</dd>
    <dt class="gs-help__break">BACKSPACE</dt><dd>help on/off</dd>
  </dl>
</section>
```

On a key, `.gs-help__break` starts a new group and `.gs-help__alt` gives
the row the alternate camera-control colours. The shortcuts are display only.

## Voice chat menu

Use `.gs-voice` with a Message heading and one button per choice. Include
the number or letter in the button text.

```html
<section class="gs-voice" aria-label="Voice chat">
  <h2 class="gs-voice__title">Message</h2>
  <button type="button">1. Statements</button>
  <button type="button">2. Requests</button>
</section>
```

The example in `demo/voice.js` handles submenus and shortcuts while the
menu has focus. Escape goes back one level. Selections preview text locally
without playing audio or sending messages.

## Loading bar

Set `--value` to the loaded percentage and keep `aria-valuenow` in sync. The
optional span displays the current stage inside the bar.

```html
<div class="gs-progress" role="progressbar" aria-label="Loading" aria-valuenow="55"
     aria-valuetext="weapons, 55%" style="--value:55%"><span>- weapons -</span></div>
```

## Develop

`npm install`, `npm run dev`, and `npm run build:css` to regenerate `css/`.

Open `scripts/social-preview.html` to edit the 1200 × 630 social card. Run
`npm run render:preview` to regenerate `social-preview.png` with headless Chrome.
Set `CHROME_BIN` if your Chrome or Chromium executable is not named `google-chrome`.

## Licence

GPLv3 with additional terms, see `LICENSE` and `NOTICE`.
