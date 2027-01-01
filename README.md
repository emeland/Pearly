![Pearly](icons/logo.png)

# Pearly

Perlemønster i ekte størrelse på mobil og nettbrett. Legg enheten under et klart perlebrett og perle rett på mønsteret.

**Åpne appen:** https://emeland.github.io/Pearly/

## Installer på Android

1. Åpne lenken i Chrome.
2. Trykk på menyen (⋮) og velg «Legg til på startskjermen» eller «Installer app».
3. Gå til Innstillinger i appen og kalibrer skjermen med et bankkort.

Appen virker uten nett etter første besøk. Når det kommer en ny versjon, dukker knappen «Ny versjon – oppdater nå» opp.

## Oppdatere appen

Kjør `tools/stamp.sh` etter endringer, og push til `main`. Skriptet gir `sw.js` nytt versjonsnummer, og det er dette som utløser oppdateringen på enhetene.

## Filer

| Fil | Innhold |
| --- | --- |
| `app.js` | Bibliotek, filter, mønsterside, handleliste, brett, innstillinger |
| `studio.js` | Bilde til perler, tegnebrett, navneskilt, kaleidoskop |
| `bead.js` | Perlemodus, innstillingslinjer, flak, kalibrering, kamera |
| `core.js` | Farger, mønsterformat, bildekonvertering, våken skjerm, lagring |
| `library.json` | Mønstrene |

Kilder og lisenser står i [LICENSES.md](LICENSES.md).
