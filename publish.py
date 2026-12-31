import hashlib
import json

VERSION = "1.18"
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

with open("helper/device-manifest.json", "w") as f:
    json.dump({"version": "5", "files": [{"name": "01-quillhaven.conf", "mode": "644",
               "dest": "/etc/tlp.d/01-quillhaven.conf", "sha256": sha("helper/01-quillhaven.conf")}]}, f, indent=2)
