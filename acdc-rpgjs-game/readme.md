# RPG JS Game

This is a project template for [RPGJS](https://rpgjs.dev) apps. It lives at https://github.com/rpgjs/starter/tree/v5.

To create a new project based on this template using [degit](https://github.com/Rich-Harris/degit):

```bash
npx degit rpgjs/starter#5 rpg-app
cd rpg-app
```
## Get started

Install the dependencies...

```bash
cd rpg-app
npm install
npm run dev
```

Navigate to [localhost:5173](http://localhost:5173). You should see your game running. Edit a file in `src`, save it, and reload the page to see your changes.


## Playwright dashboard

Run the setup once in the Coder workspace terminal. On Ubuntu 24.04, install
the libraries that provide `libasound.so.2` and `libgbm.so.1` if missing.

```bash
sudo apt-get update
sudo apt-get install -y libasound2t64 libgbm1
```

Install the CLI and Chromium if you haven't already.

```bash
npm install -g @playwright/cli@latest
playwright-cli install-browser chromium
```

For VS Code port forwarding, start the dashboard in a separate workspace
terminal with both flags set as shown.

```bash
playwright-cli show --port=9223 --host 127.0.0.1
```

From `acdc-rpgjs-game`, `npm run playwright:show` runs this exact command.

In VS Code, forward port `9223` in the **Ports** panel and open the forwarded
address (usually [http://127.0.0.1:9223](http://127.0.0.1:9223)). The dashboard
listens on the workspace loopback interface. Leave the terminal open while
using it and press **Ctrl+C** to stop it.

## Production

### Build with NodeJS

```bash
NODE_ENV=production npm run build
```

Verify that root and subpath production servers can load the sample Tiled map
and bundled UI theme:

```bash
npm run test:production
```

## Resources

[Documentation](https://v5.rpgjs.dev)

## Credits for Sample package assets

### Graphics

[Pipoya](https://pipoya.itch.io)


## Flow

**1. Login**

`src/client.ts`

Account GUI → Sign in → Receive token → Connect to server.

**2. Authentication —&#x20;**`auth()`

`modules/main/server.ts`

Validate token and retrieve account.

Uses: `accounts.ts`

**3. Player initialization —&#x20;**`onAuthSuccess()`

`modules/main/player.ts`

Set name, role, team and synchronized properties.

Uses: `accounts.ts`, `teams.ts`

**4. Connection —&#x20;**`onConnected()`

`modules/main/player.ts`

Set character graphic and enter starting map.

**5. Enter map —&#x20;**`onJoinMap()`

`modules/main/player.ts`

Display player name, team and role.

**6. Gameplay**

`modules/main/player.ts` — `onInput()`

Press `C` to cycle through the available player sprites.

`modules/main/event.ts` — NPC interactions

`src/tiled/` — Maps and terrain

**7. Logout —&#x20;**`signOut()`

Client closes the connection and clears the authentication token.

**8. Disconnect —&#x20;**`onDisconnected()`

`modules/main/player.ts`

Save progress (if implemented) and handle cleanup.

**Map transitions:** `onLeaveMap()` → `auth()` → `onAuthSuccess()` → `onJoinMap()`.

Authentication runs again for each room connection. A successful map transfer is not a logout.

[Authentication lifecycle](https://v5.rpgjs.dev/advanced/auth?utm_source=chatgpt.com) · [Player hooks](https://v5.rpgjs.dev/hooks/server-player-hooks?utm_source=chatgpt.com)

Starter selection and Oak's Deployment Package progress are stored per account in
the `PLAYER_PROGRESS` Durable Object. Apply Wrangler migrations when deploying.
Other player state is not yet covered by account persistence. The browser-only
standalone entry does not provide this storage and cannot start the quest.
