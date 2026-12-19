"""Schermafbeeldingen van een testpagina. Gebruik: browser-python kijk.py <url> <js-lijst als json: [[uitdrukking, bestandsnaam], ...]>"""
import json, sys
from playwright.sync_api import sync_playwright
url, stappen = sys.argv[1], json.loads(sys.argv[2])
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    p = b.new_page(viewport={"width": 1280, "height": 720})
    p.on("console", lambda m: print("console:", m.text) if m.type in ("error", "warning") else None)
    p.on("pageerror", lambda e: print("FOUT:", e))
    p.goto(url)
    p.wait_for_function("window.klaar", timeout=60000)
    for js, naam in stappen:
        print(naam, p.evaluate(js))
        if naam: p.screenshot(path=f"/tmp/{naam}.png")
    b.close()
