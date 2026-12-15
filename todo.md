# TODO

## Check passwords at login

Sign-in accepts any password, and the account ID is used as the token. Anyone can
play as another account, including organizers. Until this is fixed, the role checks
below don't protect anything.

- In `acdc-rpgjs-game/src/client.ts`, send the credentials to a server endpoint and
  use the signed token it returns. Remove the `console.log` that prints the password.
- In `acdc-rpgjs-game/src/modules/main/server.ts`, verify that token in `auth()`.

## Protect `PLAYER_PROGRESS` overlay and mutations

Currently, pressing `N` opens the `progress-overlay` GUI and allows any connected player to view and mutate `PLAYER_PROGRESS` (`set-starter`, `set-quest`, `reset`). Before shipping to participants, lock this down with server-authoritative checks.

### 1. Enforce organizer role on the server (required)
- In `acdc-rpgjs-game/src/modules/main/progress-overlay.ts`:
  - Check `hasRole(player.id, 'organizer')` at the top of `toggleProgressOverlay(player)` and return early if unauthorized.
  - Re-check `hasRole(player.id, 'organizer')` inside every `gui.on(...)` handler (`refresh`, `set-starter`, `set-quest`, `reset`) so raw WebSocket `gui.interaction` packets cannot bypass the check.
- Add unit tests in `acdc-rpgjs-game/test/oaks-deployment.test.mjs` verifying that non-organizer accounts cannot open the overlay or invoke `set-starter`, `set-quest`, or `reset`.

### 2. Gate mutations behind an environment flag for production (recommended)
- Add an opt-in Worker env variable (e.g. `ENABLE_PROGRESS_DEBUG=true` in `.dev.vars`, omitted in production `wrangler.jsonc`).
- Pass/check the flag in `registerProgressServer` (and/or inside `PlayerProgressObject` in `acdc-rpgjs-game/src/entries/player-progress.ts`) so `action: 'set'` and `action: 'reset'` return `403 Forbidden` when disabled.
- Decide whether organizers in production should have read-only access to the overlay or have it disabled completely when the flag is off.

### 3. Gate client UX for normal players (convenience)
- In `acdc-rpgjs-game/src/modules/main/components/map-scene.ce`:
  - Ignore `KeyN` unless `currentPlayer()?.role() === 'organizer'` so normal players do not emit unused `progress-overlay` actions.
- In `acdc-rpgjs-game/src/modules/main/components/progress-overlay.ce`:
  - Guard rendering with `@if (isOrganizer())` (matching `organizer-hud.ce`) and hide/disable mutation controls if the server reports read-only mode.

### 4. Keep `PlayerProgressObject` internal-only
- Ensure `acdc-rpgjs-game/src/entries/cloudflare.ts` never exposes `PLAYER_PROGRESS` on a public HTTP route; it must only be accessed through the Worker's Durable Object binding from trusted server code.

## Protect map debug overlay (`M`)

Pressing `M` currently triggers the `map-overlay` action and displays map collision hitboxes and marker positions for any player.
- Guard `action === 'map-overlay'` in `acdc-rpgjs-game/src/modules/main/player.ts` with `hasRole(player.id, 'organizer')` on the server so normal players cannot request map overlay geometry.
- Ignore `KeyM` in `acdc-rpgjs-game/src/modules/main/components/map-scene.ce` unless `currentPlayer()?.role() === 'organizer'`.
