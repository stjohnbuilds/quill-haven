import hashlib
import json
import re

EXTRAS = {"helper/home.html": "home.html", "helper/launch-home.sh": "launch-home.sh",
          "helper/run-helper.sh": "run-helper.sh"}
EXTRAS.update({"extension/" + n: "extension/" + n for n in ("background.js", "content.js", "logo.woff2", "manifest.json",
                                                           "shell.css")})
SYSTEM = [("01-quillhaven.conf", "/etc/tlp.d/"), ("quill-haven.json", "/etc/chromium/policies/managed/"),
          ("quill-haven.json", "/etc/chromium-browser/policies/managed/")]


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def stamp(path, pattern, new):
    with open(path) as f:
        text = f.read()
    with open(path, "w") as f:
        f.write(re.sub(pattern, new, text, count=1))


def write(path, data):
    with open(path, "w") as f:
        json.dump(data, f, indent=2)


with open("version.json") as f:
    release = json.load(f)
stamp("extension/manifest.json", r'"version": ".*?"', '"version": "%s"' % release["version"])
stamp("extension/content.js", r"version: '.*?', emoji: '.*?'", "version: '%s', emoji: '%s'" % tuple(release.values()))
write("helper/helper-manifest.json", {
    "version": release["version"], "sha256": sha("helper/helper.py"),
    "extras": [{"name": name, "src": src, "sha256": sha(src)} for src, name in EXTRAS.items()]})
write("helper/device-manifest.json", {
    "version": "6",
    "files": [{"name": n, "dest": d + n, "mode": "644", "sha256": sha("helper/" + n)} for n, d in SYSTEM]})
