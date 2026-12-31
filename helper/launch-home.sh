#!/usr/bin/env bash

xset s off 2>/dev/null; xset -dpms 2>/dev/null; xset s noblank 2>/dev/null

rfkill unblock wifi 2>/dev/null || true
nmcli radio wifi on 2>/dev/null || true

BROWSER="$(command -v chromium || command -v chromium-browser || echo chromium)"

pgrep -f unclutter >/dev/null || unclutter -idle 2 -root &

pgrep -f run-helper.sh >/dev/null || "$HOME/.local/share/quill-haven/run-helper.sh" &

pgrep -x xfwm4 >/dev/null || xfwm4 --compositor=off &

pgrep -x xfsettingsd >/dev/null || xfsettingsd &

RES=$(xdpyinfo 2>/dev/null | awk '/dimensions:/{print $2}')
if [ -z "$RES" ]; then
  RES=$(xrandr 2>/dev/null | grep '\*' | head -1 | awk '{print $1}')
fi
W=${RES%x*}
H=${RES#*x}
SIZE_FLAGS=""
if [ -n "$W" ] && [ -n "$H" ]; then
  SIZE_FLAGS="--window-position=0,0 --window-size=$W,$H"
fi

EXT_DIR="$HOME/.local/share/quill-haven/extension"
EXT_FLAGS=""
if [ -f "$EXT_DIR/manifest.json" ]; then
  EXT_FLAGS="--load-extension=$EXT_DIR"
fi

HOME_URL="http://127.0.0.1:8137/home"
for _ in $(seq 1 20); do curl -fsS --max-time 1 -o /dev/null "$HOME_URL" && break; sleep 0.5; done
curl -fsS --max-time 1 -o /dev/null "$HOME_URL" || HOME_URL="https://docs.google.com"
VER_URL="https://www.google.com/generate_204"
OFFLINE_PAGE="$HOME/.local/share/quill-haven/offline.html"

is_online() { curl -fsS --max-time 2 -o /dev/null "$VER_URL"; }

if nmcli radio wifi 2>/dev/null | grep -qi disabled; then
  :
else
  for _ in $(seq 1 6); do
    is_online && break
    sleep 1
  done
fi

if ! cmp -s "$EXT_DIR/background.js" "$HOME/.quill-profile/background.js"; then
  rm -rf "$HOME/.quill-profile"/*/"Service Worker"
  cp "$EXT_DIR/background.js" "$HOME/.quill-profile/" 2>/dev/null
fi
TARGET="$HOME_URL"
if ! is_online && [ -f "$OFFLINE_PAGE" ]; then TARGET="file://$OFFLINE_PAGE"; fi
"$BROWSER" \
  --kiosk \
  --start-fullscreen \
  $SIZE_FLAGS \
  $EXT_FLAGS \
  --user-data-dir="$HOME/.quill-profile" \
  --no-first-run --noerrdialogs --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-features=TranslateUI,LocalNetworkAccessChecks \
  --overscroll-history-navigation=1 \
  --disable-pinch \
  "$TARGET"
sleep 2
exec bash "$HOME/.local/share/quill-haven/launch-home.sh"
