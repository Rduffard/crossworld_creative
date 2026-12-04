const storagePrefix = "crossworld.taxi-cop.v1.";

export function readEditionSetting(key, fallback) {
  try {
    return JSON.parse(window.localStorage.getItem(storagePrefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeEditionSetting(key, value) {
  try {
    window.localStorage.setItem(storagePrefix + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function editionPositionId(chapter, block) {
  return chapter + ":" + block;
}

export function composeChapters(source) {
  return source.chapters.map((chapter) => {
    const segments = chapter.text.replace(/\r\n?/g, "\n").split(/(\n{2,})/);
    const gaps = segments.filter((_, index) => index % 2 === 1);
    const normalGap = Math.min(...gaps.map((gap) => gap.length));
    const blocks = [];
    for (let segment = 0; segment < segments.length; segment += 2) {
      const text = segments[segment];
      if (!text.trim()) continue;
      const sceneBreak = ["---", "—"].includes(text.trim());
      const widerGap = blocks.length > 0 && segments[segment - 1]?.length > normalGap;
      blocks.push({ text, index: blocks.length, sceneBreak, widerGap });
    }

    return {
      ...chapter,
      blocks,
      displayHeading: chapter.heading ?? ("CHAPTER " + chapter.number + " – " + chapter.title.toUpperCase()),
    };
  });
}

export function leafStart(leaf) {
  const opening = leaf.folio === leaf.firstLeaf;
  return {
    chapter: leaf.chapter,
    block: opening ? -1 : leaf.blocks[0].index,
    character: opening ? 0 : leaf.blocks[0].start,
    offset: 0,
  };
}

export function textFragments(text) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
}
