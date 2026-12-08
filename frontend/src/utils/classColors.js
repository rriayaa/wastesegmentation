/**
 * Muted, high-contrast palette for the 10 YOLOv11-seg waste categories + fallbacks.
 */
const PRESET_COLORS = {
  'metal barrels': { stroke: '#475569', fill: 'rgba(71, 85, 105, 0.28)', dot: '#475569', label: 'Metal barrels' },
  'plastic packaging': { stroke: '#0284c7', fill: 'rgba(2, 132, 199, 0.28)', dot: '#0284c7', label: 'Plastic packaging' },
  pallets: { stroke: '#b45309', fill: 'rgba(180, 83, 9, 0.28)', dot: '#b45309', label: 'Pallets' },
  vehicles: { stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.28)', dot: '#2563eb', label: 'Vehicles' },
  tyres: { stroke: '#334155', fill: 'rgba(51, 65, 85, 0.28)', dot: '#334155', label: 'Tyres' },
  asbestos: { stroke: '#dc2626', fill: 'rgba(220, 38, 38, 0.28)', dot: '#dc2626', label: 'Asbestos' },
  textile: { stroke: '#be185d', fill: 'rgba(190, 24, 93, 0.28)', dot: '#be185d', label: 'Textile' },
  'construction and demolition materials': {
    stroke: '#d97706',
    fill: 'rgba(217, 119, 6, 0.28)',
    dot: '#d97706',
    label: 'C&D Materials',
  },
  scrap: { stroke: '#0f766e', fill: 'rgba(15, 118, 110, 0.28)', dot: '#0f766e', label: 'Scrap' },
  'mixed items': { stroke: '#7c3aed', fill: 'rgba(124, 58, 237, 0.28)', dot: '#7c3aed', label: 'Mixed items' },
  plastic: { stroke: '#0284c7', fill: 'rgba(2, 132, 199, 0.28)', dot: '#0284c7', label: 'Plastic' },
  metal: { stroke: '#475569', fill: 'rgba(71, 85, 105, 0.28)', dot: '#475569', label: 'Metal' },
  organic: { stroke: '#059669', fill: 'rgba(5, 150, 105, 0.28)', dot: '#059669', label: 'Organic' },
  paper: { stroke: '#d97706', fill: 'rgba(217, 119, 6, 0.28)', dot: '#d97706', label: 'Paper' },
};

const FALLBACK_PALETTE = [
  { stroke: '#0f766e', fill: 'rgba(15, 118, 110, 0.28)', dot: '#0f766e' },
  { stroke: '#2563eb', fill: 'rgba(37, 99, 235, 0.28)', dot: '#2563eb' },
  { stroke: '#9333ea', fill: 'rgba(147, 51, 234, 0.28)', dot: '#9333ea' },
  { stroke: '#c2410c', fill: 'rgba(194, 65, 12, 0.28)', dot: '#c2410c' },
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
