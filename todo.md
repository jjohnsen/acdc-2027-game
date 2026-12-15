# TODO

Paths are relative to `acdc-rpgjs-game/src/`, except `design/` and `acdc-rpgjs-game/`,
which are in the repo root.

## Current work

### Bugs and polish

- [ ] Style the login page and dialog after [design/README.md](design/README.md).
- [ ] Add a favicon: a small Poké Ball like the one in our logo (`design/assets/logos/`).

### Find out what happens when the client loses contact with the server

Try any scenario. The developer server is free to use and stop for this.

- [ ] Test short and long network loss, a server restart, and loss during dialogue, a map
      change and a progress save.
- [ ] Write down what the player sees, what the server does and what needs fixing.
- [ ] Check that the player is removed after the timeout and restored on reconnect.

### Stop server code from reaching the browser

`acdc-rpgjs-game/test/build/production.test.mjs` already searches the client build for two
server-only strings, but only `npm run check:full` runs it, and nothing runs that
automatically.

- [ ] Suggest how to make it a gate, for example in CI or before `npm run deploy`.
- [ ] Suggest a check that catches any server module, not only those two strings.

### Explain our progress storage

We store progress in our own Durable Object (`entries/player-progress.ts`) instead of
RPGJS save slots. It is small and works.

- [ ] Explain the pros and cons of each, and whether to keep ours.

## Before launch

### Check passwords at login

Any password works and the account ID is the token, so anyone can sign in as an
organizer. The role checks below protect nothing until this is fixed.

- [ ] Send credentials from `client.ts` to a server endpoint that returns a signed token.
- [ ] Verify the token in `auth()` in `modules/main/server.ts`.

### Restrict the debug tools to organizers

Any player can change their quest progress with `N` and see collisions with `M`.

- [ ] Check the organizer role on the server in `toggleProgressOverlay`, in each of its
      `gui.on` handlers, and for `map-overlay` in `modules/main/player.ts`. Clients can
      send these messages without the keys.
- [ ] Test that other roles can't open the overlay or change progress.
- [ ] Ignore both keys for other roles in `map-scene.ce`.
- [ ] Decide whether organizers may edit progress in production. If not, reject `set`
      in `entries/player-progress.ts` unless a local-only variable is set.

## Session behavior to test

- [ ] Closing the browser removes the player from the map.
- [ ] Signing in from another browser never duplicates the player. Only sessions in the
      same room are replaced today.
- [ ] Changing map leaves the player in one room only.
- [ ] Progress survives logout and a server restart.
