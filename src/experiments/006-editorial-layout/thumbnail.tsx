/**
 * Adaptive Light/Dark 16:9 cover for Day 006: the staggered layout in small.
 */
export default function EditorialLayoutThumbnail() {
  const textLine = (x: number, y: number, width: number) => (
    <rect
      x={x}
      y={y}
      width={width}
      height="2.5"
      fill="var(--color-thumb-text)"
      fillOpacity="0.45"
    />
  );

  return (
    <div className="h-full w-full overflow-hidden bg-[var(--color-thumb-bg)]">
      <svg viewBox="0 0 480 270" className="h-full w-full" aria-hidden="true">
        <g
          fill="var(--color-thumb-text)"
          fontFamily="Switzer, var(--font-sans)"
          fontSize="58.6"
          fontWeight="500"
          letterSpacing="-1.44"
        >
          <text x="13.7" y="57.5">The train</text>
          <text x="125.8" y="110.2">beside</text>
          <text x="243.4" y="162.9">the sea</text>
        </g>
        <image href="/media/editorial/train.jpg" x="15.4" y="110.2" width="106.5" height="159.8" />
        <image href="/media/editorial/street.jpg" x="243.8" y="183.6" width="106.5" height="71" />
        <image href="/media/editorial/waves.jpg" x="358.1" y="183.6" width="106.5" height="71" />
        {textLine(129.6, 184, 88)}
        {textLine(129.6, 193, 102)}
        {textLine(129.6, 202, 99)}
        {textLine(129.6, 211, 66)}
        {textLine(129.6, 234, 46)}
        {textLine(129.6, 243, 62)}
        {textLine(129.6, 252, 42)}
      </svg>
    </div>
  );
}
