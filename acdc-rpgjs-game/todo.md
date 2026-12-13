| Test	                    | Forventet resultat                  | Status
| ---                       | ---                                 | ---
| Basisoppsett              |                                     |
| Login	                    | Én spiller opprettes                | 
| Refresh	                | Samme spiller gjenopprettes         |
| Lukk nettleser            | Spilleren fjernes fra kartet        |
| Mist nettverk	            | Spilleren fjernes etter timeout     |
| Reconnect	                | Lagret spiller gjenopprettes        |
| Login fra annen nettleser | Ingen dupliserte spillere           |
| Serverrestart             | Fremdrift beholdes                  |
| Bytte kart	            | Spilleren finnes bare i ett rom     |
| Logout	                | Økten avsluttes og fremdrift lagres |


## Basisoppsett

```
git init .
npx degit rpgjs/starter#v5 . --forc
npm install -D cross-env
package.json -> "dev": "cross-env RPG_TYPE=mmorpg vite",
```

* Verifiser multiplayer lokalt

## MMORPG Account
https://v5.rpgjs.dev/gui/account

## Cloudflare

npm install --save-dev wrangler@latest

> npx wrangler secret put RPGJS_MAP_UPDATE_TOKEN
> npx wrangler types
> npm run build
> npx wrangler deploy --dry-run
> npx wrangler deploy


## Basic teams / Roles support