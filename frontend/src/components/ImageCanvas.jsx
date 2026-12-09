import { useRef, useState } from 'react';
import {
  UploadCloud,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Layers,
  SquareDashed,
  Tag,
  Eye,
  EyeOff,
  Hand,
  MousePointer,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { getClassStyle } from '../utils/classColors';

const AERIAL_BACKDROP_URL =
  'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1920&q=80';

const SAMPLE_PREVIEW_URL =
  'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=80';

export default function ImageCanvas({
  imageInfo,
  result,
  detections,
  wasteClasses,
  history,
  activeHistoryId,
  onSelectHistory,
  error,
  selectedId,
  onSelectDetection,
  onFileSelected,
}) {
  const inputRef = useRef(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [backdropLoaded, setBackdropLoaded] = useState(true);
  const [loadingSample, setLoadingSample] = useState(false);

  // Canvas view controls
  const [tool, setTool] = useState('select'); // 'select' | 'pan'
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0 });

  // View mode: 'interactive' | 'yolo' | 'mask' | 'original'
  const [viewMode, setViewMode] = useState('interactive');
  const [showMasks, setShowMasks] = useState(true);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [maskOpacity, setMaskOpacity] = useState(0.35);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setViewMode('interactive');
    onFileSelected(file);
  };

  const handleLoadSample = async () => {
    setLoadingSample(true);
    try {
      const response = await fetch(SAMPLE_PREVIEW_URL);
      const blob = await response.blob();
      const file = new File([blob], 'uav-waste-sample.jpg', {
        type: blob.type || 'image/jpeg',
      });
      handleFiles([file]);
    } catch {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#27302a';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = '#3a473e';
      ctx.fillRect(180, 140, 260, 180);
      ctx.fillStyle = '#4f5d52';
      ctx.fillRect(620, 250, 220, 160);
      canvas.toBlob((blob) => {
        if (blob) {
          handleFiles([new File([blob], 'uav-sample-scene.png', { type: 'image/png' })]);
        }
      }, 'image/png');
    } finally {
      setLoadingSample(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDraggingFile(false);
    handleFiles(event.dataTransfer.files);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(4, +(z + 0.25).toFixed(2)));
  const handleZoomOut = () => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleWheel = (event) => {
    if (!imageInfo) return;
    event.preventDefault();
    const delta = event.deltaY < 0 ? 0.15 : -0.15;
    setZoom((z) => Math.min(4, Math.max(0.5, +(z + delta).toFixed(2))));
  };

  const handleMouseDown = (event) => {
    if (tool !== 'pan' && event.button !== 1) return;
    setIsPanning(true);
    panStartRef.current = { x: event.clientX - pan.x, y: event.clientY - pan.y };
  };

  const handleMouseMove = (event) => {
    if (!isPanning) return;
    setPan({
      x: event.clientX - panStartRef.current.x,
      y: event.clientY - panStartRef.current.y,
    });
  };

  const handleMouseUp = () => setIsPanning(false);

  if (!imageInfo) {
    return (
      <div className="studio-grid-bg relative flex h-full w-full items-center justify-center overflow-y-auto p-6 lg:p-12">
        {backdropLoaded && (
          <img
            src={AERIAL_BACKDROP_URL}
            alt=""
            aria-hidden="true"
            onError={() => setBackdropLoaded(false)}
            className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-15 grayscale"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/70 to-[#09090b]/90"
        />

        {/* Subtle drone viewfinder corner brackets */}
        <div className="pointer-events-none absolute inset-5 hidden border border-white/[0.04] sm:block">
          <span className="absolute -top-px -left-px h-3 w-3 border-t border-l border-zinc-500/60" />
          <span className="absolute -top-px -right-px h-3 w-3 border-t border-r border-zinc-500/60" />
          <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-zinc-500/60" />
          <span className="absolute -right-px -bottom-px h-3 w-3 border-r border-b border-zinc-500/60" />
        </div>

        <div className="relative z-10 mx-auto grid w-full max-w-4xl grid-cols-1 items-center gap-8 md:grid-cols-12">
          {/* Left: Editorial Headline + Tactile Upload Dropzone */}
          <div className="flex flex-col gap-5 md:col-span-6">
            <div>
              <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-zinc-500">
                01 / Aerial Inspection Workbench
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-[28px] sm:leading-tight">
                UAV Waste Instance Segmentation
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Drop an aerial drone photograph to isolate waste contours, inspect per-class counts, and export mask telemetry.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
              }}
              className={`group flex cursor-pointer flex-col items-start justify-center rounded-xl border p-6 transition ${
                isDraggingFile
                  ? 'border-emerald-400 bg-emerald-950/20'
                  : 'border-zinc-800 bg-zinc-950/80 hover:border-zinc-600 hover:bg-zinc-900/80'
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 transition group-hover:border-zinc-700 group-hover:text-white">
                  <UploadCloud className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <span className="font-mono-tabular text-[11px] text-zinc-500">
                  JPG · PNG · JPEG
                </span>
              </div>

              <p className="mt-4 text-sm font-medium text-zinc-100">
                Select or drop UAV imagery
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Processed locally via <span className="font-mono-tabular text-zinc-300">best.pt</span> at 640px
              </p>

              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
              <span className="text-xs text-zinc-500">
                No aerial photo on hand?
              </span>
              <button
                type="button"
                onClick={handleLoadSample}
                disabled={loadingSample}
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-200 transition hover:text-white disabled:opacity-50"
              >
                <span>{loadingSample ? 'Loading sample...' : 'Load sample UAV scene'}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* Right: Framed Sample Inspection Plate */}
          <div className="md:col-span-6">
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950/90 shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-800/80 px-3.5 py-2">
                <span className="font-mono-tabular text-[11px] text-zinc-400">
                  SAMPLE_FRAME_01.JPG
                </span>
                <span className="font-mono-tabular text-[10px] text-emerald-400">
                  YOLOv26n-SEG
                </span>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
                <img
                  src={SAMPLE_PREVIEW_URL}
                  alt="Aerial waste sample frame"
                  className="h-full w-full object-cover opacity-85"
                />
                <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full">
                  <polygon
                    points="64,92 146,78 164,148 82,166"
                    fill="rgba(2, 132, 199, 0.28)"
                    stroke="#38bdf8"
                    strokeWidth="1.75"
                  />
                  <rect x="64" y="60" width="114" height="18" rx="2" fill="#09090b" fillOpacity="0.85" />
                  <text
                    x="70"
                    y="72"
                    fill="#f4f4f5"
                    fontSize="10"
                    fontWeight="500"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Plastic 0.94
                  </text>

                  <polygon
                    points="220,130 314,118 332,205 234,218"
                    fill="rgba(16, 185, 129, 0.25)"
                    stroke="#34d399"
                    strokeWidth="1.75"
                  />
                  <rect x="220" y="98" width="96" height="18" rx="2" fill="#09090b" fillOpacity="0.85" />
                  <text
                    x="226"
                    y="110"
                    fill="#f4f4f5"
                    fontSize="10"
                    fontWeight="500"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    Scrap 0.89
                  </text>
                </svg>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800/80 px-3.5 py-2.5 text-[11px] text-zinc-500">
                <span>{wasteClasses.length} waste categories</span>
                <span className="font-mono-tabular text-zinc-400">
                  PNG · JSON Export
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const width = result?.image_width || imageInfo.width || 1920;
  const height = result?.image_height || imageInfo.height || 1080;

  const hasBackendImages = Boolean(
    result?.images?.segmented_image_url && result?.images?.mask_map_url
  );

  const displayedImageUrl = (() => {
    if (viewMode === 'yolo' && result?.images?.segmented_image_url) {
      return result.images.segmented_image_url;
    }
    if (viewMode === 'mask' && result?.images?.mask_map_url) {
      return result.images.mask_map_url;
    }
    return imageInfo.url;
  })();

  const showInteractiveSvg =
    viewMode === 'interactive' && detections.length > 0;

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Left Slim Tool Rail */}
      <div className="z-10 flex w-11 shrink-0 flex-col items-center justify-between border-r border-zinc-800 bg-zinc-950 py-3">
        <div className="flex flex-col items-center gap-1.5">
          <ToolButton
            active={tool === 'select'}
            onClick={() => setTool('select')}
            title="Inspect / Select Object"
          >
            <MousePointer className="h-4 w-4" strokeWidth={1.75} />
          </ToolButton>
          <ToolButton
            active={tool === 'pan'}
            onClick={() => setTool('pan')}
            title="Pan Canvas (Drag)"
          >
            <Hand className="h-4 w-4" strokeWidth={1.75} />
          </ToolButton>

          <div className="my-1.5 h-px w-5 bg-zinc-800" />

          <ToolButton onClick={handleZoomIn} title="Zoom In">
            <ZoomIn className="h-4 w-4" strokeWidth={1.75} />
          </ToolButton>
          <ToolButton onClick={handleZoomOut} title="Zoom Out">
            <ZoomOut className="h-4 w-4" strokeWidth={1.75} />
          </ToolButton>
          <ToolButton onClick={handleResetView} title="Fit to Screen">
            <Maximize2 className="h-4 w-4" strokeWidth={1.75} />
          </ToolButton>

          {result && (
            <>
              <div className="my-1.5 h-px w-5 bg-zinc-800" />
              <ToolButton
                active={viewMode !== 'original'}
                onClick={() =>
                  setViewMode((m) => (m === 'original' ? 'interactive' : 'original'))
                }
                title={viewMode === 'original' ? 'Show Overlays' : 'Show Original'}
              >
                {viewMode === 'original' ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </ToolButton>
              <ToolButton
                active={viewMode === 'interactive' && showMasks}
                disabled={viewMode !== 'interactive'}
                onClick={() => setShowMasks((v) => !v)}
                title="Toggle Segmentation Masks"
              >
                <Layers className="h-4 w-4" strokeWidth={1.75} />
              </ToolButton>
              <ToolButton
                active={viewMode === 'interactive' && showBoxes}
                disabled={viewMode !== 'interactive'}
                onClick={() => setShowBoxes((v) => !v)}
                title="Toggle Bounding Boxes"
              >
                <SquareDashed className="h-4 w-4" strokeWidth={1.75} />
              </ToolButton>
              <ToolButton
                active={viewMode === 'interactive' && showLabels}
                disabled={viewMode !== 'interactive'}
                onClick={() => setShowLabels((v) => !v)}
                title="Toggle Object Labels"
              >
                <Tag className="h-4 w-4" strokeWidth={1.75} />
              </ToolButton>
            </>
          )}
        </div>
      </div>

      {/* Center Dark Stage */}
      <div
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`studio-grid-bg relative flex flex-1 items-center justify-center overflow-hidden select-none ${
          tool === 'pan' ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
        }`}
      >
        {/* Top Floating View Mode Switcher */}
        {result && (
          <div className="pointer-events-auto absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-lg border border-zinc-800 bg-zinc-950/90 p-1 text-[11px] backdrop-blur-md">
            <ModeTab
              active={viewMode === 'interactive'}
              onClick={() => setViewMode('interactive')}
            >
              Interactive
            </ModeTab>
            {hasBackendImages && (
              <>
                <ModeTab
                  active={viewMode === 'yolo'}
                  onClick={() => setViewMode('yolo')}
                >
                  YOLO Render
                </ModeTab>
                <ModeTab
                  active={viewMode === 'mask'}
                  onClick={() => setViewMode('mask')}
                >
                  Mask Map
                </ModeTab>
              </>
            )}
            <ModeTab
              active={viewMode === 'original'}
              onClick={() => setViewMode('original')}
            >
              Original
            </ModeTab>
          </div>
        )}

        {error && (
          <div className="absolute top-14 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-md border border-red-500/40 bg-red-950/90 px-3 py-1.5 text-xs text-red-200 shadow-lg backdrop-blur-sm">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isPanning ? 'none' : 'transform 120ms ease-out',
          }}
          className="relative inline-block max-h-[80vh] max-w-[90%]"
        >
          <img
            src={displayedImageUrl}
            alt={imageInfo.name}
            draggable={false}
            className="block max-h-[80vh] w-auto max-w-full rounded-sm object-contain shadow-2xl ring-1 ring-white/10"
          />

          {showInteractiveSvg && (
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              {detections.map((det, idx) => {
                const id = det.id ?? `det-${idx}`;
                const style = getClassStyle(det.class_name);
                const isSelected = selectedId === id;
                const [x1, y1, x2, y2] = det.bbox || [0, 0, 0, 0];
                const pointsStr = (det.polygon || [])
                  .map(([px, py]) => `${px},${py}`)
                  .join(' ');
                const strokeBase = Math.max(width * 0.0016, 1.5);
                const fontSize = Math.max(width * 0.012, 13);
                const labelText = `${style.label} ${Math.round((det.confidence || 0) * 100)}%`;
                const labelWidth = labelText.length * fontSize * 0.58 + fontSize * 0.9;
                const labelHeight = fontSize * 1.55;
                const labelY = Math.max(0, y1 - labelHeight - 2);

                return (
                  <g
                    key={id}
                    onClick={(e) => {
                      if (tool !== 'select') return;
                      e.stopPropagation();
                      onSelectDetection(isSelected ? null : id);
                    }}
                    className={tool === 'select' ? 'cursor-pointer' : undefined}
                  >
                    {showMasks && pointsStr && (
                      <polygon
                        points={pointsStr}
                        fill={style.stroke}
                        fillOpacity={isSelected ? Math.min(maskOpacity + 0.25, 0.8) : maskOpacity}
                        stroke={style.stroke}
                        strokeWidth={isSelected ? strokeBase * 2.2 : strokeBase}
                      />
                    )}

                    {showBoxes && det.bbox && (
                      <rect
                        x={x1}
                        y={y1}
                        width={Math.max(0, x2 - x1)}
                        height={Math.max(0, y2 - y1)}
                        fill="transparent"
                        stroke={style.stroke}
                        strokeWidth={isSelected ? strokeBase * 2 : strokeBase * 0.9}
                        strokeDasharray={
                          isSelected ? undefined : `${strokeBase * 4} ${strokeBase * 2.5}`
                        }
                      />
                    )}

                    {showLabels && det.bbox && (
                      <g>
                        <rect
                          x={x1}
                          y={labelY}
                          width={labelWidth}
                          height={labelHeight}
                          rx={Math.max(width * 0.0025, 3)}
                          fill={isSelected ? '#09090b' : style.stroke}
                        />
                        <text
                          x={x1 + fontSize * 0.45}
                          y={labelY + labelHeight * 0.7}
                          fill="#ffffff"
                          fontSize={fontSize}
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                        >
                          {labelText}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        {/* Bottom-left Floating HUD */}
        <div className="pointer-events-auto absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-zinc-800 bg-zinc-950/90 px-3 py-1.5 text-[11px] text-zinc-300 backdrop-blur-md">
          <span className="font-mono-tabular font-medium text-zinc-100">
            {Math.round(zoom * 100)}%
          </span>
          {viewMode === 'interactive' && result && showMasks && (
            <>
              <span className="h-3 w-px bg-zinc-800" />
              <div className="flex items-center gap-2">
                <span className="text-zinc-400">Mask Opacity</span>
                <input
                  type="range"
                  min="0.1"
                  max="0.75"
                  step="0.05"
                  value={maskOpacity}
                  onChange={(e) => setMaskOpacity(parseFloat(e.target.value))}
                  className="h-1 w-16 cursor-pointer appearance-none rounded bg-zinc-700 accent-emerald-400"
                />
              </div>
            </>
          )}
        </div>

        {/* Bottom-right Session History Filmstrip */}
        {history.length > 1 && (
          <div className="pointer-events-auto absolute right-3 bottom-3 flex max-w-[55%] items-center gap-1.5 overflow-x-auto rounded-md border border-zinc-800 bg-zinc-950/90 p-1.5 backdrop-blur-md">
            {history.map((item) => {
              const isActive = item.id === activeHistoryId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectHistory(item.id)}
                  title={`${item.imageInfo.name} (${item.result?.total_objects ?? 0} objects)`}
                  className={`relative h-9 w-12 shrink-0 overflow-hidden rounded border transition ${
                    isActive
                      ? 'border-emerald-400 ring-1 ring-emerald-400'
                      : 'border-zinc-700 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={item.imageInfo.url}
                    alt={item.imageInfo.name}
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function ModeTab({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-2.5 py-1 font-medium transition ${
        active
          ? 'bg-zinc-800 text-white'
          : 'text-zinc-400 hover:text-zinc-200'
      }`}
    >
      {children}
    </button>
  );
}

function ToolButton({ active, disabled, onClick, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex h-8 w-8 items-center justify-center rounded-md transition disabled:cursor-not-allowed disabled:opacity-30 ${
        active
          ? 'bg-zinc-800 text-emerald-400 ring-1 ring-zinc-700'
          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
      }`}
    >
      {children}
    </button>
  );
}
