/**
 * Muted, high-contrast palette for waste categories.
 * Falls back deterministically for any custom class names returned by best.pt.
 */
const PRESET_COLORS = {
  plastic: { stroke: '#0284c7', fill: 'rgba(2, 132, 199, 0.24)', dot: '#0284c7', label: 'Plastic' },
  metal: { stroke: '#475569', fill: 'rgba(71, 85, 105, 0.24)', dot: '#475569', label: 'Metal' },
  organic: { stroke: '#059669', fill: 'rgba(5, 150, 105, 0.24)', dot: '#059669', label: 'Organic' },
  glass: { stroke: '#0d9488', fill: 'rgba(13, 148, 136, 0.24)', dot: '#0d9488', label: 'Glass' },
  paper: { stroke: '#d97706', fill: 'rgba(217, 119, 6, 0.24)', dot: '#d97706', label: 'Paper' },
  cardboard: { stroke: '#b45309', fill: 'rgba(180, 83, 9, 0.24)', dot: '#b45309', label: 'Cardboard' },
  rubber: { stroke: '#4f46e5', fill: 'rgba(79, 70, 229, 0.24)', dot: '#4f46e5', label: 'Rubber' },
  textile: { stroke: '#be185d', fill: 'rgba(190, 24, 93, 0.24)', dot: '#be185d', label: 'Textile' },
};

const FALLBACK_PALETTE = [
  { stroke: '#0f766e', fill: 'rgba(15, 118, 110, 0.24)', dot: '#0f766e' },
  { stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.24)', dot: '#2563eb' },
  { stroke: '#9333ea', fill: 'rgba(147, 51, 234, 0.24)', dot: '#9333ea' },
  { stroke: '#c2410c', fill: 'rgba(194, 65, 12, 0.24)', dot: '#c2410c' },
];

export function getClassStyle(className = 'unknown') {
  const key = className.toLowerCase().trim();
  if (PRESET_COLORS[key]) {
    return PRESET_COLORS[key];
  }

  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = key.charCodeAt(i) + ((hash << 5) - hash);
  }
  const color = FALLBACK_PALETTE[Math.abs(hash) % FALLBACK_PALETTE.length];
  return {
    ...color,
    label: className.charAt(0).toUpperCase() + className.slice(1),
  };
}

