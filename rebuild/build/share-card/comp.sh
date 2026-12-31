# comp.sh n logoX logoY logoW : 2400x1260 frame f<n>.png -> 1200x630 share picture with the church's logo
# set WORK (the folder holding f<n>.png) and LOGO (the logo png) first. Writes b<n>.png, s<n>.png, s<n>.jpg, t<n>.png, c<n>.png and k.png, q.png into WORK (overwriting files of those names)
cd "${WORK:?folder holding f<n>.png}"; X=$2;Y=$3;W=$4;H=$((W*162/700))
magick "f$1.png" -resize 1200x630 -unsharp 0x0.5+0.4+0 "b$1.png"
# the sky goes quiet behind the letters: stars softened, a little darker, no edge to see
magick -size 1200x630 xc:black -colorspace Gray -fill white -draw "roundrectangle $((X-10)),$((Y-16)),$((X+W+16)),$((Y+H+18)) 30,30" -blur 0x26 k.png
magick "b$1.png" -statistic Median 9x9 -blur 0x4 -evaluate multiply 0.86 q.png
magick "b$1.png" \( q.png k.png -alpha off -compose CopyOpacity -composite \) -compose over -composite \( "${LOGO:?path to the logo png}" -resize "${W}x" \) -geometry "+$X+$Y" -composite "s$1.png"
magick "s$1.png" -strip -sampling-factor 4:4:4 -interlace JPEG -quality 88 "s$1.jpg"; ls -l "s$1.jpg" | awk '{print $5}'; magick "s$1.jpg" -resize 300x "t$1.png"; magick "s$1.jpg" -gravity center -crop 630x630+0+0 +repage -resize 300x "c$1.png"
