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

export function composeEdition(source) {
  const leaves = [];
  const locations = new Map();
  const chapters = source.chapters.map((chapter) => {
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

    const firstLeaf = leaves.length;
    let page = [];
    let lines = 5;
    const sealLeaf = () => {
      const folio = leaves.length;
      if (folio === firstLeaf) locations.set(editionPositionId(chapter.number, -1), folio);
      for (const block of page) locations.set(editionPositionId(chapter.number, block.index), folio);
      leaves.push({ blocks: page, chapter: chapter.number, firstLeaf, folio });
      page = [];
      lines = 0;
    };

    for (const block of blocks) {
      const estimate = block.sceneBreak ? 3 : 1 + Number(block.widerGap) + Math.ceil(block.text.length / 57);
      if (page.length && !page.at(-1).sceneBreak && !block.sceneBreak && lines + estimate > 30) sealLeaf();
      page.push(block);
      lines += estimate;
    }

    if (page.length || firstLeaf === leaves.length) sealLeaf();
    return {
      ...chapter,
      blocks,
      firstLeaf,
      lastLeaf: leaves.length - 1,
      displayHeading: chapter.heading ?? ("CHAPTER " + chapter.number + " – " + chapter.title.toUpperCase()),
    };
  });

  return { chapters, leaves, locations };
}

export function leafStart(leaf) {
  const block = leaf.folio === leaf.firstLeaf ? -1 : leaf.blocks[0].index;
  return { chapter: leaf.chapter, block, offset: 0 };
}

export function textFragments(text) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
}
