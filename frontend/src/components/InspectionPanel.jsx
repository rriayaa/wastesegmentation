import { useState } from 'react';
import {
  Download,
  SlidersHorizontal,
  Crosshair,
  FileJson,
  ExternalLink,
  Info,
} from 'lucide-react';
import { getClassStyle } from '../utils/classColors';

export default function InspectionPanel({
  imageInfo,
  result,
  allDetections,
  detections,
  wasteClasses,
  confidenceThreshold,
  onConfidenceChange,
  activeClassFilter,
  onClassFilterChange,
  selectedId,
  onSelectDetection,
}) {
  const [showConfInfo, setShowConfInfo] = useState(false);
  const thresholdFiltered = (allDetections || []).filter(
    (det) => (det.confidence ?? 0) >= confidenceThreshold
  );

  const classCounts = thresholdFiltered.reduce((acc, item) => {
    const key = (item.class_name || 'unknown').toLowerCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const sortedClasses = Object.entries(classCounts).sort((a, b) => b[1] - a[1]);
  const totalFiltered = detections.length;

  const avgConfidence =
    totalFiltered > 0
      ? Math.round(
          (detections.reduce((sum, d) => sum + (d.confidence || 0), 0) /
            totalFiltered) *
            100
        )
      : 0;

  const handleExportJson = () => {
    if (!result) return;
    const payload = {
      file_name: imageInfo?.name,
      image_width: result.image_width,
      image_height: result.image_height,
      confidence_threshold: confidenceThreshold,
      class_filter: activeClassFilter,
      total_objects: detections.length,
      detections,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aerowaste-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPng = () => {
    if (!imageInfo || !result) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      detections.forEach((det) => {
        const style = getClassStyle(det.class_name);
        if (det.polygon?.length) {
          ctx.beginPath();
          det.polygon.forEach(([px, py], i) => {
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.fillStyle = style.fill;
          ctx.fill();
          ctx.lineWidth = Math.max(canvas.width * 0.002, 2);
          ctx.strokeStyle = style.stroke;
          ctx.stroke();
        }
      });

      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `aerowaste-segmented-${Date.now()}.png`;
      a.click();
    };
    img.src = result.images?.segmented_image_url || imageInfo.url;
  };

  return (
    <aside className="flex h-full w-full flex-col border-t border-zinc-200 bg-white lg:w-[360px] lg:shrink-0 lg:border-t-0 lg:border-l">
      {/* Inspector Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-200 px-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Inspector
        </span>
        <span className="font-mono-tabular rounded bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
          {result ? (result.source === 'live' ? 'YOLOv26n-seg' : 'demo-sim') : 'best.pt'}
        </span>
      </div>

      {!result ? (
        <div className="flex flex-1 flex-col justify-between overflow-y-auto p-5">
          <div className="space-y-5">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-2 flex items-center gap-2 text-slate-800">
                <Crosshair className="h-4 w-4 text-teal-700" strokeWidth={1.75} />
                <p className="text-xs font-semibold">
                  {imageInfo ? 'Image Ready' : 'Awaiting UAV Imagery'}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">
                {imageInfo
                  ? 'Click Run Segmentation in the top bar to detect and segment waste instances.'
                  : 'Upload an aerial drone photograph on the canvas to start waste instance segmentation.'}
              </p>
            </div>

            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Model Specifications
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
                  <span className="text-slate-500">Architecture</span>
                  <span className="font-medium text-slate-800">YOLOv26n-seg</span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
                  <span className="text-slate-500">Input Size</span>
                  <span className="font-mono-tabular font-medium text-slate-800">
                    640 × 640
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
                  <span className="text-slate-500">Endpoint</span>
                  <span className="font-mono-tabular font-medium text-slate-800">
                    POST /predict
                  </span>
                </div>
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Class Catalog ({wasteClasses.length})
              </p>
              <div className="grid grid-cols-1 gap-1">
                {wasteClasses.map((cls) => {
                  const style = getClassStyle(cls);
                  return (
                    <div
                      key={cls}
                      className="flex items-center gap-2 rounded px-2 py-1 text-xs text-slate-600"
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: style.dot }}
                      />
                      <span className="truncate">{cls}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Metrics Grid */}
          <div className="grid shrink-0 grid-cols-3 divide-x divide-slate-200 border-b border-slate-200">
            <div className="px-3.5 py-3">
              <p className="text-[11px] text-slate-500">Objects</p>
              <p className="font-mono-tabular mt-0.5 text-lg font-semibold text-slate-900">
                {totalFiltered}
              </p>
            </div>
            <div className="px-3.5 py-3">
              <p className="text-[11px] text-slate-500">Avg Conf</p>
              <p className="font-mono-tabular mt-0.5 text-lg font-semibold text-slate-900">
                {avgConfidence}%
              </p>
            </div>
            <div className="px-3.5 py-3">
              <p className="text-[11px] text-slate-500">Latency</p>
              <p className="font-mono-tabular mt-0.5 text-lg font-semibold text-slate-900">
                {result.inference_ms ?? '—'}
                <span className="ml-0.5 text-[10px] font-normal text-slate-400">
                  ms
                </span>
              </p>
            </div>
          </div>

          {/* Confidence Slider */}
          <div className="relative shrink-0 border-b border-slate-200 px-4 py-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="confidence-slider"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
                  <span>Confidence Threshold</span>
                </label>

                <div
                  className="relative flex items-center"
                  onMouseEnter={() => setShowConfInfo(true)}
                  onMouseLeave={() => setShowConfInfo(false)}
                >
                  <button
                    type="button"
                    onClick={() => setShowConfInfo((v) => !v)}
                    aria-label="Penjelasan Confidence Threshold"
                    className="flex h-4 w-4 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Info className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>

                  {showConfInfo && (
                    <div className="absolute top-6 left-1/2 z-30 w-64 -translate-x-1/2 rounded-lg border border-slate-700 bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-200 shadow-xl">
                      <p className="font-semibold text-white">
                        Batas Keyakinan AI
                      </p>
                      <p className="mt-1 text-slate-300">
                        Mengatur seberapa yakin model AI sebelum menampilkan objek sampah:
                      </p>
                      <ul className="mt-1.5 space-y-1 text-slate-300">
                        <li>
                          <span className="font-medium text-teal-400">Tinggi (kanan):</span>{' '}
                          Hanya objek yang sangat pasti yang muncul (lebih akurat, lebih sedikit).
                        </li>
                        <li>
                          <span className="font-medium text-amber-400">Rendah (kiri):</span>{' '}
                          Objek yang agak samar ikut terdeteksi (lebih sensitif, bisa ada salah deteksi).
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-slate-900">
                {Math.round(confidenceThreshold * 100)}%
              </span>
            </div>
            <input
              id="confidence-slider"
              type="range"
              min="0.25"
              max="0.95"
              step="0.05"
              value={confidenceThreshold}
              onChange={(e) => onConfidenceChange(parseFloat(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded bg-slate-200 accent-slate-900"
            />
          </div>

          {/* Class Breakdown + Filter */}
          <div className="shrink-0 border-b border-slate-200 px-4 py-3">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">
                Waste Classes
              </span>
              {activeClassFilter && (
                <button
                  type="button"
                  onClick={() => onClassFilterChange(null)}
                  className="text-[11px] font-medium text-teal-700 hover:underline"
                >
                  Clear filter
                </button>
              )}
            </div>

            {sortedClasses.length === 0 ? (
              <p className="text-xs text-slate-400">No objects above threshold.</p>
            ) : (
              <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                {sortedClasses.map(([cls, count]) => {
                  const style = getClassStyle(cls);
                  const isActive = activeClassFilter === cls;
                  const pct =
                    thresholdFiltered.length > 0
                      ? Math.round((count / thresholdFiltered.length) * 100)
                      : 0;

                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => onClassFilterChange(isActive ? null : cls)}
                      className={`block w-full rounded-md px-2 py-1.5 text-left transition ${
                        isActive
                          ? 'bg-slate-100 ring-1 ring-slate-300'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: style.dot }}
                          />
                          <span className="font-medium text-slate-800">
                            {style.label}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-slate-500">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: style.dot }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Scrollable Detection List */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            <p className="mb-2 text-xs font-medium text-slate-700">
              Detections ({totalFiltered})
            </p>
            <div className="space-y-1.5">
              {detections.map((det, idx) => {
                const id = det.id ?? `det-${idx}`;
                const style = getClassStyle(det.class_name);
                const isSelected = selectedId === id;
                const confPct = Math.round((det.confidence || 0) * 100);
                const [x1 = 0, y1 = 0, x2 = 0, y2 = 0] = det.bbox || [];
                const boxW = Math.max(0, Math.round(x2 - x1));
                const boxH = Math.max(0, Math.round(y2 - y1));

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectDetection(isSelected ? null : id)}
                    className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: style.dot }}
                      />
                      <div>
                        <div className="font-medium text-slate-800">
                          {style.label}{' '}
                          <span className="font-normal text-slate-400">#{idx + 1}</span>
                        </div>
                        <div className="font-mono-tabular text-[10px] text-slate-400">
                          {boxW}×{boxH} px
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-tabular rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
                      {confPct}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Backend Rendered Outputs + Export Footer */}
          <div className="shrink-0 space-y-2 border-t border-slate-200 p-3">
            {result.images?.mask_map_url && (
              <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
                <span>Backend Outputs</span>
                <div className="flex items-center gap-3">
                  <a
                    href={result.images.segmented_image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-teal-700"
                  >
                    <span>Segmented</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={result.images.mask_map_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-slate-700 hover:text-teal-700"
                  >
                    <span>Mask Map</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportPng}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.75} />
                <span>Export PNG</span>
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <FileJson className="h-3.5 w-3.5 text-slate-500" strokeWidth={1.75} />
                <span>Export JSON</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
