#!/bin/zsh
# clouds.jpg, water.jpg, noise.jpg from the baked pictures. air.sh baked-folder textures-folder
# first: node bake.mjs air 0 0 baked-folder   (this folder)
T=$1;O=$2;mkdir -p "$O"
j(){ magick "$1" ${=4} -sampling-factor "$5" -quality "$3" -strip -interlace JPEG "$2" }
j "$T/air-clouds.png" "$O/clouds.jpg" 80 "" 4:4:4
j "$T/air-water.png" "$O/water.jpg" 88 "" 4:4:4
j "$T/air-noise.png" "$O/noise.jpg" 86 "" 4:4:4
ls -l "$O" | awk '{print $5,$9}'
