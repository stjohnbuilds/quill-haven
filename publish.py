import hashlib
import json

VERSION = "1.19"
FILES = [("home.html", "helper/home.html"), ("offline.html", "helper/offline.html"),
         ("launch-home.sh", "helper/launch-home.sh"), ("run-helper.sh", "helper/run-helper.sh")]
FILES += [("extension/" + n,) * 2 for n in
          ("apps.js", "background.js", "content.js", "manifest.json", "shell.css")]


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


with open("helper/helper-manifest.json", "w") as f:
    json.dump({"version": VERSION, "sha256": sha("helper/helper.py"),
               "extras": [{"name": n, "src": s, "sha256": sha(s)} for n, s in FILES]}, f, indent=2)

SYSTEM = [("01-quillhaven.conf", "/etc/tlp.d/"), ("quill-haven.json", "/etc/chromium/policies/managed/"),
          ("quill-haven.json", "/etc/chromium-browser/policies/managed/")]
with open("helper/device-manifest.json", "w") as f:
    json.dump({"version": "6", "files": [{"name": n, "dest": d + n, "mode": "644", "sha256": sha("helper/" + n)}
                                         for n, d in SYSTEM]}, f, indent=2)
