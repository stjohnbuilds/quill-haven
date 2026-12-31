#!/usr/bin/env bash
DIR="$HOME/.local/share/quill-haven"
PROFILE="$HOME/.quill-profile"
BROWSER="$(command -v chromium || command -v chromium-browser)"
HOME_URL="http://127.0.0.1:8137/home"

exec 2>/dev/null
xset s off -dpms s noblank
rfkill unblock wifi
nmcli radio wifi on
pgrep -f unclutter >/dev/null || unclutter -idle 2 -root &
pgrep -f run-helper.sh >/dev/null || "$DIR/run-helper.sh" &
pgrep -x xfwm4 >/dev/null || xfwm4 --compositor=off &
pgrep -x xfsettingsd >/dev/null || xfsettingsd &

for _ in $(seq 20); do curl -fso /dev/null -m 1 "$HOME_URL" && break; sleep 0.5; done
curl -fso /dev/null -m 1 "$HOME_URL" || HOME_URL="https://docs.google.com"

curl -fso /dev/null -m 9 -d "{}" http://127.0.0.1:8137/prefs

if ! cmp -s "$DIR/extension/background.js" "$PROFILE/background.js"; then
  rm -rf "$PROFILE"/*/"Service Worker"
  cp "$DIR/extension/background.js" "$PROFILE/"
fi

SIZE="$(xdpyinfo | awk '/dimensions:/{sub("x", ",", $2); print $2}')"
grep -q '"dark": true' "$DIR/prefs.json" && DARK="--force-dark-mode"
"$BROWSER" \
  --kiosk \
  --start-fullscreen \
  ${SIZE:+--window-position=0,0 --window-size=$SIZE} \
  --load-extension="$DIR/extension" \
  --user-data-dir="$PROFILE" \
  --no-first-run --noerrdialogs --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-features=TranslateUI,LocalNetworkAccessChecks \
  --overscroll-history-navigation=1 \
  --disable-pinch \
  $DARK \
  "$HOME_URL"
sleep 2
exec bash "$DIR/launch-home.sh"
