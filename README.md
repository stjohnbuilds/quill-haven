# Quill Haven

A quiet writing laptop. It opens to a logo and only allows chosen writing apps.

- `extension/`: the bar, app menu, settings and website lock
- `helper/`: start screen, Wi-Fi, power and updates
- `system/`: laptop settings (login, battery, site rules)
- `version.json`: the version the laptop checks for

To release a change: raise the version in `version.json`, `extension/manifest.json` and `extension/content.js`, run `python3 publish.py`, then push. On the laptop, press Update.
