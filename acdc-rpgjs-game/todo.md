# Testplan for økter og flerspiller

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
