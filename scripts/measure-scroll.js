async page => {
  // Contexts isolate page state. They still share Chrome's GPU process.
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
      const skip = tab.getByRole('button', { name: 'Skip intro' });
      if (mobile) await skip.tap({ timeout: 15000 });
      else await skip.click({ timeout: 15000 });
      await tab.waitForTimeout(2400);
      const elements = await tab.locator('*').count();
      // Count browser work independently of frame times, which vary with load.
      const trace = { elementsRestyled: 0, largestRestyle: 0, paints: 0, longestGpuMs: 0 };
      session.on('Tracing.dataCollected', ({ value }) => {
        for (const event of value) {
          if (event.name === 'UpdateLayoutTree') {
            const count = event.args?.elementCount ?? 0;
            trace.elementsRestyled += count;
            trace.largestRestyle = Math.max(trace.largestRestyle, count);
          } else if (event.name === 'Paint') trace.paints++;
          else if (event.name === 'GPUTask' && event.dur) {
            trace.longestGpuMs = Math.max(trace.longestGpuMs, Math.round(event.dur / 1000));
          }
        }
      });
      await session.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline' });
      const before = await metrics();
      const scroll = await tab.evaluate(async () => {
        const steps = 185;
        const intervals = [];
        let worstFrame = { ms: 0, scrollY: 0 };
        let previous = await new Promise(requestAnimationFrame);
        const distance = document.documentElement.scrollHeight - innerHeight;
        for (let step = 1; step <= steps; step++) {
          scrollTo({ top: Math.round(distance * step / steps), behavior: 'instant' });
          const now = await new Promise(requestAnimationFrame);
          const ms = now - previous;
          if (ms > worstFrame.ms) worstFrame = { ms, scrollY };
          intervals.push(ms);
          previous = now;
        }
        intervals.sort((a, b) => a - b);
        return {
          steps,
          worstFrame: { ...worstFrame, ms: Math.round(worstFrame.ms) },
          elapsedMs: Math.round(intervals.reduce((sum, ms) => sum + ms, 0)),
          p95Ms: Math.round(intervals[Math.floor(steps * .95)]),
          // Allow a little jitter around exactly three refresh intervals at 60 Hz.
          over50ms: intervals.filter(ms => ms > 50.5).length,
        };
      });
      const after = await metrics();
      const complete = new Promise(resolve => session.once('Tracing.tracingComplete', resolve));
      await session.send('Tracing.end');
      await complete;
      const elapsed = name => Math.round((after[name] - before[name]) * 1000);
      results.push({
        viewport, elements, scroll, trace, errors,
        layoutMs: elapsed('LayoutDuration'),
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
