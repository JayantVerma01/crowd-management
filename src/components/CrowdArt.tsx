// Decorative field of "people" dots: a quiet nod to the product without stock imagery.
const dots = Array.from({ length: 150 }, (_, i) => {
  const col = i % 15;
  const row = Math.floor(i / 15);
  const seed = Math.sin(i * 12.9898) * 43758.5453;
  const r = Number((seed - Math.floor(seed)).toFixed(3));
  return { x: 20 + col * 36 + (row % 2) * 14, y: 20 + row * 36, r, i };
});

export default function CrowdArt() {
  return (
    <svg viewBox="0 0 580 380" width="100%" aria-hidden role="presentation">
      {dots.map((d) => (
        <circle
          key={d.i}
          cx={d.x}
          cy={d.y}
          r={d.r > 0.9 ? 9 : 5}
          fill={d.r > 0.9 ? "#C4542F" : d.r > 0.8 ? "#D69E2E" : "#FBF6EA"}
          opacity={d.r > 0.8 ? 1 : Number((0.14 + d.r * 0.3).toFixed(2))}
        />
      ))}
    </svg>
  );
}
