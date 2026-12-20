async page => {
  // Run in playwright-cli with the portfolio homepage open. Use a fresh context
  // for each viewport so a warm cache or an open terminal cannot skew the data.
  const origin = page.url().split('/').slice(0, 3).join('/');
  const results = [];
  for (const mobile of [true, false]) {
    const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
    const context = await page.context().browser().newContext({
      viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
    });
    try {
      const tab = await context.newPage();
      const errors = [];
      tab.on('pageerror', error => errors.push(error.message));
      const session = await context.newCDPSession(tab);
      await session.send('Performance.enable');
      await session.send('Emulation.setCPUThrottlingRate', { rate: mobile ? 4 : 1 });
      const metrics = async () => {
        const { metrics } = await session.send('Performance.getMetrics');
        return Object.fromEntries(metrics.map(({ name, value }) => [name, value]));
      };

      await tab.goto(origin, { waitUntil: 'domcontentloaded' });
      await tab.getByRole('button', { name: 'Skip intro' }).click({ timeout: 15000 });
      await tab.waitForTimeout(2400);
      const elements = await tab.locator('*').count();
      const before = await metrics();
      const scroll = await tab.evaluate(async () => {
        const steps = 185;
        const intervals = [];
        let previous = await new Promise(requestAnimationFrame);
        const distance = document.documentElement.scrollHeight - innerHeight;
        for (let step = 1; step <= steps; step++) {
          scrollTo({ top: Math.round(distance * step / steps), behavior: 'instant' });
          const now = await new Promise(requestAnimationFrame);
          intervals.push(now - previous);
          previous = now;
        }
        intervals.sort((a, b) => a - b);
        return {
          steps,
          elapsedMs: Math.round(intervals.reduce((sum, ms) => sum + ms, 0)),
          p95Ms: Math.round(intervals[Math.floor(steps * .95)]),
          // Allow a little jitter around exactly three refresh intervals at 60 Hz.
          over50ms: intervals.filter(ms => ms > 50.5).length,
        };
      });
      const after = await metrics();
      const elapsed = name => Math.round((after[name] - before[name]) * 1000);
      results.push({
        viewport, elements, scroll, errors,
        styleMs: elapsed('RecalcStyleDuration'),
        scriptMs: elapsed('ScriptDuration'),
        taskMs: elapsed('TaskDuration'),
      });
    } finally {
      await context.close();
    }
  }
  return results;
}
