function pageTop(element) {
  let y = 0;
  for (let node = element; node; node = node.offsetParent) y += node.offsetTop;
  return y;
}

// Measure once on entry or resize. The scroll handler reuses these coordinates.
export function measureCircuit({ section, list, cards, header, touch }) {
  const entranceHeading = section.querySelector('.section__title--symbol');
  const entranceTitle = entranceHeading?.querySelector('.section-title-text');
  const layout = section.querySelector('.section__layout');
  const rootStyle = getComputedStyle(document.documentElement);
  const anchorLine = parseFloat(rootStyle.scrollPaddingTop) || 88;
  const heights = cards.map((card) => card.offsetHeight);
  if (touch) {
    const height = list.clientHeight;
    // The CSS stage is 100svh minus the header; scroll-padding adds one rem to that header.
    const viewport = height + anchorLine - parseFloat(rootStyle.fontSize);
    const gap = 14;
    const titleHeight = 96;
    const bodyGap = 18;
    const slot = Math.min(height - titleHeight - bodyGap - 16, Math.max(...heights.map((h, i) => h + (heights[i + 1] ? gap + heights[i + 1] : 0))));
    const top = Math.round((height - titleHeight - bodyGap - slot) / 2);
    const beat = viewport * .72;
    const touchStage = { height, heights, gap, slot, top, titleHeight, bodyGap };
    const centres = cards.map((_, i) => i * beat);
    // At the landing position, center the real title in the space below the navigation.
    const titleOffset = entranceTitle
      ? entranceTitle.offsetTop + entranceTitle.offsetHeight / 2
      : titleHeight / 2;
    const centerY = (viewport + (header?.offsetHeight ?? 0)) / 2;
    entranceHeading.style.setProperty('--skills-touch-title-top', top + 'px');
    entranceHeading.style.setProperty('--skills-touch-title-travel', Math.round(centerY - anchorLine - top - titleOffset) + 'px');
    return { anchorLine, centres, touchStage, firstHold: viewport * .24, introDistance: viewport * .28 };
  }

  const line = Math.round(window.innerHeight * .44);
  const introDistance = Math.round(Math.max(128, Math.min(204, window.innerHeight * .20)));
  const firstHold = window.innerHeight * .24;
  const desktopStage = {
    middle: (window.innerHeight + (header?.offsetHeight ?? 0)) / 2,
    end: layout ? pageTop(layout) - pageTop(section) + layout.offsetHeight : section.offsetHeight,
    heights,
  };
  const firstTop = pageTop(cards[0]);
  const start = firstTop - pageTop(section);
  const last = cards.at(-1);
  const prior = cards.at(-2);
  const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
  const tailHeight = last.offsetHeight;
  // The last card can be pinned, so get its natural centre from its preceding
  // sibling and the grid gap instead of reading the already-pinned offset.
  const centres = cards.map((card) => card === last && prior
    ? pageTop(prior) - firstTop + prior.offsetHeight + gap + tailHeight / 2
    : pageTop(card) - firstTop + card.offsetHeight / 2);
  const introCatchup = Math.max(1, centres[Math.min(3, centres.length - 1)] - centres[0]);
  if (entranceTitle && entranceHeading && layout) {
    const headingBounds = entranceHeading.getBoundingClientRect();
    const layoutInset = layout.getBoundingClientRect().top - section.getBoundingClientRect().top;
    const headingTop = Math.max(anchorLine + layoutInset, parseFloat(getComputedStyle(entranceHeading).top) || 0);
    const centerX = document.documentElement.clientWidth / 2;
    const centerY = desktopStage.middle;
    const titleX = headingBounds.left + entranceTitle.offsetLeft + entranceTitle.offsetWidth / 2;
    const titleY = headingTop + entranceTitle.offsetTop + entranceTitle.offsetHeight / 2;
    const ruleWidth = parseFloat(getComputedStyle(entranceHeading, '::after').width) || 0;
    entranceHeading.style.setProperty('--skills-entry-x', Math.round(centerX - titleX) + 'px');
    entranceHeading.style.setProperty('--skills-entry-y', Math.round(centerY - titleY) + 'px');
    entranceHeading.style.setProperty('--skills-entry-rule-x', Math.round(centerX - headingBounds.left - ruleWidth / 2) + 'px');
  }
  last.style.setProperty('--skills-last-top', Math.round(Math.max(anchorLine + 24, line - tailHeight / 2)) + 'px');
  return { anchorLine, centres, desktopStage, firstHold, introDistance, start, line, introCatchup };
}
