# TODO

Paths are relative to `acdc-rpgjs-game/src/`.

## Before launch

### Check passwords at login

Any password works and the account ID is the token, so anyone can sign in as an
organizer. The role checks below protect nothing until this is fixed.

- [ ] Send credentials from `client.ts` to a server endpoint that returns a signed token.
- [ ] Verify the token in `auth()` in `modules/main/server.ts`.
- [ ] Remove the `console.log` in `client.ts` that prints the password.

### Restrict the debug tools to organizers

Any player can change their quest progress with `N` and see collisions with `M`.

- [ ] Check the organizer role on the server in `toggleProgressOverlay`, in each of its
      `gui.on` handlers, and for `map-overlay` in `modules/main/player.ts`. Clients can
      send these messages without the keys.
- [ ] Test that other roles can't open the overlay or change progress.
- [ ] Ignore both keys for other roles in `map-scene.ce`.
- [ ] Decide whether organizers may edit progress in production. If not, reject `set`
      and `reset` in `entries/player-progress.ts` unless a local-only variable is set.

## Session behavior to test

- [ ] Closing the browser removes the player from the map.
- [ ] Losing the network removes the player after the timeout, and reconnecting restores them.
- [ ] Signing in from another browser never duplicates the player. Only sessions in the
      same room are replaced today.
- [ ] Changing map leaves the player in one room only.
- [ ] Progress survives logout and a server restart.
