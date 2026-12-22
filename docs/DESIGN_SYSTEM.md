# Design system: "Production Log"

The identity of an engineer whose work ships to production: dark, editorial and typographic, with one signal colour used the way a terminal uses a cursor. Every token lives at the top of `src/index.css`.

## Directions considered

| Direction | Why it was not chosen / chosen |
| --- | --- |
| Warm paper editorial (off-white, black type, orange accent) | Elegant, but reads "designer" more than "engineer"; weak contrast for diagrams. |
| Monochrome blueprint (navy, white hairlines) | Technical, but close to many SaaS templates; colder. |
| **Production log** (charcoal, warm off-white, electric lime) | Chosen. Matches the story (shipped work, evidence, logs), gives the diagrams a natural home, and avoids the common purple/blue developer look. |

## Colour

| Token | Value | Use |
| --- | --- | --- |
| `--ink-0` | `#0d0e0b` | Page background |
| `--ink-1` | `#14160f` | Raised surfaces (frames, diagrams) |
| `--ink-2` | `#1c1f16` | Chips, hover fills |
| `--paper` | `#eceae3` | Primary text (15.9:1 on ink-0) |
| `--paper-2` | `#a6a59c` | Secondary text (7.6:1) |
| `--paper-3` | `#8b8a81` | Labels, mono captions (5.5:1) |
| `--lime` | `#d4ff3a` | The single accent: numbers, active states, focus ring, primary CTA |
| `--line` / `--line-strong` | paper at 12% / 22% | Hairlines, borders |

Rule: lime marks something that is real data or interactive. It is never used as decoration.

## Typography

- **Geist** (variable, self-hosted via Fontsource) for everything. **Geist Mono** for labels, metadata, stack tags and event names: the "log" voice.
- Fluid scale with `clamp()`: `--step--1` 0.78–0.84rem, `--step-0` ~1rem body, `--step-1`, `--step-2`, `--step-3`, `--step-4` (section titles up to 5.6rem), and `--display` (name, up to 12.5rem; 9.4rem when the ledger sits beside it).
- Display type uses tight tracking (−0.055em) and 0.86 line height. The surname is outlined (`-webkit-text-stroke`) so the hero reads as two weights of the same word.
- Body is capped at ~46–70ch. Headings use `text-wrap: balance`, paragraphs `pretty`.

## Space, grid, shape

- 4px base: `--s-1` 0.25rem → `--s-10` 9rem. Sections are separated by `--s-10` and a hairline with a mono index (`01`, `02`…).
- Container max 1320px; gutter `clamp(16px, 4vw, 48px)`.
- Layouts: hero `1fr / 360px` ledger (≥1000px); about `7fr / 5fr`; experience `4fr / 8fr` with a sticky meta column; projects `5fr / 7fr`, alternating sides, with sticky media.
- Breakpoints: 640 (diagrams side by side), 900 (desktop nav, two-column sections), 1000 (hero ledger, project grid).
- Radius: 4px (focus, small), 10px (diagram nodes), 16px (frames, panels), pills for tags and buttons.
- No drop shadows: depth comes from hairlines and surface steps.

## Motion

| Token | Value |
| --- | --- |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)`: entrances, hovers |
| `--ease-io` | `cubic-bezier(0.65, 0, 0.35, 1)`: menu wipe, flow pulses |
| `--t-fast` / `--t-base` / `--t-slow` | 160 / 320 / 720 ms |

- **Entrance:** name words rise out of line masks (90ms stagger); the rest fades up (70ms stagger). The whole hero settles in about 1.2s, with no blocking intro.
- **Scroll:** sections reveal once (IntersectionObserver). A scroll-progress bar, the nav solidifying, the outlined surname drifting and project screenshots settling from 1.1× are all CSS scroll-driven animations, guarded by `@supports` so other browsers get a static result.
- **Interaction:** buttons fill from below and arrows nudge; a magnetic pull on primary CTAs and the email, plus a cursor spotlight on the hero and project frames (fine pointers only); animated underlines on nav links; counting numbers in the ledger.
- **Data-flow pulses** travel down the Cloud IDE diagram to show request direction.
- **Only `transform`, `opacity`, `clip-path` and `background-position` animate**, so nothing causes layout shift (Lighthouse CLS 0).
- `prefers-reduced-motion: reduce` turns every animation and transition off, shows all content immediately and keeps every state.

## Components

`btn` (default / `btn-primary` / `btn-ghost` / `btn-sm`), `icon-btn`, `link-arrow`, `tags`, `bullets` (lime dash), `section-head`, `ledger` + `stat`, `chapter` (in-short summary + collapsible `case` details, `status` badge, `chapters-bar` with Expand all), `skill-btn` + `skill-panel` (skills with evidence), `project` + `frame` (browser chrome), `diagram` (`flow` with selectable layers and a `flow-explain` panel, `stores`, `sj`), `skill-row`, `menu`.
