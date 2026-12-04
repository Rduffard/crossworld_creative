import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import TaxiCopArt from "./TaxiCopArt.jsx";
import {
  composeEdition,
  editionPositionId,
  leafStart,
  readEditionSetting,
  textFragments,
  writeEditionSetting,
} from "./taxiCopEdition.js";
import "./taxi-cop-reader.css";

const spreadMedia = "(min-width: 70rem)";
const firstPosition = { chapter: 1, block: -1, offset: 0 };
const minTextSize = 85;
const maxTextSize = 150;

function positionId(position) {
  return editionPositionId(position.chapter, position.block);
}

function ManuscriptBlock({ chapter, block }) {
  const anchor = { "data-taxi-position": editionPositionId(chapter, block.index), tabIndex: -1 };
  if (block.sceneBreak) {
    return (
      <p {...anchor} className="taxi-scene-break">
        <span role="separator" aria-label="Scene break"><span aria-hidden="true">{block.text}</span></span>
      </p>
    );
  }
  return (
    <p {...anchor} className={block.widerGap ? "taxi-wider-gap" : undefined}>
      {textFragments(block.text).map((part, index) => {
        if (index % 2 === 0) return part;
        if (part.startsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
        return <em key={index}>{part.slice(1, -1)}</em>;
      })}
    </p>
  );
}

function ChapterOpening({ chapter }) {
  return (
    <header className="taxi-chapter-opening">
      <h2 data-taxi-position={editionPositionId(chapter.number, -1)} tabIndex={-1}>{chapter.displayHeading}</h2>
      <TaxiCopArt variant="chapter" chapter={chapter.number} />
    </header>
  );
}

function BookLeaf({ chapter, leaf }) {
  return (
    <article
      className="taxi-leaf"
      data-taxi-leaf={leaf.folio}
      aria-label={"Page " + (leaf.folio + 1) + ", " + chapter.title}
    >
      {leaf.folio === chapter.firstLeaf && <ChapterOpening chapter={chapter} />}
      <div className="taxi-manuscript">
        {leaf.blocks.map((block) => <ManuscriptBlock key={block.index} chapter={chapter.number} block={block} />)}
      </div>
      <p className="taxi-folio" aria-hidden="true">{leaf.folio + 1}</p>
    </article>
  );
}

function ContinuousBook({ chapters }) {
  return (
    <div className="taxi-continuous">
      {chapters.map((chapter) => (
        <article key={chapter.number} className="taxi-continuous-chapter">
          <ChapterOpening chapter={chapter} />
          <div className="taxi-manuscript">
            {chapter.blocks.map((block) => <ManuscriptBlock key={block.index} chapter={chapter.number} block={block} />)}
          </div>
        </article>
      ))}
    </div>
  );
}

function ReaderPanel({ dialog, panel, edition, readMark, bookmarks, onChoose, onRemove, settingsControls }) {
  const title = { contents: "Contents", bookmarks: "Bookmarks", settings: "Reading settings" }[panel];
  return (
    <dialog ref={dialog} className="taxi-reader-panel" aria-labelledby="taxi-reader-panel-title">
      <div className="taxi-reader-panel-header">
        <h2 id="taxi-reader-panel-title">{title}</h2>
        <form method="dialog"><button type="submit">Close</button></form>
      </div>
      {panel === "settings" ? <div className="taxi-reader-settings">{settingsControls}</div> : panel === "contents" ? (
        <ol className="taxi-contents">
          {edition.chapters.map((chapter) => (
            <li key={chapter.number}>
              <button
                type="button"
                aria-current={chapter.number === readMark.chapter ? "location" : undefined}
                onClick={() => onChoose(leafStart(edition.leaves[chapter.firstLeaf]))}
              >
                <span aria-hidden="true">{String(chapter.number).padStart(2, "0")}</span>
                <span><span className="cw-lab-sr">Chapter {chapter.number}. </span>{chapter.title}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="taxi-bookmarks">
          {bookmarks.length === 0 ? <p>Bookmark a passage while reading to find it here.</p> : (
            <ul>
              {bookmarks.map((bookmark) => {
                const page = edition.locations.get(positionId(bookmark));
                const chapter = edition.chapters[bookmark.chapter - 1];
                return (
                  <li key={positionId(bookmark)}>
                    <button type="button" onClick={() => onChoose(bookmark)}>
                      <span>{chapter.title}</span>
                      <small>Page {page + 1}{bookmark.block >= 0 ? " · Paragraph " + (bookmark.block + 1) : ""}</small>
                    </button>
                    <button
                      type="button"
                      aria-label={"Remove bookmark on page " + (page + 1) + (bookmark.block >= 0 ? ", paragraph " + (bookmark.block + 1) : "")}
                      onClick={() => onRemove(bookmark)}
                    >Remove</button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </dialog>
  );
}

function JacketFace({ priority = false }) {
  return (
    <>
      <TaxiCopArt variant="cover" priority={priority} />
      <div className="taxi-jacket-type" aria-hidden="true">
        <span>Crossworld Creative</span>
        <strong>Taxi Cop</strong>
        <span>A novel</span>
      </div>
    </>
  );
}

function BookCover({ title, chapterCount, savedPosition, onOpen, onContents, closing }) {
  return (
    <div className="taxi-cover-desk" data-closing={closing}>
      <div className="taxi-cover-copy">
        <p className="taxi-reader-imprint">Crossworld Creative · Digital edition</p>
        <h1 id="taxi-reader-title" tabIndex={-1}>{title}</h1>
        <p className="taxi-cover-description">The complete novel <span aria-hidden="true">/</span> {chapterCount} chapters</p>
        <div className="taxi-cover-actions">
          <button type="button" className="taxi-primary" onClick={() => onOpen(savedPosition ?? firstPosition)}>
            {savedPosition ? "Resume reading" : "Open book"}
          </button>
          {savedPosition && <button type="button" onClick={() => onOpen(firstPosition)}>Start at beginning</button>}
          <button type="button" onClick={onContents} aria-haspopup="dialog">Contents</button>
        </div>
      </div>
      <figure className="taxi-reader-jacket">
        <JacketFace priority />
      </figure>
    </div>
  );
}

function ReaderEdition({ source }) {
  const edition = useMemo(() => composeEdition(source), [source]);
  const { chapters, leaves, locations } = edition;
  const validPosition = (position) => Boolean(position && locations.has(positionId(position)));
  const [saved] = useState(() => {
    const position = readEditionSetting("position", null);
    return validPosition(position) ? position : null;
  });
  const [bookmarks, setBookmarks] = useState(() => {
    const stored = readEditionSetting("bookmarks", []);
    return Array.isArray(stored) ? stored.filter(validPosition) : [];
  });
  const [settings, setSettings] = useState(() => {
    const stored = readEditionSetting("settings", {});
    return {
      continuous: stored.continuous === true,
      textSize: Number.isFinite(stored.textSize) ? Math.min(maxTextSize, Math.max(minTextSize, stored.textSize)) : 100,
    };
  });
  const [wide, setWide] = useState(() => window.matchMedia(spreadMedia).matches);
  const [view, setView] = useState({ open: false, folio: 0, motion: "", target: null, focus: false });
  const [readMark, setReadMark] = useState(saved ?? firstPosition);
  const [resumePosition, setResumePosition] = useState(saved);
  const [panel, setPanel] = useState("contents");
  const [announcement, setAnnouncement] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const frame = useRef(null);
  const paper = useRef(null);
  const toolbar = useRef(null);
  const dialog = useRef(null);
  const latest = useRef(saved);
  const touch = useRef(null);
  const closingBook = useRef(false);

  const activeLeaf = leaves[view.folio];
  const chapter = chapters[activeLeaf.chapter - 1];
  const spreadStart = wide ? view.folio - (view.folio - chapter.firstLeaf) % 2 : view.folio;
  const spreadEnd = Math.min(chapter.lastLeaf, spreadStart + Number(wide));
  const currentChapter = chapters[readMark.chapter - 1];
  const currentFolio = locations.get(positionId(readMark));
  const previous = settings.continuous ? chapters[currentChapter.number - 2]?.firstLeaf : spreadStart - 1;
  const next = settings.continuous ? chapters[currentChapter.number]?.firstLeaf : spreadEnd + 1;
  const beforeLabel = settings.continuous ? "Previous chapter" : "Previous page";
  const afterLabel = settings.continuous ? "Next chapter" : "Next page";
  const bookmarked = bookmarks.some((bookmark) => positionId(bookmark) === positionId(readMark));

  function readLine() {
    return (frame.current === document.fullscreenElement ? frame.current.getBoundingClientRect().top : 0)
      + (toolbar.current?.offsetHeight ?? 0) + 20;
  }

  function storePosition(position) {
    latest.current = position;
    writeEditionSetting("position", position);
    setReadMark((current) => positionId(current) === positionId(position) ? current : position);
  }

  function capturePosition() {
    if (!view.open) return latest.current ?? firstPosition;
    const readingSurface = settings.continuous
      ? paper.current
      : paper.current?.querySelector('[data-taxi-leaf="' + view.folio + '"]');
    if (!readingSurface) return latest.current ?? firstPosition;

    const selection = window.getSelection();
    const selected = selection?.anchorNode?.parentElement?.closest("[data-taxi-position]");
    const nodes = readingSurface.querySelectorAll("[data-taxi-position]");
    if (nodes.length === 0) return latest.current ?? firstPosition;
    const line = readLine();
    let low = 0;
    let high = nodes.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (nodes[middle].getBoundingClientRect().top <= line) low = middle;
      else high = middle - 1;
    }
    const node = selection?.type === "Range" && paper.current.contains(selected) ? selected : nodes[low];
    const [chapterNumber, block] = node.dataset.taxiPosition.split(":").map(Number);
    return { chapter: chapterNumber, block, offset: Math.round(node.getBoundingClientRect().top - line) };
  }

  function goTo(position, motion, focus = true) {
    const folio = locations.get(positionId(position));
    if (folio === undefined) return;
    closingBook.current = false;
    storePosition(position);
    setView({ open: true, folio, motion, target: position, focus });
  }

  function follow(folio, direction) {
    if (!leaves[folio]) return;
    const target = leaves[folio];
    const targetChapter = chapters[target.chapter - 1];
    const firstInSpread = wide && !settings.continuous
      ? leaves[folio - (folio - targetChapter.firstLeaf) % 2]
      : target;
    goTo(leafStart(firstInSpread), settings.continuous ? "" : direction);
  }

  async function returnToCover() {
    const position = capturePosition();
    closingBook.current = true;
    if (dialog.current.open) dialog.current.close();
    if (document.fullscreenElement === frame.current) {
      await document.exitFullscreen().catch(() => {});
    }
    storePosition(position);
    setResumePosition(position);
    setView((current) => ({ ...current, open: false, motion: "closing", target: null, focus: true }));
  }

  function showPanel(type) {
    if (view.open) storePosition(capturePosition());
    setPanel(type);
    dialog.current.showModal();
  }

  function chooseFromPanel(position) {
    dialog.current.close();
    goTo(position, view.open ? "" : "opening");
  }

  function updateSettings(patch) {
    const position = capturePosition();
    const updated = { ...settings, ...patch };
    writeEditionSetting("settings", updated);
    setSettings(updated);
    goTo(position, "", false);
  }

  function saveBookmarks(updated, message) {
    const savedLocally = writeEditionSetting("bookmarks", updated);
    setBookmarks(updated);
    setAnnouncement(savedLocally ? message : message + " Available for this session.");
  }

  function removeBookmark(bookmark) {
    saveBookmarks(bookmarks.filter((item) => positionId(item) !== positionId(bookmark)), "Bookmark removed.");
  }

  function toggleBookmark() {
    const position = capturePosition();
    storePosition(position);
    if (bookmarks.some((bookmark) => positionId(bookmark) === positionId(position))) {
      removeBookmark(position);
    } else {
      saveBookmarks([...bookmarks, position], "Passage bookmarked.");
    }
  }

  async function toggleFullscreen() {
    storePosition(capturePosition());
    try {
      if (document.fullscreenElement === frame.current) await document.exitFullscreen();
      else await frame.current.requestFullscreen();
    } catch {
      setAnnouncement("Fullscreen is unavailable in this browser window.");
    }
  }

  function startSwipe(event) {
    if (settings.continuous || event.touches.length !== 1 || event.target.closest("button, a, input")) return;
    const point = event.touches[0];
    touch.current = { x: point.clientX, y: point.clientY };
  }

  function endSwipe(event) {
    const origin = touch.current;
    touch.current = null;
    if (!origin || event.changedTouches.length !== 1 || window.getSelection()?.type === "Range") return;
    const point = event.changedTouches[0];
    const distance = point.clientX - origin.x;
    if (Math.abs(distance) > 75 && Math.abs(point.clientY - origin.y) < 38) {
      follow(distance < 0 ? next : previous, distance < 0 ? "forward" : "backward");
    }
  }

  useLayoutEffect(() => {
    if (!view.open) {
      if (view.focus) {
        const title = frame.current.querySelector("#taxi-reader-title");
        frame.current.scrollIntoView({ block: "start", behavior: "instant" });
        title.focus({ preventScroll: true });
      }
      return;
    }
    if (!view.target) return;
    const node = paper.current.querySelector('[data-taxi-position="' + positionId(view.target) + '"]');
    if (!node) return;
    if (view.focus) node.focus({ preventScroll: true });
    const scroller = document.fullscreenElement === frame.current ? frame.current : window;
    scroller.scrollBy({
      top: node.getBoundingClientRect().top - readLine() - (view.target.offset || 0),
      behavior: "instant",
    });
  }, [view, wide, fullscreen]);

  useEffect(() => {
    const media = window.matchMedia(spreadMedia);
    function onMediaChange(event) {
      if (view.open && latest.current) {
        const position = latest.current;
        setView({ open: true, folio: locations.get(positionId(position)), motion: "", target: position, focus: false });
      }
      setWide(event.matches);
    }
    media.addEventListener("change", onMediaChange);
    return () => media.removeEventListener("change", onMediaChange);
  }, [locations, view.open]);

  useEffect(() => {
    function onFullscreenChange() {
      setFullscreen(document.fullscreenElement === frame.current);
      if (closingBook.current) return;
      const position = latest.current ?? firstPosition;
      setView({ open: true, folio: locations.get(positionId(position)), motion: "", target: position, focus: false });
    }
    if (!view.open) return undefined;
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, [locations, view.open]);

  useEffect(() => {
    if (!view.open) return undefined;
    const scroller = fullscreen ? frame.current : window;
    let timer;
    const saveReadingPosition = () => {
      clearTimeout(timer);
      storePosition(capturePosition());
    };
    const queueSave = () => {
      clearTimeout(timer);
      timer = setTimeout(saveReadingPosition, 110);
    };
    function handleKey(event) {
      if (dialog.current?.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.target.closest?.("button, a, input, textarea, select, [contenteditable]") ||
          window.getSelection()?.type === "Range") return;
      if (event.key === "ArrowLeft" && leaves[previous]) {
        event.preventDefault();
        follow(previous, "backward");
      }
      if (event.key === "ArrowRight" && leaves[next]) {
        event.preventDefault();
        follow(next, "forward");
      }
    }
    scroller.addEventListener("scroll", queueSave, { passive: true });
    window.addEventListener("pagehide", saveReadingPosition);
    document.addEventListener("keydown", handleKey);
    return () => {
      clearTimeout(timer);
      scroller.removeEventListener("scroll", queueSave);
      window.removeEventListener("pagehide", saveReadingPosition);
      document.removeEventListener("keydown", handleKey);
    };
  });

  function settingsControls() {
    return (
      <>
        <div className="taxi-text-controls" role="group" aria-label="Text size">
          <button type="button" disabled={settings.textSize <= minTextSize} onClick={() => updateSettings({ textSize: Math.max(minTextSize, settings.textSize - 10) })} aria-label="A− Decrease text size">A−</button>
          <button type="button" disabled={settings.textSize >= maxTextSize} onClick={() => updateSettings({ textSize: Math.min(maxTextSize, settings.textSize + 10) })} aria-label="A+ Increase text size">A+</button>
        </div>
        <button type="button" onClick={() => updateSettings({ continuous: !settings.continuous })} aria-pressed={settings.continuous}>Continuous</button>
        {document.fullscreenEnabled && <button type="button" onClick={() => { if (dialog.current.open) dialog.current.close(); toggleFullscreen(); }} aria-pressed={fullscreen}>Fullscreen</button>}
        <button type="button" onClick={returnToCover}>Close book</button>
      </>
    );
  }

  return (
    <section className="taxi-reader" aria-labelledby="taxi-reader-title" ref={frame} style={{ "--taxi-text-scale": settings.textSize / 100 }}>
      {!view.open && (
        <div className="taxi-reader-limit">
          <Link className="taxi-reader-back" to="/writing">Writing</Link>
          <BookCover
            title={source.title}
            chapterCount={chapters.length}
            savedPosition={resumePosition}
            onOpen={(position) => goTo(position, "opening")}
            onContents={() => showPanel("contents")}
            closing={view.motion === "closing"}
          />
        </div>
      )}
      {view.open && (
        <>
          <div className="taxi-reader-toolbar" ref={toolbar}>
            <div className="taxi-reader-toolbar-inner">
              <div className="taxi-reader-name">
                <h1 id="taxi-reader-title" tabIndex={-1}>{source.title}</h1>
                <p>{settings.continuous ? "Chapter " + currentChapter.number + " of " + chapters.length
                  : "Page " + (spreadStart + 1) + (spreadEnd !== spreadStart ? "–" + (spreadEnd + 1) : "") + " of " + leaves.length}</p>
              </div>
              {settings.continuous && (
                <nav className="taxi-continuous-navigation" aria-label="Navigate chapters">
                  <button type="button" aria-label={beforeLabel} aria-keyshortcuts="ArrowLeft" disabled={!leaves[previous]} onClick={() => follow(previous, "backward")}>Previous</button>
                  <button type="button" aria-label={afterLabel} aria-keyshortcuts="ArrowRight" disabled={!leaves[next]} onClick={() => follow(next, "forward")}>Next</button>
                </nav>
              )}
              <Link className="taxi-reader-back taxi-reader-exit" to="/writing" onClick={() => storePosition(capturePosition())}>Writing</Link>
              <div className="taxi-reader-controls" role="group" aria-label="Reading controls">
                <button type="button" onClick={() => showPanel("contents")} aria-haspopup="dialog">Contents</button>
                <button type="button" onClick={() => showPanel("bookmarks")} aria-haspopup="dialog">Bookmarks</button>
                <button type="button" onClick={toggleBookmark} aria-pressed={bookmarked}>Bookmark</button>
                <div className="taxi-desktop-settings">{settingsControls()}</div>
                <button type="button" className="taxi-mobile-settings" onClick={() => showPanel("settings")} aria-haspopup="dialog">Settings</button>
              </div>
            </div>
          </div>
          <div className="taxi-reader-limit taxi-book-stage">
            <div className="taxi-reader-track" aria-hidden="true">
              <span style={{ "--taxi-reading-progress": (currentFolio + 1) / leaves.length }} />
            </div>
            <div
              className="taxi-paper"
              ref={paper}
              onTouchStart={startSwipe}
              onTouchEnd={endSwipe}
              onTouchCancel={() => { touch.current = null; }}
            >
              {settings.continuous ? <ContinuousBook chapters={chapters} /> : (
                <>
                  <div className="taxi-spread" data-wide={wide}>
                    {leaves.slice(spreadStart, spreadEnd + 1).map((leaf) => <BookLeaf key={leaf.folio} leaf={leaf} chapter={chapter} />)}
                    {wide && spreadStart === spreadEnd && <span className="taxi-endpaper" aria-hidden="true" />}
                  </div>
                  {view.motion && (
                    <div key={view.folio + view.motion} className="taxi-paper-motion" data-motion={view.motion} aria-hidden="true">
                      {view.motion === "opening" && <JacketFace />}
                    </div>
                  )}
                </>
              )}
            </div>
            <nav className="taxi-leaf-navigation" aria-label="Navigate the novel">
              <button type="button" aria-keyshortcuts="ArrowLeft" disabled={!leaves[previous]} onClick={() => follow(previous, "backward")}>{beforeLabel}</button>
              <span>{settings.continuous ? currentChapter.title : chapter.title}</span>
              <button type="button" aria-keyshortcuts="ArrowRight" disabled={!leaves[next]} onClick={() => follow(next, "forward")}>{afterLabel}</button>
            </nav>
          </div>
        </>
      )}
      <ReaderPanel dialog={dialog} panel={panel} edition={edition} readMark={readMark} bookmarks={bookmarks} onChoose={chooseFromPanel} onRemove={removeBookmark} settingsControls={settingsControls()} />
      <p className="cw-lab-sr" role="status">{announcement}</p>
    </section>
  );
}

export default function TaxiCopReader() {
  const [edition, setEdition] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function loadManuscript() {
      try {
        const response = await fetch(import.meta.env.BASE_URL + "literary-assets/taxi-cop.json", { signal: controller.signal });
        if (!response.ok) throw new Error("Manuscript unavailable");
        const source = await response.json();
        if (source.title !== "Taxi Cop" || !Array.isArray(source.chapters) || !source.chapters.length) throw new Error("Invalid edition");
        setEdition(source);
      } catch (error) {
        if (error.name !== "AbortError") setFailed(true);
      }
    }
    loadManuscript();
    return () => controller.abort();
  }, [attempt]);

  if (edition) return <ReaderEdition source={edition} />;
  return (
    <section className="taxi-reader taxi-reader-loading" aria-labelledby="taxi-reader-title">
      <div className="taxi-reader-limit">
        <Link className="taxi-reader-back" to="/writing">Writing</Link>
        <h1 id="taxi-reader-title" tabIndex={-1}>Taxi Cop</h1>
        <p role="status">{failed ? "The novel could not be loaded." : "Opening the edition…"}</p>
        {failed && <button type="button" onClick={() => { setFailed(false); setAttempt((count) => count + 1); }}>Try again</button>}
      </div>
    </section>
  );
}
