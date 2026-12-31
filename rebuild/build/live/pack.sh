# pictures from build/r3/live.mjs and walk.mjs -> what the page loads. pack.sh rendered-folder site-folder [walk]
# writes site-folder/live/* and site-folder/img/{vast,open,door,bright}-{p,l}.webp. clouds, water and noise .jpg come from ../air/air.sh
S=$1;W=$2;[[ -n $W ]] || { echo 'usage: pack.sh rendered-folder site-folder [walk]'; exit 1 };O=$W/live;I=$W/img;mkdir -p "$O" "$I";F=ffmpeg
for k in p l; do for a in vast open door; do [[ -f "$S/$a-$k-albedo.png" ]] || continue
 w(){ magick "$S/$a-$k-$1.png" -resize "$2" -quality "$3" -define webp:method=6 "$O/$a-$k-$1.webp" }
 w albedo 100% 74; w sky 100% 66; w low 100% 66; w alpha 100% 88; w depth 50% 86; w glow 50% 78
 magick "$S/$a-$k-sway.png" -resize 25% -blur 0x2 -quality 70 "$O/$a-$k-sway.webp"; done
 [[ -f "$S/table-$k.json" ]] && cp "$S/table-$k.json" "$O/way-$k.json"; done
for a in vast open door bright; do for k in p l; do q=80; [[ $a = bright ]] && q=64; [[ -f "$S/S-$a-$k.png" ]] && magick "$S/S-$a-$k.png" -quality "$q" -define webp:method=6 "$I/$a-$k.webp"; done; done
cp "$S/shore.png" "$O/"
if [[ -n $3 ]]; then for a in "p 34.5" "l 35"; do set -- ${=a}; Z=(); [[ $1 = l ]] && Z=(-x264-params zones=245,541,b=1.5); [[ -s "$S/walk-$1-master.mp4" ]] && $F -v error -y -i "$S/walk-$1-master.mp4" -c:v libx264 -preset slow -crf "$2" "${Z[@]}" -profile:v high -pix_fmt yuv420p -g 30 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart -an "$O/walk-$1.mp4"; done; fi
ls -l "$O" | awk '{print $5,$9}'
