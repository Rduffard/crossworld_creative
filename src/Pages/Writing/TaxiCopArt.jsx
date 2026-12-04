const cover = ["cover", "A patched taxi with an amber roof lamp passes under Bastion’s rusted overpasses.", 1100, 1650];

const chapterArt = {
  1: ["bastion", "Rain crosses welded trusses and wet service lanes in Bastion."],
  4: ["charcoal", "Curled charcoal sketches sit by a rain-streaked window."],
  5: ["archive", "Cold light falls across the terminal in Bastion’s underground records archive."],
  8: ["filmstock", "A strip of film in a projector beam evokes the chapter’s image of memory as film stock."],
  11: ["windshield", "The empty road is reflected in the Interceptor’s wet windshield."],
  16: ["tunnel", "Copper lights stretch along the walls of a descending tunnel."],
};

export default function TaxiCopArt({ variant = "cover", chapter, className, priority = false }) {
  const art = variant === "chapter" ? chapterArt[chapter] : cover;
  if (!art) return null;
  const [name, description, width = 1100, height = 734] = art;
  const illustration = (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}literary-assets/${name}.webp`}
      alt={description}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
  return variant === "chapter" ? <figure className="taxi-reader-illustration">{illustration}</figure> : illustration;
}
