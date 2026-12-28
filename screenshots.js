
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:3000';
const MAX_PAGES = 100;

const OUTPUT = path.join(__dirname, 'screenshots');

function getFilename(url) {
    const pathname = new URL(url).pathname;
    const name = pathname === '/'
        ? 'home'
        : pathname.replace(/^\/|\/$/g, '').replaceAll('/', '_');

    return name.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function normalizeUrl(href) {
    try {
        const url = new URL(href, BASE_URL);

        if (url.origin !== new URL(BASE_URL).origin) return null;
        if (!['http:', 'https:'].includes(url.protocol)) return null;

        // Ignore query parameters and fragments
        url.search = '';
        url.hash = '';

        // Normalize trailing slash
        if (url.pathname !== '/') {
            url.pathname = url.pathname.replace(/\/+$/, '');
        }

        return url.href;
    } catch {
        return null;
    }
}

async function preparePage(page, url) {
    await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout: 30000,
    });

    // Give animations and content some time to settle
    await page.waitForTimeout(1000);

    await page.evaluate(async () => {
        await document.fonts.ready;
    });
}

async function main() {
    fs.mkdirSync(path.join(OUTPUT, 'desktop'), { recursive: true });
    fs.mkdirSync(path.join(OUTPUT, 'mobile'), { recursive: true });

    const browser = await chromium.launch({
        headless: true,
    });

    const queue = [BASE_URL];
    const visited = new Set();

    const desktop = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
        deviceScaleFactor: 1,
    });

    const mobile = await browser.newPage({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        isMobile: true,
        hasTouch: true,
    });

    while (queue.length > 0 && visited.size < MAX_PAGES) {
        const url = queue.shift();

        if (visited.has(url)) continue;
        visited.add(url);

        try {
            console.log(`Capturing: ${url}`);

            await preparePage(desktop, url);

            // Discover internal links
            const links = await desktop.locator('a[href]').evaluateAll(
                anchors => anchors.map(a => a.href)
            );

            for (const link of links) {
                const normalized = normalizeUrl(link);

                if (normalized && !visited.has(normalized)) {
                    if (!queue.includes(normalized)) {
                        queue.push(normalized);
                    }
                }
            }

            const filename = getFilename(url);

            // Desktop screenshot
            await desktop.screenshot({
                path: path.join(OUTPUT, 'desktop', `${filename}.png`),
                fullPage: true,
                animations: 'disabled',
            });

            // Mobile screenshot
            await preparePage(mobile, url);

            await mobile.screenshot({
                path: path.join(OUTPUT, 'mobile', `${filename}.png`),
                fullPage: true,
                animations: 'disabled',
            });

            console.log(`Saved desktop + mobile: ${filename}`);

        } catch (error) {
            console.error(`Failed: ${url}`, error.message);
        }
    }

    await browser.close();

    console.log('\nScreenshot generation complete!');
    console.log(`Pages visited: ${visited.size}`);
    console.log(`Output: ${OUTPUT}`);
}

main();
