# everything the living scene loads, one render at a time: all.sh rendered-folder [door: only what shows the doorway]
# rendered-folder must be an absolute path. Needs build/textures/ (clouds, water, noise .jpg) first, see ../air/air.sh
S=$1;W=${2:-all};mkdir -p "$S";cd "${0:A:h}/../r3"
for a in "vast 0" "open -1" "door 18"; do set -- ${=a};[[ $W == door && $1 != door ]] && continue
 for v in "p 1290 2484 64" "l 2560 1600 64"; do V=(${=v}); X=(); [[ $1 == door ]] && X=("table-$V[1]"); node live.mjs "$S" "$V[2]" "$V[3]" "$2" "$V[4]" "$1-$V[1]" "${X[@]}" || exit 1; echo $1 $V[1]; done; done
st(){ echo "[{\"t\":0.4,\"name\":\"S-vast-$1\",\"o\":{\"pass\":56,\"sub\":5,\"shut\":0}},{\"t\":-1,\"name\":\"S-open-$1\",\"o\":{\"pass\":56,\"sub\":5,\"shut\":0}},{\"t\":18,\"name\":\"S-door-$1\",\"o\":{\"pass\":72,\"sub\":5,\"shut\":0}},{\"t\":18,\"name\":\"S-bright-$1\",\"o\":{\"pass\":72,\"sub\":5,\"shut\":0,\"glow\":1.45}}]" }
node stills.mjs "$S" 1290 2484 "$(st p)" && node stills.mjs "$S" 2560 1600 "$(st l)" || exit 1
node walk.mjs "$S" p 576 1110 24 && node walk.mjs "$S" l 1360 850 24 && echo ALLDONE
