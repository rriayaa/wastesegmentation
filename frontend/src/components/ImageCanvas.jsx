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
} from 'lucide-react';
import { getClassStyle } from '../utils/classColors';

export default function ImageCanvas({
  imageInfo,
  result,
  detections,
  error,
  selectedId,
  onSelectDetection,
  onFileSelected,
}) {
  const inputRef = useRef(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  // Canvas view controls
  const [tool, setTool] = useState('select'); // 'select' | 'pan'
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef({ x: 0, y: 0 });

  // Overlay visibility controls
  const [showOverlay, setShowOverlay] = useState(true);
  const [showMasks, setShowMasks] = useState(true);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [maskOpacity, setMaskOpacity] = useState(0.35);

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    onFileSelected(file);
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
      <div className="studio-grid-bg relative flex h-full w-full items-center justify-center p-6">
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
          className={`flex w-full max-w-lg cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-8 py-14 text-center transition ${
            isDraggingFile
              ? 'border-teal-400 bg-teal-950/30'
              : 'border-slate-700 bg-slate-900/60 hover:border-slate-500 hover:bg-slate-900/80'
          }`}
        >
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/90 text-slate-200">
            <UploadCloud className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <p className="text-sm font-medium text-slate-100">
            Drop UAV aerial image to inspect
          </p>
          <p className="mt-1.5 text-xs text-slate-400">
            Click to browse local files (JPG, PNG, WEBP)
          </p>
          <div className="mt-6 flex items-center gap-4 border-t border-slate-800 pt-4 text-[11px] text-slate-500">
            <span>Instance Segmentation</span>
            <span className="text-slate-700">•</span>
            <span className="font-mono-tabular">best.pt</span>
            <span className="text-slate-700">•</span>
            <span>Interactive Overlay</span>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>
    );
  }

  const width = result?.image_width || imageInfo.width || 1920;
  const height = result?.image_height || imageInfo.height || 1080;

  return (
    <div className="relative flex h-full w-full overflow-hidden">
      {/* Left Slim Tool Rail */}
      <div className="z-10 flex w-11 shrink-0 flex-col items-center justify-between border-r border-slate-800 bg-[#0f131a] py-3">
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

          <div className="my-1.5 h-px w-5 bg-slate-800" />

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
              <div className="my-1.5 h-px w-5 bg-slate-800" />
              <ToolButton
                active={showOverlay}
                onClick={() => setShowOverlay((v) => !v)}
                title={showOverlay ? 'Hide All Overlays' : 'Show Overlays'}
              >
                {showOverlay ? (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                )}
              </ToolButton>
              <ToolButton
                active={showOverlay && showMasks}
                disabled={!showOverlay}
                onClick={() => setShowMasks((v) => !v)}
                title="Toggle Segmentation Masks"
              >
                <Layers className="h-4 w-4" strokeWidth={1.75} />
              </ToolButton>
              <ToolButton
                active={showOverlay && showBoxes}
                disabled={!showOverlay}
                onClick={() => setShowBoxes((v) => !v)}
                title="Toggle Bounding Boxes"
              >
                <SquareDashed className="h-4 w-4" strokeWidth={1.75} />
              </ToolButton>
              <ToolButton
                active={showOverlay && showLabels}
                disabled={!showOverlay}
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
        {error && (
          <div className="absolute top-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-md border border-red-500/40 bg-red-950/90 px-3 py-1.5 text-xs text-red-200 shadow-lg backdrop-blur-sm">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" strokeWidth={1.75} />
            <span>{error}</span>
          </div>
        )}

        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transition: isPanning ? 'none' : 'transform 120ms ease-out',
          }}
          className="relative inline-block max-h-[82vh] max-w-[90%]"
        >
          <img
            src={
              showOverlay && result?.annotated_image_base64
                ? `data:image/jpeg;base64,${result.annotated_image_base64}`
                : imageInfo.url
            }
            alt={imageInfo.name}
            draggable={false}
            className="block max-h-[82vh] w-auto max-w-full rounded-sm object-contain shadow-2xl ring-1 ring-white/10"
          />

          {showOverlay && !result?.annotated_image_base64 && detections.length > 0 && (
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
                          fill={isSelected ? '#0f172a' : style.stroke}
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

        {/* Bottom Floating HUD */}
        <div className="pointer-events-auto absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md">
          <span className="font-mono-tabular font-medium text-slate-100">
            {Math.round(zoom * 100)}%
          </span>
          {result && showOverlay && showMasks && !result.annotated_image_base64 && (
            <>
              <span className="h-3 w-px bg-slate-700" />
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Mask Opacity</span>
                <input
                  type="range"
                  min="0.1"
                  max="0.75"
                  step="0.05"
                  value={maskOpacity}
                  onChange={(e) => setMaskOpacity(parseFloat(e.target.value))}
                  className="h-1 w-16 cursor-pointer appearance-none rounded bg-slate-700 accent-teal-400"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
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
          ? 'bg-slate-800 text-teal-400 ring-1 ring-slate-700'
          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
      }`}
    >
      {children}
    </button>
  );
}
