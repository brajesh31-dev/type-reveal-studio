import os
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8765'
SLUG = 'reveal-text-on-scroll'
with sync_playwright() as playwright:
    binary = os.getenv('CHROMIUM_EXECUTABLE')
    browser = playwright.chromium.launch(executable_path=binary, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 1280, 'height': 800})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(BASE)
    specimen = page.frame_locator('iframe.specimen')
    first = specimen.locator(f'{SLUG}[trigger="load"]').first
    first.wait_for()
    first.locator('[data-source]').wait_for(state='attached')
    page.wait_for_function('''() => document.querySelector("iframe").contentDocument
      ?.querySelector('reveal-text-on-scroll[trigger="load"]')?.dataset.progress === "1.000"''')
    assert specimen.get_by_role('heading', name='Good work begins where attention meets curiosity.').count() == 1
    assert first.locator('.reveal-unit').count() > 30
    viewport = specimen.locator('[data-scroll-root]')
    scrub = specimen.locator(f'{SLUG}[preset="scrub"]')
    assert scrub.get_attribute('data-progress') == '0.000'
    viewport.evaluate('(el) => {el.scrollTop = el.clientHeight * 2;}')
    scrub.and_(specimen.locator('[data-progress="1.000"]')).wait_for()
    viewport.evaluate('(el) => {el.scrollTop = 0;}')
    scrub.and_(specimen.locator('[data-progress="0.000"]')).wait_for()
    page.get_by_role('link', name='Open full preview').click()
    assert page.url.endswith(f'/{SLUG}/full.html')
    assert not errors, errors
    mobile = browser.new_page(viewport={'width': 390, 'height': 740}, reduced_motion='reduce')
    mobile.goto(f'{BASE}/{SLUG}/showcase.html')
    mobile.wait_for_function("document.querySelectorAll('reveal-text-on-scroll[data-progress=\"1.000\"]').length === 13")
    assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth')
    plain = browser.new_page(java_script_enabled=False)
    plain.goto(f'{BASE}/{SLUG}/showcase.html')
    assert plain.get_by_role('heading', name='Good work begins where attention meets curiosity.').is_visible()
    browser.close()
print('Verified compact autoplay, scroll reversal, separate full preview, accessibility, mobile and no-script fallback.')
