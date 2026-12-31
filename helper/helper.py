#!/usr/bin/env python3
import glob, hashlib, json, os, shutil, subprocess, tempfile, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = "https://raw.githubusercontent.com/stjohnbuilds/quill-haven/main/"
BROWSER = "chromium" if shutil.which("chromium") else "chromium-browser"
PREFS = os.path.join(HERE, "prefs.json")
updating = threading.Lock()


def run(*args, timeout=15):
    try:
        r = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
        return r.returncode == 0, (r.stdout if r.returncode == 0 else r.stderr or r.stdout).strip()
    except (OSError, subprocess.TimeoutExpired) as e:
        return False, str(e)


def read(path, default=b""):
    try:
        with open(path, "rb") as f:
            return f.read()
    except OSError:
        return default


def number(path):
    return int(read(path).strip() or 0)


def fetch(path):
    with urllib.request.urlopen(REPO + path, timeout=15) as r:
        return r.read()


def close_browser():
    subprocess.Popen(["pkill", "-x", BROWSER])


def changed(entries):
    files = []
    for src, dest, want in entries:
        if hashlib.sha256(read(dest)).hexdigest() != want:
            blob = fetch(src)
            if hashlib.sha256(blob).hexdigest() != want:
                raise ValueError(src)
            files.append((dest, blob))
    return files


def install_system(files):
    with tempfile.TemporaryDirectory() as tmp:
        rows = []
        for i, (dest, blob) in enumerate(files):
            with open(os.path.join(tmp, str(i)), "wb") as f:
                f.write(blob)
            rows.append("%d\t%s\t644\n" % (i, dest))
        with open(os.path.join(tmp, "files.tsv"), "w") as f:
            f.writelines(rows)
        return run("sudo", "-n", "/usr/local/bin/qh-admin", tmp, timeout=30)[0]


def install(files):
    for dest, blob in files:
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        with open(dest + ".tmp", "wb") as f:
            f.write(blob)
            f.flush()
            os.fsync(f.fileno())
        if dest.endswith(".py"):
            compile(blob, dest, "exec")
            shutil.copyfile(dest, dest + ".bak")
        os.chmod(dest + ".tmp", 0o755 if dest.endswith(".sh") else 0o644)
    for dest, _ in files:
        os.replace(dest + ".tmp", dest)


def update(version):
    man, system = (json.loads(fetch("helper/%s-manifest.json" % n)) for n in ("helper", "device"))
    if man["version"] != version:
        raise ValueError("not published yet")
    extras = [(e["src"], os.path.join(HERE, e["name"]), e["sha256"]) for e in man["extras"]]
    files = changed(extras + [("helper/helper.py", os.path.join(HERE, "helper.py"), man["sha256"])])
    system_files = changed([("helper/" + e["name"], e["dest"], e["sha256"]) for e in system["files"]])
    if system_files:
        install_system(system_files)
    install(files)


def restart():
    time.sleep(1)
    close_browser()
    time.sleep(0.5)
    os._exit(75)


def screen_off():
    run("xset", "+dpms")
    run("xset", "dpms", "force", "off")


