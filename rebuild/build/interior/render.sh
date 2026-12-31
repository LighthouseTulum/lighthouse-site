#!/bin/bash
# Draws the round church inside, on the machine you run it on (Blender 5, Cycles on the GPU).
# usage: render.sh TAG SCALE SPP STRIPS [CUT] ["extra scene arguments"]
#   TAG    a name for this render; its files are called turn-TAG.png and turn-TAG.json
#   SCALE  1 = 1000 px per unit; the finished picture is 1000*SCALE px wide (4.6 = 4600 px)
#   SPP    samples per pixel (150 for the final picture)
#   STRIPS the picture is drawn in this many upright strips and joined, to keep memory low
#   CUT    metres cut out of the wall between two arches (.9 for the final picture)
#   extra  one quoted string of scene arguments, for example "w1=5.7" or "w1=5.7 sun=0" or "w1=5.7 lamps=0"
# The final picture of the site:  render.sh final 4.6 150 6 .9 "w1=5.7"
# The sun and lamp shares are made from small renders:
#   render.sh all 1.15 100 3 .9 "w1=5.7"   render.sh nosun 1.15 100 3 .9 "w1=5.7 sun=0"   render.sh nolamps 1.15 100 3 .9 "w1=5.7 lamps=0"
# Environment: BLENDER (the program; default /Applications/Blender.app/Contents/MacOS/Blender),
#   OUT (the folder for the results; default ./out), LH_ASSETS (default: the assets folder beside this script).
# Run one render at a time. A strip already drawn is kept, so a stopped run carries on, but only when
#   its scale, samples, strip count, cut and extra arguments are exactly the same as now; otherwise it is drawn again.
# If joining or finishing fails, the script says so, prints no DONE and exits with a number above 0.
# A result of the same TAG from an earlier run is moved into OUT/old-results/ first, so an old picture is never mistaken for the new one.
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
t=${1:?tag};s=${2:?scale};n=${3:?samples};k=${4:?strips};cut=${5:-0};extra=${6:-}
case $t in */*) echo "TAG must not contain /" >&2;exit 2;; esac
case $k in ''|*[!0-9]*) echo "STRIPS must be a whole number above 0, not '$k'" >&2;exit 2;; esac
[ "$((10#$k))" -gt 0 ] || { echo "STRIPS must be a whole number above 0, not '$k'" >&2;exit 2; }
k=$((10#$k))
case $s in ''|.|*[!0-9.]*|*.*.*) echo "SCALE must be a number such as 1.15, not '$s'" >&2;exit 2;; esac
w=$(python3 -c "print(int(1000*float('$s')))") && [ "$w" -gt 0 ] || { echo "SCALE must be a number above 0, not '$s'" >&2;exit 2; }
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
B=$(command -v "$B") || { echo "Blender not found at ${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}: set BLENDER to its path or a program name" >&2;exit 2; }
OUT=${OUT:-$PWD/out};mkdir -p "$OUT/work" || exit 2;OUT=$(cd "$OUT" && pwd);W=$OUT/work
# the extra arguments: split on spaces, but never expand * or ? into file names
set -f;X=($extra);set +f
want="scale=$s spp=$n strips=$k cut=$cut extra=$extra"
L=()
for((i=0;i<k;i++));do f=$W/turn-$t-$i
  if grep -qs RENDER "$f.log" && [ -s "$f.png" ] && [ "$(cat "$f.args" 2>/dev/null)" = "$want" ];then echo "strip $i: kept"
  else
    printf '%s\n' "$want" >"$f.args"
    nice -n 15 "$B" -b --disable-autoexec --python "$HERE/church.py" -- view=turn scale="$s" spp="$n" cut="$cut" ${X[@]+"${X[@]}"} strip="$i/$k" out="$f.png" >"$f.log" 2>&1
    grep -q RENDER "$f.log" || { echo "strip $i failed; see $f.log" >&2;grep -E 'STOP|Error|line ' "$f.log" | tail -5 >&2;exit 5; }
    echo "strip $i: $(grep RENDER "$f.log")"
  fi
  L+=("$i/$k:$f.png")
done
# move an older result of this TAG aside (never deleted), so a failure below cannot leave it looking new
stamp=$(date +%Y%m%d-%H%M%S)-$$
for old in "$W/turn-$t.png:joined-" "$OUT/turn-$t.png:" "$OUT/turn-$t.json:";do
  p=${old%%:*};pre=${old##*:}
  if [ -e "$p" ];then mkdir -p "$OUT/old-results" && mv "$p" "$OUT/old-results/$stamp-$pre$(basename "$p")" || { echo "could not move the old result $p aside" >&2;exit 2; }
    echo "moved the old $(basename "$p") to $OUT/old-results/"; fi
done
step() { # step NAME PATTERN OUTFILE EXITCODE program-and-arguments...: run it, show the short log, fail loudly
  local name=$1 pat=$2 res=$3 code=$4 log rc;shift 4;log=$W/turn-$t.$name.log
  nice -n 15 "$@" >"$log" 2>&1;rc=$?
  grep -E "$pat|Error|line " "$log"
  if [ "$rc" -ne 0 ] || ! grep -q "$pat" "$log" || [ ! -s "$res" ];then
    echo "FAILED at the $name step (Blender exit $rc); no new picture was made. See $log" >&2;tail -5 "$log" >&2;exit "$code";fi
}
step stitch JOINED "$W/turn-$t.png" 6 "$B" -b --disable-autoexec --python-exit-code 1 --python "$HERE/stitch.py" -- "$W/turn-$t.png" "$w" "${L[@]}"
step post POST "$OUT/turn-$t.png" 7 "$B" -b --disable-autoexec --python-exit-code 1 --python "$HERE/post_turn.py" -- "$W/turn-$t.png" "$OUT/turn-$t.png"
[ -s "$W/turn-$t-0.png.json" ] && cp "$W/turn-$t-0.png.json" "$OUT/turn-$t.json" || { echo "FAILED: the file with the arch places (turn-$t-0.png.json) is missing; see $W/turn-$t-0.log" >&2;exit 8; }
echo "DONE: $OUT/turn-$t.png and $OUT/turn-$t.json"
