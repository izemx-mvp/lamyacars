/** The site's photographs: `public/photos/<name>-s.webp` (900 px) and `-l.webp` (full size). */
export function Photo({
  name,
  alt = "",
  sizes = "100vw",
  className = "",
  eager = false,
}: {
  name: string;
  alt?: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      src={`/photos/${name}-l.webp`}
      srcSet={`/photos/${name}-s.webp 900w, /photos/${name}-l.webp 1800w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      className={className}
    />
  );
}
