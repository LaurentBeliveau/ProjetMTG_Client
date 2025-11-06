const { test, expect } = require('@playwright/test');

test('App loads without runtime errors', async ({ page }) => {
    const criticalErrors = [];

    // Listen for console messages and capture only critical errors
    page.on('console', msg => {
        const type = msg.type();
        const text = msg.text();

        // Filter for severe errors (e.g., uncaught exceptions, fatal crashes)
        if (type === 'error' && (
            text.includes('Uncaught') ||
            text.includes('TypeError') ||
            text.includes('ReferenceError') ||
            text.includes('Cannot read property') ||
            text.includes('is not a function')
        )) {
            criticalErrors.push(text);
        }
    });

    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const title = await page.title();
    expect(title).toContain('Commander Ledger');

    // Fail the test if any critical errors were captured
    expect(criticalErrors).toEqual([]);
});
