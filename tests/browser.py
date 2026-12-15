from pathlib import Path
import argparse
import json
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("path", type=Path, nargs="?", default=Path("dist/SlipPost.html"))
parser.add_argument("--channel")
parser.add_argument("--screens", type=Path)
args = parser.parse_args()
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=args.channel)
    page = browser.new_page(offline=True, viewport={"width": 1400, "height": 950})
    page.set_default_timeout(7000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda req: errors.append(req.url) if req.url.startswith("http") else None)
    page.goto(args.path.resolve().as_uri())
    loc = page.locator
    for width in (1400, 1024, 820, 320, 390):
        page.set_viewport_size({"width":width, "height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
        if args.screens and width in (1400,390):
            args.screens.mkdir(exist_ok=True, parents=True)
            img = "preview.png" if width == 1400 else "mobile.png"
            page.screenshot(path=args.screens / img, full_page=True)
    assert loc("#score").inner_text()=="0 / 1"
    page.set_viewport_size({"width":1366,"height":940})
    loc("#hint").click()
    assert "4" in loc("#message").inner_text()
    for i in range(3):
        page.keyboard.press("ArrowRight")
    assert loc("#score").inner_text()=="1 / 4"
    loc("#fail").click()
    page.wait_for_function("animation===null && skip>=0")
    assert "偏航" in loc("#message").inner_text()
    loc("[data-dir=R]").click()
    assert loc("#score").inner_text()=="5 / 5"
    assert loc("#advance").is_visible()
    loc("#tape button").first.click()
    assert loc("#loss").input_value()=="0"
    with page.expect_download() as ev:
        loc("#share").click()
    route=ev.value.path().read_bytes()
    assert all(json.loads(route)["arrived"])
    loc("#advance").click()
    assert "白帆" in loc("#harbor").inner_text()
    loc("#browse").click()
    assert loc("#islands button").count()==12
    assert loc("#islands .gold").count()==1
    loc("#islands button").nth(8).click()
    page.evaluate("setTape('UUURRDRD')")
    if args.screens:
        page.screenshot(path=args.screens/"sunset.png",full_page=True)
    loc("#make").click()
    loc("#file").set_input_files({"name":"trip.json","mimeType":"application/json","buffer":route})
    page.wait_for_function("imported==='RRRR'")
    loc("#launch").click()
    assert loc("#score").inner_text()=="5 / 5"
    loc("#reset").click()
    loc("#make").click()
    loc("#draft button").nth(12).click()
    loc("#launch").click()
    assert page.evaluate("board.map[12]")== "#"
    assert page.evaluate("ports.every(([n,t,rows])=>{const b=build(rows);return audit(b,shortest(b).tape).perfect})")
    assert not errors, errors
    browser.close()
    print("PASS offline desktop, mobile, interactions and exports")
