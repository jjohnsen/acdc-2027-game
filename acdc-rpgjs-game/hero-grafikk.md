# Agentinstruks for heltegrafikk i RPGJS

Lag en spillbar figur fra brukerens portrett eller beskrivelse. Lever ett
spriteark med 12 bilder som kan brukes direkte i spillet. Filstiene under
er relative til `acdc-rpgjs-game/`.

## 1. Finn uttrykket

Åpne [jaj.png](public/spritesheets/jaj.png) som referanse for størrelse,
proporsjoner, konturer og plassering av føttene. Velg to eller tre kjennetegn
som er lette å se i 32 × 32 piksler, for eksempel hårfasong, briller og
jakkefarge. Bruk samme fargepalett, klær og kroppsbygning i alle retninger.
Tegn først figuren forfra i hvile og sjekk at den er gjenkjennelig i faktisk
spillstørrelse.

## 2. Lag spritearket

Lagre en **96 × 128 piksler PNG med gjennomsiktig bakgrunn** som
`public/spritesheets/<grafikk-id>.png`. Bruk tre kolonner og fire rader med
32 × 32 piksler per rute, uten mellomrom eller ytterkant.

| Rad fra toppen | Venstre rute | Midtrute | Høyre rute |
| --- | --- | --- | --- |
| 1 · Ned, mot spilleren | Steg A | Hvile | Steg B |
| 2 · Mot venstre | Steg A | Hvile | Steg B |
| 3 · Mot høyre | Steg A | Hvile | Steg B |
| 4 · Opp, med ryggen til | Steg A | Hvile | Steg B |

- Tegn én hel figur i hver rute. Sentrer kroppen og hold foten som står
  på bakken på samme grunnlinje gjennom stegene.
- Bytt fremste fot mellom steg A og B. La motsatt arm svinge frem.
  Behold asymmetriske detaljer på riktig side av kroppen i begge profilene.
- Bruk nærmeste nabo (nearest-neighbor) ved skalering. Fjern hjelpelinjer,
  tekst og bakgrunn. Sjekk at hår, hender og sko holder seg innenfor hver rute.

## 3. Koble figuren til spillet når oppdraget omfatter integrasjon

Gi en ny figur en egen grafikk-ID. Den eksisterende [hero.png](public/spritesheets/hero.png)
brukes av både NPC-er og spillere uten egen grafikk. Erstatt den bare når
brukeren ber om å endre standardfiguren.

Legg en ny oppføring i `spritesheets` i
[config.client.ts](src/config/config.client.ts). Bytt ut `mina` i eksemplet
med valgt grafikk-ID.

```ts
{
  id: 'mina',
  image: 'spritesheets/mina.png',
  ...Presets.RMSpritesheet(3, 4)
}
```

Hvis brukeren har angitt en spillerkonto, sett `graphic` på den kontoen i
[accounts.ts](src/modules/main/accounts.ts) til samme grafikk-ID. Behold
kontoens ID, navn, rolle og lag.

## 4. Kontroller og lever

1. Sjekk PNG-format, gjennomsiktighet og mål. Se gjennom alle 12 rutene.
   Spill av hver rad i rekkefølgen **2 → 1 → 2 → 3 → 2** og se etter
   uønskede hopp, avkuttede piksler og identiske steg.
2. Ved integrasjon, følg [spillets sjekkliste](AGENTS.md#local-preview)
   og [rutinen for delt forhåndsvisning](../AGENTS.md#shared-local-preview).
   Bygg spillet på nytt og bekreft at nettleseren mottar en PNG. Sjekk
   at riktig figur vises i hvile, går i alle fire retninger og stopper
   i midtruten for siste retning.
3. Oppgi filsti, grafikk-ID, eventuell tilknyttet konto og hvilke kontroller
   du utførte. Si fra dersom noe gjenstår å teste.
