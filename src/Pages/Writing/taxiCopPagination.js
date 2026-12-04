import { editionPositionId } from "./taxiCopEdition.js";

export function textGeometry(element) {
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const runs = [];
  let length = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.length) continue;
    runs.push({ node, start: length, end: length + node.length });
    length += node.length;
  }
  const range = element.ownerDocument.createRange();

  function topAt(character) {
    const index = Math.max(0, Math.min(length - 1, character));
    const run = runs.find(({ end }) => index < end);
    if (!run) return element.getBoundingClientRect().top;
    range.setStart(run.node, index - run.start);
    range.setEnd(run.node, index - run.start + 1);
    return range.getBoundingClientRect().top;
  }

  function firstAtOrBelow(top) {
    let low = 0;
    let high = length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (topAt(middle) < top - 0.5) low = middle + 1;
      else high = middle;
    }
    return low;
  }

  return { length, topAt, firstAtOrBelow };
}

function editionFromPages(chapters, pagesForChapter) {
  const leaves = [];
  const locations = new Map();
  const indexedChapters = chapters.map((chapter, index) => {
    const firstLeaf = leaves.length;
    locations.set(editionPositionId(chapter.number, -1), [{ start: 0, folio: firstLeaf }]);
    for (const blocks of pagesForChapter(chapter, index)) {
      const folio = leaves.length;
      for (const block of blocks) {
        const key = editionPositionId(chapter.number, block.index);
        if (!locations.has(key)) locations.set(key, []);
        locations.get(key).push({ start: block.start, folio });
      }
      leaves.push({ blocks, chapter: chapter.number, firstLeaf, folio });
    }
    return { ...chapter, firstLeaf, lastLeaf: leaves.length - 1 };
  });

  function pageFor(position) {
    return locations.get(editionPositionId(position.chapter, position.block))
      ?.findLast(({ start }) => start <= (position.character ?? 0))?.folio;
  }

  return { chapters: indexedChapters, leaves, pageFor };
}

export function initialPagination(chapters) {
  return editionFromPages(chapters, (chapter) => [chapter.blocks.map((block) => ({ ...block, start: 0 }))]);
}

export function measurePagination(chapters, measure) {
  const height = measure.getBoundingClientRect().height - 1;
  const chapterNodes = Array.from(measure.children);
  return editionFromPages(chapters, (chapter, index) => {
    const [opening, prose] = chapterNodes[index].children;
    const lineHeight = parseFloat(getComputedStyle(prose).lineHeight);
    const pages = [];
    let page = [];
    let used = opening.getBoundingClientRect().height;
    let trailingMargin = 0;

    function turn() {
      pages.push(page);
      page = [];
      used = 0;
      trailingMargin = 0;
    }

    chapter.blocks.forEach((block, blockIndex) => {
      const paragraph = prose.children[blockIndex];
      const style = getComputedStyle(paragraph);
      const topMargin = parseFloat(style.marginTop);
      const bottomMargin = parseFloat(style.marginBottom);
      const lines = Math.max(1, Math.round(paragraph.getBoundingClientRect().height / lineHeight));
      let consumed = 0;
      let start = 0;
      let geometry;

      while (consumed < lines) {
        const before = page.length ? Math.max(topMargin, trailingMargin) : block.sceneBreak ? topMargin : 0;
        const after = block.sceneBreak ? bottomMargin : 0;
        const available = Math.floor((height - used - before - after + 0.05) / lineHeight);
        if (available < 1 && (page.length || used > 0)) {
          turn();
          continue;
        }
        const remaining = lines - consumed;
        // Keep a short paragraph or the last line of a paragraph together when it fits on the following leaf.
        if (page.length && available < remaining && (available < 2 || remaining === 2 || remaining === available + 1)) {
          turn();
          continue;
        }
        const taken = Math.min(remaining, Math.max(1, available));
        let end;
        if (taken < remaining) {
          geometry ??= textGeometry(paragraph);
          end = geometry.firstAtOrBelow(geometry.topAt(0) + (consumed + taken - 0.5) * lineHeight);
          if (end <= start || end >= geometry.length) end = undefined;
        }
        page.push({ ...block, start, end });
        used += before + (end === undefined ? remaining : taken) * lineHeight;
        trailingMargin = bottomMargin;
        if (end === undefined) break;
        consumed += taken;
        start = end;
        turn();
      }
    });

    if (page.length || !pages.length) turn();
    return pages;
  });
}
