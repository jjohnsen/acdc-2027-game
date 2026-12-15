# ACDC 2027 design guide

The game has two styles. **FireRed is the world. ACDC is the event around it.**
FireRed styling follows the game's current UI. ACDC styling comes from
[arcticclouddeveloperchallenge.net](https://www.arcticclouddeveloperchallenge.net/),
copied 15 December 2026.

Open [preview.html](preview.html) to see both. Values are in [tokens.css](tokens.css).

## Which style to use

| Surface | Style |
|---|---|
| Maps, characters, items | FireRed pixel art only |
| Dialogue, signs, Start menu | FireRed frames, colors and monospace text |
| Title, login, loading, scoreboard, event info | ACDC |
| Organizer tools | Plain and readable, with ACDC colors |

Use one style per surface. To show ACDC inside the world, draw it as a FireRed
object: a navy banner, a yellow and blue sign, the Antlers in a trophy case.
Never place a photo, smooth logo or web button on a map.

## ACDC colors

| Token | Value | Use |
|---|---|---|
| `--acdc-navy` | `#102c52` | Main background, headings on light |
| `--acdc-slate` | `#314052` | Thin info bar at the top |
| `--acdc-red` | `#d90000` | Main button |
| `--acdc-red-hover` | `#ff1717` | Button hover |
| `--acdc-gold` | `#dda600` | Headings on navy |
| `--acdc-yellow` | `#ffca02` | Logo fill, highlights and focus rings on navy |
| `--acdc-blue` | `#316eb5` | Logo outline, links on light |
| `--acdc-blue-dark` | `#1d508c` | Logo shadow, pixel-art shading |
| `--acdc-snow` | `#f5f8fa` | Light background |

Contrast, where normal text needs at least 4.5:

| Pair | Ratio |
|---|---|
| White on navy | 14.0 |
| Yellow on navy | 9.1 |
| Gold on navy | 6.3 |
| White on red | 5.3 |
| Blue on snow-white dialogue | 5.0 |
| White on hover red | 3.9, so use it for hover only |
| Red on navy | 2.6, so never use red text on navy |
| Gold on snow | 2.1, so use navy headings on light |

The website does use gold headings on a light background. Do not copy that.

## FireRed colors

| Part | Fill | Text | Edge | Highlight |
|---|---|---|---|---|
| Dialogue | `#f7fbfa` | `#26363e` | `#526e78` | `#bdced5` |
| Sign | `#fff3d4` | `#48312c` | `#94644b` | `#d3a56e` |
| Start menu | `#ffffff` | `#626262` | `#626262` | `#d5d5cd` |

Do not recolor these frames navy or gold. They make the game feel like FireRed.

## Type

| Use | Font |
|---|---|
| ACDC headings | Inter 700, 32–45 px |
| ACDC text | Space Grotesk 400 or 700, 16 px, line height 1.6 |
| ACDC buttons | Space Grotesk 700, 12 px, uppercase, 2 px letter spacing |
| Dialogue, signs, menus | `ui-monospace, 'Courier New', monospace` with a 1 px hard shadow |

Both web fonts are on Google Fonts. Some website subpages use Open Sans and
Montserrat. Those are leftovers, so do not add them.

## Components

- **ACDC button:** red, square corners, white uppercase text, 18 × 40 px padding.
  One per screen. Focus ring: 3 px yellow.
- **ACDC panel:** navy, gold heading, white text. Over the hero art, fade from
  transparent to navy so text stays readable.
- **FireRed box:** 4 px edge, 3 px inner highlight, 2 px outer line and corners
  of 2–6 px. No gradients, blur or soft shadows.
- **Pixel art:** scale by whole numbers with `image-rendering: pixelated`. The
  Start menu uses `--px`, one GBA pixel on a 240 × 160 screen.

## Logos

| File | Use |
|---|---|
| [acdc-2027.svg](assets/logos/acdc-2027.svg) | Title screen and main brand moments |
| [acdc-logo.svg](assets/logos/acdc-logo.svg) | White logo with full name, on navy |
| [acdc-wordmark-white.png](assets/logos/acdc-wordmark-white.png) | Small sizes, on navy |
| [venue-soria-moria.png](assets/logos/venue-soria-moria.png) | Venue logo, on dark |

- The 2027 logo has a black subtitle. Place it on sky or a light background. On
  navy, use the white logo.
- Show the 2027 logo at least 320 px wide, or the subtitle is unreadable.
- Do not stretch, recolor, rotate or add effects to logos.

## Pictures

| Files | Use |
|---|---|
| [hero-2027.png](assets/art/hero-2027.png) | Title, login and loading background. Crop from the center. |
| [price-tag.png](assets/art/price-tag.png) | Prices, shop or points outside the map |
| [photos/](assets/photos/) | Event info and credits. Good references for pixel art. |
| [sponsors/](assets/sponsors/) | Sponsor credits |

- Do not use graphics from earlier themes, such as Minecraft from 2026. Check
  screens and decorations in photos too.
- Photos show real people. Ask them before turning a photo into a game character.
- Use sponsor logos unchanged. Files ending in `-white` need a dark background.
  Put the rest on white. The Untethered365 file has white text on a gray box, so
  ask for a better one. Confirm the 2027 sponsor list with the organizers first.
- The photos and the Evidi logo are scaled down to at most 1600 px. The
  originals are on the website.

## ACDC things to draw as pixel art

| From ACDC | In the world |
|---|---|
| The Antlers, the award the winners must defend | Trophy case or final prize |
| Soria Moria, a brick hotel above Oslo | Final challenge building |
| Snow, spruce forest and the Oslo fjord | A winter route |
| Navy, yellow and blue from the logo | Banners, flags and team house trim |

## Words

- Event name: "Arctic Cloud Developer Challenge", then "ACDC" or "ACDC 2027".
- Event facts: 21–24 January 2027, Soria Moria, Oslo. Nonprofit and community-driven.
- ACDC surfaces are direct and warm: "No team yet? No problem."
- Text in the world follows [LORE.md](../LORE.md) and the `game-dialogue` skill.

## Add an asset to the game

Files here are sources and are not deployed. Copy only what you use into
`acdc-rpgjs-game/public/`, and resize it first. The hero image is 1.5 MB, so
convert it to WebP.
