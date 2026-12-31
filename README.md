# Quill Haven

A quiet writing laptop. It opens to a logo and only allows chosen writing apps.

## Rules

1. Keep it small. Remove before adding. No feature without a clear need.
2. Keep it fast, cool and easy on the battery. Nothing runs in the background unless it has to.
3. It must start and work without GitHub. GitHub is only for updates.
4. One project, one place for updates: this one.
5. No names, emails, contacts or passwords. This project is public.
6. No notes in the code. It should be simple enough to read.
7. Every update gets a new version number and a new emoji.
8. Test before publishing. Never delete or rename this project: the Update button needs it.

Built for: Surface Laptop Go, Core i5-1035G1, 8 GB.

## What's here

- `extension/`: the bar, app menu, settings and website lock
- `helper/`: start screen, Wi-Fi, power and updates
- `system/`: laptop settings (login and recovery)
- `version.json`: the version the laptop checks for

## Release an update

Change the version and emoji in `version.json` and `extension/content.js`, and the version in `extension/manifest.json`. If `helper/helper.py` changed, raise `VERSION` in `publish.py`. If `helper/01-quillhaven.conf` or `helper/quill-haven.json` changed, raise the device version there too. Run `python3 publish.py`, then push.
