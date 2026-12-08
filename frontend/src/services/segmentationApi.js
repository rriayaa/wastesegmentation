const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const DEFAULT_WASTE_CLASSES = [
  'Metal barrels',
  'Plastic packaging',
  'Pallets',
  'Vehicles',
  'Tyres',
  'Asbestos',
  'Textile',
  'Construction and demolition materials',
  'Scrap',
  'Mixed items',
];

/**
 * Checks whether the FastAPI backend is reachable and has loaded best.pt.
 */
export async function checkApiHealth() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
    });
    if (!response.ok) return { connected: false, modelLoaded: false };
    const data = await response.json();
    return {
      connected: data.status === 'healthy' || data.status === 'ok',
      modelLoaded: Boolean(data.model_loaded),
      totalClasses: data.total_classes,
    };
  } catch {
    return { connected: false, modelLoaded: false };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Fetches detectable waste classes from GET /classes.
 */
export async function fetchWasteClasses() {
  try {
    const response = await fetch(`${API_BASE_URL}/classes`);
    if (!response.ok) return DEFAULT_WASTE_CLASSES;
    const data = await response.json();
    if (data.classes && typeof data.classes === 'object') {
      return Object.values(data.classes);
    }
    return DEFAULT_WASTE_CLASSES;
  } catch {
    return DEFAULT_WASTE_CLASSES;
  }
}

/**
 * Sends a UAV image file to POST /predict on the FastAPI backend
 * and normalizes the response for the Studio UI.
 */
export async function predictWasteSegmentation(file, confThreshold = 0.15) {
  const formData = new FormData();
  formData.append('file', file);

  const startedAt = performance.now();
  const response = await fetch(`${API_BASE_URL}/predict?conf=${confThreshold}`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `Request failed with status ${response.status}`);
  }

  const data = await response.json();
  const elapsedMs = Math.round(performance.now() - startedAt);

  const rawItems = data.detected_items || data.detections || [];
  const detections = rawItems.map((item, idx) => {
    const bbox = item.box
      ? [item.box.xmin, item.box.ymin, item.box.xmax, item.box.ymax]
      : item.bbox || [0, 0, 0, 0];

    return {
      id: item.id ?? `det-${idx}`,
      class_id: item.class_id,
      class_name: item.class_name,
      confidence: item.confidence,
      bbox,
      polygon: item.polygon_mask || item.polygon || [],
    };
  });

  return {
    image_width: data.image_size?.width ?? data.image_width,
    image_height: data.image_size?.height ?? data.image_height,
    total_objects: data.total_detected ?? data.total_objects ?? detections.length,
    detections,
    images: data.images || null,
    inference_ms: data.inference_ms ?? elapsedMs,
    source: 'live',
  };
}

/**
 * Generates realistic simulated instance segmentation output scaled to the uploaded image
 * so the UI can be previewed when the backend is offline.
 */
export async function simulatePrediction(width, height) {
  await new Promise((resolve) => setTimeout(resolve, 650));

  const w = width || 1920;
  const h = height || 1080;

  const detections = [
    {
      id: 'det-1',
      class_name: 'Plastic packaging',
      confidence: 0.94,
      bbox: [Math.round(w * 0.16), Math.round(h * 0.24), Math.round(w * 0.29), Math.round(h * 0.41)],
      polygon: [
        [Math.round(w * 0.17), Math.round(h * 0.26)],
        [Math.round(w * 0.26), Math.round(h * 0.24)],
        [Math.round(w * 0.29), Math.round(h * 0.35)],
        [Math.round(w * 0.24), Math.round(h * 0.41)],
        [Math.round(w * 0.16), Math.round(h * 0.37)],
      ],
    },
    {
      id: 'det-2',
      class_name: 'Metal barrels',
      confidence: 0.89,
      bbox: [Math.round(w * 0.48), Math.round(h * 0.38), Math.round(w * 0.61), Math.round(h * 0.54)],
      polygon: [
        [Math.round(w * 0.49), Math.round(h * 0.4)],
        [Math.round(w * 0.59), Math.round(h * 0.38)],
        [Math.round(w * 0.61), Math.round(h * 0.5)],
        [Math.round(w * 0.52), Math.round(h * 0.54)],
        [Math.round(w * 0.48), Math.round(h * 0.47)],
      ],
    },
    {
      id: 'det-3',
      class_name: 'Tyres',
      confidence: 0.85,
      bbox: [Math.round(w * 0.66), Math.round(h * 0.21), Math.round(w * 0.77), Math.round(h * 0.33)],
      polygon: [
        [Math.round(w * 0.67), Math.round(h * 0.22)],
        [Math.round(w * 0.75), Math.round(h * 0.21)],
        [Math.round(w * 0.77), Math.round(h * 0.3)],
        [Math.round(w * 0.7), Math.round(h * 0.33)],
        [Math.round(w * 0.66), Math.round(h * 0.28)],
      ],
    },
    {
      id: 'det-4',
      class_name: 'Scrap',
      confidence: 0.78,
      bbox: [Math.round(w * 0.31), Math.round(h * 0.62), Math.round(w * 0.45), Math.round(h * 0.79)],
      polygon: [
        [Math.round(w * 0.33), Math.round(h * 0.62)],
        [Math.round(w * 0.43), Math.round(h * 0.65)],
        [Math.round(w * 0.45), Math.round(h * 0.76)],
        [Math.round(w * 0.36), Math.round(h * 0.79)],
        [Math.round(w * 0.31), Math.round(h * 0.71)],
      ],
    },
  ];

  return {
    image_width: w,
    image_height: h,
    total_objects: detections.length,
    detections,
    images: null,
    inference_ms: 142,
    source: 'demo',
  };
}
