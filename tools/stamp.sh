#!/bin/sh
# Setter ny versjon i sw.js ut fra innholdet, så installerte apper får tilbud om oppdatering
cd "$(dirname "$0")/.." || exit 1
v=$(cat index.html app.css *.webmanifest data.js nosleep.js core.js app.js studio.js bead.js library.json icons/*.png | sha256sum | cut -c1-10)
sed -i "s/^const VERSION='.*'/const VERSION='$v'/" sw.js && echo "Versjon $v"