def system_info():
    heat, health = 0, 0
    for zone in glob.glob("/sys/class/thermal/thermal_zone*/"):
        if read(zone + "type").strip() in (b"x86_pkg_temp", b"TCPU"):
            heat = max(heat, number(zone + "temp") // 1000)
    for full in glob.glob("/sys/class/power_supply/BAT*/*_full"):
        health = round(100 * number(full) / (number(full + "_design") or 1))
    light = next(iter(glob.glob("/sys/class/backlight/*/")), "")
    brightness = round(100 * (number(light + "brightness") / number(light + "max_brightness")) ** 0.5) if light else 0
    plugged = any(number(source) for source in glob.glob("/sys/class/power_supply/*/online"))
    return {"temp": heat, "health": health, "brightness": brightness, "plugged": plugged, **load_prefs()}


def load_prefs():
    return {"dark": False, "natural": True, "tap": True, "speed": 0, **json.loads(read(PREFS) or b"{}")}


def set_prefs(new):
    prefs = {**load_prefs(), **new}
    with open(PREFS + ".tmp", "w") as f:
        json.dump(prefs, f)
    os.replace(PREFS + ".tmp", PREFS)
    for device in run("xinput", "list", "--id-only")[1].split():
        for name, *values in (("Natural Scrolling Enabled", int(prefs["natural"])),
                              ("Click Method Enabled", int(not prefs["natural"]), int(prefs["natural"])),
                              ("Tapping Enabled", int(prefs["tap"])), ("Accel Speed", prefs["speed"])):
            run("xinput", "set-prop", device, "libinput " + name, *map(str, values))


def set_brightness(percent):
    ok = False
    for light in glob.glob("/sys/class/backlight/*/"):
        value = round(number(light + "max_brightness") * (max(20, min(100, int(percent))) / 100) ** 2)
        ok, _ = run("busctl", "call", "org.freedesktop.login1", "/org/freedesktop/login1/session/auto",
                    "org.freedesktop.login1.Session", "SetBrightness", "ssu",
                    "backlight", light.split("/")[-2], str(value))
    return ok


def wifi_list():
    if run("nmcli", "radio", "wifi")[1] != "enabled":
        return {"radio": False, "networks": []}
    run("nmcli", "dev", "wifi", "rescan")
    saved = {line.rpartition(":")[0].replace("\\:", ":")
             for line in run("nmcli", "-t", "-f", "NAME,TYPE", "connection", "show")[1].splitlines()
             if line.endswith("wireless")}
    nets = {}
    for line in run("nmcli", "-t", "-f", "IN-USE,SIGNAL,SECURITY,SSID", "dev", "wifi", "list")[1].splitlines():
        active, signal, security, ssid = line.split(":", 3)
        ssid = ssid.replace("\\:", ":")
        net = nets.setdefault(ssid, {"ssid": ssid, "signal": 0, "active": False,
                                     "secure": security not in ("", "--"), "saved": ssid in saved})
        net["signal"] = max(net["signal"], int(signal or 0))
        net["active"] |= active == "*"
    nets.pop("", None)
    return {"radio": True, "networks": sorted(nets.values(), key=lambda n: (not n["active"], -n["signal"]))}


def wifi_connect(ssid, password):
    if password:
        ok, message = run("nmcli", "dev", "wifi", "connect", ssid, "password", password, timeout=25)
    else:
        ok, message = run("nmcli", "con", "up", "id", ssid, timeout=25)
        if not ok:
            ok, message = run("nmcli", "dev", "wifi", "connect", ssid, timeout=25)
    if ok:
        return 200, "connected"
    if any(word in message.lower() for word in ("secret", "password", "auth")):
        return 401, "needs-password"
    return 500, message.splitlines()[-1] if message else "Could not connect"


def wifi_disconnect():
    for line in run("nmcli", "-t", "-f", "DEVICE,TYPE", "dev")[1].splitlines():
        if line.endswith(":wifi"):
            return run("nmcli", "dev", "disconnect", line.split(":")[0])[0]
    return False


class Handler(BaseHTTPRequestHandler):
    def trusted(self):
        return self.headers.get("Origin", "chrome-extension://").startswith("chrome-extension://")

    def reply(self, code, body, kind="text/plain"):
        self.send_response(code)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/home":
            page = read(os.path.join(HERE, "home.html"))
            if load_prefs()["dark"]:
                page = page.replace(b"<html", b'<html class="theme-dark"', 1)
            self.reply(200, page, "text/html")
        elif not self.trusted():
            self.reply(403, b"locked")
        elif self.path == "/system":
            self.reply(200, json.dumps(system_info()).encode())
        elif self.path == "/wifi-list":
            self.reply(200, json.dumps(wifi_list()).encode())
        else:
            self.reply(404, b"no")

    def do_POST(self):
        if not self.trusted():
            return self.reply(403, b"locked")
        data = json.loads(self.rfile.read(int(self.headers.get("Content-Length") or 0)) or b"{}")
        actions = {
            "/go-home": close_browser,
            "/sleep": lambda: run("systemctl", "suspend")[0],
            "/reboot": lambda: run("systemctl", "reboot")[0],
            "/poweroff": lambda: run("systemctl", "poweroff")[0],
            "/screen-off": screen_off,
            "/terminal": lambda: subprocess.Popen(["xfce4-terminal", "--drop-down"]),
            "/brightness": lambda: set_brightness(data["value"]),
            "/prefs": lambda: set_prefs(data),
            "/wifi-on": lambda: run("nmcli", "radio", "wifi", "on")[0],
            "/wifi-connect": lambda: wifi_connect(data["ssid"], data.get("password")),
            "/wifi-disconnect": wifi_disconnect,
            "/wifi-forget": lambda: run("nmcli", "connection", "delete", "id", data["ssid"])[0],
            "/apply-update": lambda: self.apply(data["version"]),
        }
        if self.path not in actions:
            return self.reply(404, b"no")
        result = actions[self.path]()
        if not isinstance(result, tuple):
            result = (500, "failed") if result is False else (200, "ok")
        self.reply(result[0], result[1].encode())

    def apply(self, version):
        if not updating.acquire(blocking=False):
            return 200, "ok"
        try:
            update(version)
        except Exception as e:
            updating.release()
            return 503, str(e)
        threading.Thread(target=restart).start()
        return 200, "ok"


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8137), Handler).serve_forever()
