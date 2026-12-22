import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

live = "live" in sys.argv
url = (
    "https://kettlerunner.github.io/nebi-garage/memory/"
    if live
    else Path("docs/memory/index.html").absolute().as_uri()
)


def check(browser, engine, w):
    p = browser.new_page(viewport={"width": w, "height": 900}, has_touch=w <= 768)
    p.set_default_timeout(4500)
    errors = []
    requests = []
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    p.on(
        "request",
        lambda r: requests.append(r.url) if r.resource_type != "document" else None,
    )
    p.goto(url)
    p.evaluate("document.fonts.ready")

    def tap(s):
        x = p.locator(s).first
        if w <= 768:
            x.tap()
        else:
            x.click()

    def width():
        assert p.evaluate("document.documentElement.scrollWidth") <= w, (
            w,
            p.evaluate("document.documentElement.scrollWidth"),
        )

    def has(s, t):
        assert t in p.inner_text(s), (w, s, t, p.inner_text(s))

    width()
    has("#response", "Right rear. 3 times.")
    assert p.locator("#lines .test").count() == 6
    assert p.locator("#lines .air").count() == 3
    assert p.evaluate(
        """()=>Array.from(document.querySelectorAll('.dot')).every(x=>{let a=x.getBoundingClientRect(),b=x.parentElement.getBoundingClientRect();return a.top>=b.top-3&&a.bottom<=b.bottom+3})"""
    ), (w, "dot out of range")
    if w >= 360:
        assert p.evaluate(
            """()=>{let a=document.querySelector('#dates span:nth-child(3)').getBoundingClientRect(),b=document.querySelectorAll('.service')[1].getBoundingClientRect();return Math.abs(a.left+a.width/2-b.left-b.width/2)<2}"""
        ), (w, "date alignment")
    tap("#jumps button")
    has("#reading", "AIR-W13")
    has("#reading", "70 psi")
    tap("#show")
    has("#rows", "3 of 25")
    tap('[data-filter="All"]')
    has("#rows", "25 of 25")
    tap('#rows [data-week="7"]')
    has("#v1", "No test")
    has("#v2", "No data")
    has("#reading", "Engine readings missing")
    tap("#prev")
    has("#when", "Aug 12")
    tap("#next")
    has("#when", "Aug 19")
    p.locator("#seek").press("Home")
    has("#when", "Jul 1")
    p.locator("#seek").press("End")
    has("#when", "Dec 16")
    for i, text, count in [
        (1, "95 psi lower.", 6),
        (2, "Average up 13 points.", 24),
        (3, "3,620 miles.", 2),
    ]:
        tap(f'[data-topic="{i}"]')
        has("#response", text)
        width()
        tap("#show")
        has("#rows", str(count) + " of 25")
    tap("#align")
    has("#choice", "Bay C")
    p.select_option("#job", index=1)
    has("#need", "6 shop tests")
    has("#response", "95 psi")
    p.select_option("#leave", "1")
    has("#choice", "No simulated match")
    p.select_option("#leave", "7")
    has("#choice", "Bay D")
    tap("#preview")
    assert "psi" not in p.inner_text("#drafttext")
    tap("#include")
    has("#drafttext", "745 psi")
    tap("#close")
    tap("#warranty")
    assert "psi" not in p.inner_text("#drafttext") and not p.is_checked("#include")
    tap("#include")
    has("#drafttext", "745 psi")
    assert "40,000" not in p.inner_text("#drafttext")
    tap("#receipts")
    has("#drafttext", "40,000")
    width()
    if w == 390:
        with p.expect_download() as down:
            tap("#letterfile")
        assert down.value.path().read_text("utf8") == p.text_content("#drafttext")
    tap("#close")
    if w == 390:
        with p.expect_download() as cal:
            tap("#cal")
        assert "BEGIN:VEVENT" in cal.value.path().read_text("utf8")
    p.select_option("#job", index=3)
    tap("#warranty")
    assert not p.locator("#include").is_visible()
    assert not p.is_checked("#receipts")
    p.keyboard.press("Escape")
    has("#milestone", "270")
    p.locator("#trip").evaluate(
        "el=>{el.value=380;el.dispatchEvent(new Event('input'))}"
    )
    has("#milestone", "match it exactly")
    p.locator("#trip").press("Home")
    has("#milestone", "380 miles short")
    tap("#air")
    has("#response", "4 times.")
    width()
    p.reload()
    has("#response", "4 times.")
    tap("#oil")
    has("#response", "0 miles.")
    has("#estimate", "3,620")
    tap('[data-topic="0"]')
    has("#response", "None logged")
    if w == 390:
        with p.expect_download() as download:
            tap("#save")
        data = json.loads(download.value.path().read_text())
        assert (
            len(data["events"]) == 7
            and data["simulated"]
            and data["weeks"][7]["climb"] is None
        )
    tap("#reset")
    p.reload()
    has("#response", "Right rear. 3 times.")
    width()
    assert not errors and not requests, (errors, requests)
    print(engine, w, "OK", flush=True)
    p.close()


with sync_playwright() as pw:
    for engine in ["chromium", "webkit"]:
        browser = getattr(pw, engine).launch()
        for w in (
            [390, 1440]
            if live
            else (
                [320, 390, 430, 615, 768, 951, 1024, 1440]
                if engine == "chromium"
                else [320, 390, 768, 1440]
            )
        ):
            check(browser, engine, w)
        browser.close()
