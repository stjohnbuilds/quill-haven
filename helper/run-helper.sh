#!/usr/bin/env bash
DIR="$HOME/.local/share/quill-haven"
LIVE="$DIR/helper.py"
BAK="$DIR/helper.py.bak"
fails=0
while true; do
  python3 "$LIVE"; rc=$?
  if [ "$rc" -eq 75 ] || [ "$rc" -eq 0 ]; then
    fails=0; continue
  fi
  fails=$((fails + 1))
  if [ "$fails" -ge 2 ] && [ -f "$BAK" ]; then
    cp "$BAK" "$LIVE"; fails=0
  fi
  sleep 3
done
