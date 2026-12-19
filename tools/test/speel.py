"""Start de game in de testbrowser en voer stappen uit.
Gebruik: browser-python speel.py '<json: [[soort, waarde, naam?], ...]>' [breedte hoogte] [touch]
soort: js (uitdrukking uitvoeren en tonen), klik (css-selector), toets (naam), wacht (ms), foto (bestandsnaam)"""
import json, sys
from playwright.sync_api import sync_playwright
stappen = json.loads(sys.argv[1]); w = int(sys.argv[2]) if len(sys.argv) > 2 else 1280; h = int(sys.argv[3]) if len(sys.argv) > 3 else 720
touch = len(sys.argv) > 4
import os
URL = os.environ.get("SPEL_URL", "http://127.0.0.1:8841/index.html")
fouten = []
with sync_playwright() as pw:
    webkit = os.environ.get("SPEL_ENGINE") == "webkit"
    b = pw.webkit.launch() if webkit else pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, device_scale_factor=1, **({} if webkit else {"is_mobile": touch}))
    p = ctx.new_page()
    p.on("console", lambda m: (fouten.append(m.text), print("console:", m.text[:300])) if m.type == "error" else None)
    p.on("pageerror", lambda e: (fouten.append(str(e)), print("FOUT:", str(e)[:600])))
    p.goto(URL)
    try: p.wait_for_function("window.__spel && !document.getElementById('laad')", timeout=60000)
    except Exception as e: print("laden mislukt:", e)
    for st in stappen:
        soort, waarde = st[0], st[1]
        try:
            if soort == "js": print("js>", json.dumps(p.evaluate(waarde), ensure_ascii=False)[:1500])
            elif soort == "klik": p.click(waarde, timeout=5000)
            elif soort == "toets": p.keyboard.press(waarde)
            elif soort == "houd": p.keyboard.down(waarde)
            elif soort == "los": p.keyboard.up(waarde)
            elif soort == "wacht": p.wait_for_timeout(waarde)
            elif soort == "foto": p.screenshot(path=f"/tmp/{waarde}.png")
        except Exception as e: print("STAP MISLUKT", st, str(e)[:400])
    print("fouten:", len(fouten))
    b.close()
