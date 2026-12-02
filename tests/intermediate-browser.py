"""Run against a running site: python tests/intermediate-browser.py http://127.0.0.1:18080

Requires Playwright and its Chromium browser. Uses fresh browser contexts only.
"""
import json
import re
import sys
from playwright.sync_api import sync_playwright, expect

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080").rstrip("/")
URL = BASE + "/intermediate/"
KEY = "graphics-lab-intermediate-progress-v1"
OLD_KEY = "graphics-lab-progress-v1"
ANSWERS = {
    "transforms": [0, 3], "projection": [1 / 3, 0.5], "sampling": [3, 3],
    "rays": [1, 1], "radiometry": [0.6, 0.4], "monte-carlo": [0.4, 4],
    "curves": [1.5, 3], "dynamics": [0.96, 2.08],
}
errors = []


def ready(page, lang="ko"):
    expect(page.locator("html")).to_have_attribute("lang", lang)
    expect(page.locator("#main h1")).to_be_visible()
    expect(page.locator("#language-toggle")).to_have_text("English" if lang == "ko" else "한국어")


with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, locale="en-US")
    page = context.new_page()
    page.on("pageerror", lambda error: errors.append(str(error)))
    requests = []
    page.on("request", lambda request: requests.append(request.url))
    page.goto(BASE)
    original = json.dumps({"answers": {"pipeline-0": 1, "pipeline-1": 2}, "last": "geometry", "capstone": {"0": 1}})
    page.evaluate("([key,value]) => localStorage.setItem(key,value)", [OLD_KEY, original])
    page.reload()
    expect(page.locator(".sidebar-progress b")).to_have_text("1 / 10")
    page.locator(".course-level-card a").click()
    ready(page)
    assert page.locator(".chapter-card").count() == 8
    assert re.search("[가-힣]", page.title())
    assert page.evaluate("(key) => localStorage.getItem(key)", OLD_KEY) == original
    page.screenshot(path="/tmp/graphics-lab-intermediate-home.png", full_page=True)
    print("PASS: Korean default, foundations entry, eight chapters, unchanged beginner progress", flush=True)

    for lang in ["ko", "en"]:
        if page.locator("html").get_attribute("lang") != lang:
            page.locator("#language-toggle").click()
        for chapter, answers in ANSWERS.items():
            page.goto(URL + "#chapter/" + chapter)
            ready(page, lang)
            assert page.locator(".theory-section").count() == 3
            assert page.locator(".equation").count() == 3
            assert page.locator(".problem").count() == 2
            assert page.locator(".reading-list a").count() >= 2
            assert len(page.locator("#theory").inner_text()) > 700
            expect(page.locator("canvas")).to_be_visible()
            assert page.locator(".lab-readout").inner_text()
            for control in page.locator(".lab-controls input, .lab-controls select").all():
                if control.evaluate("node => node.tagName") == "SELECT":
                    control.select_option("symplectic")
                else:
                    control.fill(control.get_attribute("max"))
                    control.dispatch_event("input")
            control_values = page.locator(".lab-controls input, .lab-controls select").evaluate_all("nodes => nodes.map(node => node.value)")
            note = f"{chapter}: 내 유도 / My derivation <script>not executed</script>"
            page.locator("#reasoning").fill(note)
            page.locator("#answer-0").fill("Infinity")
            page.locator("[data-problem='0'] button").click()
            assert page.locator("#feedback-0.correct").count() == 0
            for i, answer in enumerate(answers):
                page.locator(f"#answer-{i}").fill(str(answer))
                page.locator(f"[data-problem='{i}'] button").click()
                expect(page.locator(f"#feedback-{i}.correct")).to_be_visible()
            # Translation must preserve student text, answers, controls, and solved state.
            page.locator("#language-toggle").click()
            expect(page.locator("#reasoning")).to_have_value(note)
            assert control_values == page.locator(".lab-controls input, .lab-controls select").evaluate_all("nodes => nodes.map(node => node.value)")
            assert page.locator(".feedback.correct").count() == 2
            page.locator("#language-toggle").click()
            page.reload()
            ready(page, lang)
            expect(page.locator("#reasoning")).to_have_value(note)
            assert control_values == page.locator(".lab-controls input, .lab-controls select").evaluate_all("nodes => nodes.map(node => node.value)")
            assert page.locator(".feedback.correct").count() == 2
            page.locator("#lab-mount > button").click()
        expect(page.locator("#progress-label")).to_contain_text("8 / 8")
        for route in ["project", "sources", "home"]:
            page.goto(URL + "#" + route)
            ready(page, lang)
        print(f"PASS: all chapters, labs, 16 graded answers, notes, persistence, and support pages in {lang}", flush=True)

    page.goto(URL + "#project")
    with page.expect_download() as download:
        page.locator("a[download]").click()
    assert download.value.suggested_filename == "renderer-starter.py"
    page.locator("[data-project-step='0']").check()
    page.reload()
    expect(page.locator("[data-project-step='0']")).to_be_checked()
    assert page.evaluate("(key) => localStorage.getItem(key)", OLD_KEY) == original
    page.locator(".course-switch a").first.click()
    ready(page, "en")
    expect(page.locator(".sidebar-progress b")).to_have_text("1 / 10")
    assert page.evaluate("(key) => localStorage.getItem(key)", OLD_KEY) == original
    print("PASS: project download/checklist, shared language, isolated beginner progress", flush=True)

    for bad in ["{invalid", "null", '{"answers":[],"notes":null,"labs":42}']:
        with browser.new_context() as broken_context:
            broken = broken_context.new_page()
            broken.on("pageerror", lambda error: errors.append(str(error)))
            broken.add_init_script(f"localStorage.setItem({json.dumps(KEY)}, {json.dumps(bad)})")
            broken.goto(URL + "#chapter/transforms")
            ready(broken)
            expect(broken.locator("#answer-0")).to_have_value("")
    with browser.new_context() as blocked_context:
        blocked = blocked_context.new_page()
        blocked.on("pageerror", lambda error: errors.append(str(error)))
        blocked.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}})")
        blocked.goto(URL + "#chapter/transforms")
        ready(blocked)
        expect(blocked.locator(".storage-note")).to_be_visible()
        blocked.locator("#reasoning").fill("임시 메모")
        blocked.locator("#language-toggle").click()
        ready(blocked, "en")
        expect(blocked.locator("#reasoning")).to_have_value("임시 메모")
    print("PASS: corrupt/malformed progress and unavailable browser storage", flush=True)

    for width in [390, 768]:
        with browser.new_context(viewport={"width": width, "height": 844}) as mobile_context:
            mobile = mobile_context.new_page()
            mobile.on("pageerror", lambda error: errors.append(str(error)))
            for route in ["home", *["chapter/" + chapter for chapter in ANSWERS], "project", "sources"]:
                mobile.goto(URL + "#" + route)
                ready(mobile)
                assert mobile.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, route)
            if width == 390:
                mobile.goto(URL)
                mobile.screenshot(path="/tmp/graphics-lab-intermediate-mobile.png", full_page=True)
                assert mobile.locator('#course-sidebar').evaluate('node => node.inert')
                mobile.locator("#menu-toggle").click()
                assert not mobile.locator('#course-sidebar').evaluate('node => node.inert')
                expect(mobile.locator("#menu-toggle")).to_have_attribute("aria-expanded", "true")
                mobile.locator(".chapter-link").first.click()
                expect(mobile.locator("#menu-toggle")).to_have_attribute("aria-expanded", "false")
                mobile.locator("#language-toggle").click()
                ready(mobile, "en")
    page.goto(URL + "#chapter/not-a-chapter")
    expect(page).to_have_url(URL + "#home")
    with browser.new_context(java_script_enabled=False) as no_js_context:
        no_js = no_js_context.new_page()
        no_js.goto(URL)
        expect(no_js.locator("noscript")).to_be_visible()
    assert all(request.startswith(BASE + "/") for request in requests), requests
    for resource in ["app.js", "content.js", "math.js", "labs.js"]:
        response = context.request.get(URL + resource)
        assert response.status == 200
        assert "javascript" in response.headers["content-type"]
    assert context.request.get(BASE + "/tests/intermediate-browser.py").status == 404
    assert not errors, errors
    print("PASS: mobile/tablet layouts, direct links, invalid routes, no-JS fallback, local-only assets, no browser exceptions", flush=True)
    browser.close()
