"""Собирает все файлы в один build/index.html (необязательно, для публикации одним файлом).
Запуск: python build.py
        python build.py --preview   (build/preview.html без зашифрованных данных, для быстрого просмотра)"""
import re, sys, json, base64, mimetypes, pathlib
PREVIEW = "--preview" in sys.argv
root = pathlib.Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf8")

def css(m):
    t = (root / m.group(1).split("?")[0]).read_text(encoding="utf8").lstrip("\ufeff")
    t = t.replace("url(../bg.jpg)", "url(data:image/jpeg;base64," + base64.b64encode((root / "bg.jpg").read_bytes()).decode() + ")")
    t = t.replace("url(../assets/mira-ui-frame.png)", "url(data:image/png;base64," + base64.b64encode((root / "assets" / "mira-ui-frame.png").read_bytes()).decode() + ")")
    t = t.replace("url(../assets/gordon/gordon-frame-alpha.png)", "url(data:image/png;base64," + base64.b64encode((root / "assets" / "gordon" / "gordon-frame-alpha.png").read_bytes()).decode() + ")")
    kf = root / "assets" / "kyle" / "kyle-ui-frame.png"
    if kf.is_file():
        t = t.replace("url(../assets/kyle/kyle-ui-frame.png)", "url(data:image/png;base64," + base64.b64encode(kf.read_bytes()).decode() + ")")
    cf = root / "assets" / "carl" / "carl-ui-frame.png"
    if cf.is_file():
        t = t.replace("url(../assets/carl/carl-ui-frame.png)", "url(data:image/png;base64," + base64.b64encode(cf.read_bytes()).decode() + ")")
    af = root / "assets" / "alisa" / "alisa-ui-frame.png"
    if af.is_file():
        t = t.replace("url(../assets/alisa/alisa-ui-frame.png)", "url(data:image/png;base64," + base64.b64encode(af.read_bytes()).decode() + ")")
    return "<style>\n" + t + "</style>"
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)

cards = root / "cards.json"
if cards.exists():
    items = json.loads(cards.read_text(encoding="utf8"))
    for it in items:
        for key in ("image", "bg"):
            v = it.get(key) or ""
            if v.startswith("assets/") and (root / v).is_file():
                mime = mimetypes.guess_type(v)[0] or "image/png"
                it[key] = "data:" + mime + ";base64," + base64.b64encode((root / v).read_bytes()).decode()
        for qa in it.get("qa") or []:
            ecq = qa.get("endcard")
            if isinstance(ecq, dict):
                ebq = ecq.get("bg") or ""
                if ebq.startswith("assets/") and (root / ebq).is_file():
                    emq = mimetypes.guess_type(ebq)[0] or "image/png"
                    ecq["bg"] = "data:" + emq + ";base64," + base64.b64encode((root / ebq).read_bytes()).decode()
                sbq = ecq.get("sound") or ""
                if sbq.startswith("assets/") and (root / sbq).is_file():
                    ecq["sound"] = "data:audio/mpeg;base64," + base64.b64encode((root / sbq).read_bytes()).decode()
            for o in qa.get("options") or []:
                ec = o.get("endcard")
                if isinstance(ec, dict):
                    eb = ec.get("bg") or ""
                    if eb.startswith("assets/") and (root / eb).is_file():
                        em = mimetypes.guess_type(eb)[0] or "image/png"
                        ec["bg"] = "data:" + em + ";base64," + base64.b64encode((root / eb).read_bytes()).decode()
                    sb = ec.get("sound") or ""
                    if sb.startswith("assets/") and (root / sb).is_file():
                        ec["sound"] = "data:audio/mpeg;base64," + base64.b64encode((root / sb).read_bytes()).decode()
                v = o.get("emotion") or ""
                if v.startswith("assets/") and (root / v).is_file():
                    mime = mimetypes.guess_type(v)[0] or "image/png"
                    o["emotion"] = "data:" + mime + ";base64," + base64.b64encode((root / v).read_bytes()).decode()
                for i, e in enumerate(o.get("cycleEmo") or []):
                    if e.startswith("assets/") and (root / e).is_file():
                        mime = mimetypes.guess_type(e)[0] or "image/png"
                        o["cycleEmo"][i] = "data:" + mime + ";base64," + base64.b64encode((root / e).read_bytes()).decode()
            for i, e in enumerate(qa.get("cycleEmo") or []):
                if e.startswith("assets/") and (root / e).is_file():
                    mime = mimetypes.guess_type(e)[0] or "image/png"
                    qa["cycleEmo"][i] = "data:" + mime + ";base64," + base64.b64encode((root / e).read_bytes()).decode()
            vv = qa.get("void") or ""
            if vv.startswith("assets/") and (root / vv).is_file():
                mime = mimetypes.guess_type(vv)[0] or "image/png"
                qa["void"] = "data:" + mime + ";base64," + base64.b64encode((root / vv).read_bytes()).decode()
            for i, e in enumerate(qa.get("voidSeq") or []):
                if e.startswith("assets/") and (root / e).is_file():
                    mime = mimetypes.guess_type(e)[0] or "image/png"
                    qa["voidSeq"][i] = "data:" + mime + ";base64," + base64.b64encode((root / e).read_bytes()).decode()
    data = json.dumps(items, ensure_ascii=False).replace("</", "<\\/")
    inject = "<script>window.INLINE_CARDS=" + data + ";</script>\n"
    html = re.sub(r'<script src=', lambda m: inject + m.group(0), html, count=1)

def script(m):
    name = m.group(1).split("?")[0]
    t = (root / name).read_text(encoding="utf8").lstrip("\ufeff")
    if PREVIEW and name.endswith("data.js"):
        t = "const VAULT={};\nconst HINTS={};\n"
    sound = root / "assets" / "sounds" / "glass.mp3"
    if sound.is_file():
        uri = "data:audio/mpeg;base64," + base64.b64encode(sound.read_bytes()).decode()
        t = t.replace('"assets/sounds/glass.mp3"', '"' + uri + '"')
    for f in sorted((root / "assets" / "dino").glob("*.png")):
        uri = "data:image/png;base64," + base64.b64encode(f.read_bytes()).decode()
        t = t.replace('"assets/dino/' + f.name + '"', '"' + uri + '"')
    for f in sorted((root / "assets" / "sounds").glob("*.mp3")):
        uri = "data:audio/mpeg;base64," + base64.b64encode(f.read_bytes()).decode()
        t = t.replace('"assets/sounds/' + f.name + '"', '"' + uri + '"')
    for f in sorted((root / "assets").glob("*.gif")):
        uri = "data:image/gif;base64," + base64.b64encode(f.read_bytes()).decode()
        t = t.replace('"assets/' + f.name + '"', '"' + uri + '"')
    return "<script>\n" + t + "</script>"
html = re.sub(r'<script src="([^"]+)"></script>', script, html)

if re.search(r'push\("[0-9a-f]{32}"\)', (root / "js" / "data.js").read_text(encoding="utf8")):
    print("ВНИМАНИЕ: в js/data.js есть файлы из папки vault/. В одну страницу они не войдут и открываться не будут.")
(root / "build").mkdir(exist_ok=True)
out = root / "build" / ("preview.html" if PREVIEW else "index.html")
out.write_text(html, encoding="utf8")
mb = out.stat().st_size / 1048576
print("Готово: build/%s (%.1f МБ)" % (out.name, mb))
