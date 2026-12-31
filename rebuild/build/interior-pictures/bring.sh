#!/bin/bash
# puts the drawn church into the page: bring.sh folder-with-the-finished-pictures site-folder
# the folder holds turn.webp, turn-p.webp, floor-tile.webp, sun.webp, glow.webp and turn-places.js
# WARNING: this OVERWRITES img/round.webp, img/round-p.webp, img/floor.webp, img/sun.webp, img/glow.webp and turn.js in the site folder you give it. Use a copy, not your only copy.
F=${1:?folder with the finished pictures};S=${2:?site folder}
cp "$F/turn.webp" "$S/img/round.webp" && cp "$F/turn-p.webp" "$S/img/round-p.webp" && cp "$F/floor-tile.webp" "$S/img/floor.webp" && cp "$F/sun.webp" "$F/glow.webp" "$S/img/" && sed -e "/^\/\/ THE FLOOR/,\$d" -e "/^export const PICTURE/d" "$F/turn-places.js" > "$S/turn.js" && ls -la "$S"/img/round*.webp "$S"/img/floor*.webp "$S/turn.js"
