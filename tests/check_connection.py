"""Offline guide and live Pages smoke check. Uses Python Playwright."""

import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

live = "live" in sys.argv
url = (
    "https://kettlerunner.github.io/nebi-garage/connection/"
    if live
    else Path("docs/connection/index.html").absolute().as_uri()
)


def verify(browser, width):
    page = browser.new_page(
        viewport={"width": width, "height": 880}, has_touch=width <= 800
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: errors.append(r.url) if r.resource_type != "document" else None,
    )
    page.set_default_timeout(6000)
    page.goto(url)
    page.evaluate("document.fonts.ready")
    assert page.locator("#rows .line").count() == 61
    assert page.locator("#checks").inner_text().count("Awaiting scan") == 3
    assert page.locator("#evidence").is_hidden()
    assert page.evaluate("""()=>{
        const h=document.querySelector('h1'), r=document.createRange();
        r.selectNodeContents(h);
        const van=document.querySelector('.van').getBoundingClientRect();
        return r.getBoundingClientRect().right < van.left + van.width * 0.07;
    }"""), width
    page.select_option("#group", label="Tires")
    for i, flags, tests in [
        (1, ["Other path", "Other path"], 2),
        (2, ["Listed", "Not listed"], 1),
        (3, ["Listed", "Listed"], 2),
        (0, ["Untested", "Untested"], 0),
    ]:
        b = page.locator(".switch button").nth(i)
        if width <= 800:
            b.tap()
        else:
            b.focus()
            page.keyboard.press("Enter")
        assert b.get_attribute("aria-pressed") == "true"
        assert page.locator("#rows .state").all_text_contents() == flags
        assert page.locator("#checks .listed").count() == tests
        if i:
            page.click("#evidence summary")
            assert page.locator("#reply").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth") <= width, width
    page.select_option("#group", label="Heat & pressure")
    assert page.locator("#rows .separate").count() == 2
    page.select_option("#group", label="All systems")
    assert page.evaluate("document.documentElement.scrollWidth") <= width, width
    assert not errors, errors
    page.close()


with sync_playwright() as pw:
    for engine in ["chromium"] if live else ["chromium", "webkit"]:
        browser = getattr(pw, engine).launch()
        for w in (
            [390, 1366]
            if live
            else [320, 360, 390, 555, 740, 741, 800, 970, 1024, 1366]
        ):
            verify(browser, w)
            print(engine, w, "passed", flush=True)
        browser.close()
