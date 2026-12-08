import {
  ScanLine,
  RefreshCw,
  Upload,
  Play,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

export default function Header({
  apiStatus,
  onCheckHealth,
  imageInfo,
  hasResult,
  isAnalyzing,
  onAnalyze,
  onReset,
}) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4">
      {/* Left: Brand & Active File */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-950 text-white">
            <ScanLine className="h-3.5 w-3.5" strokeWidth={1.9} />
          </div>
          <span className="text-[13px] font-semibold tracking-tight text-zinc-950">
            AeroWaste
          </span>
          <span className="font-mono-tabular hidden text-[11px] text-zinc-400 sm:inline">
            / UAV Segmentation
          </span>
        </div>

        {imageInfo && (
          <>
            <div className="h-4 w-px bg-zinc-200" />
            <div className="flex items-center gap-2 text-xs">
              <ImageIcon className="h-3.5 w-3.5 text-zinc-400" strokeWidth={1.75} />
              <span className="max-w-[160px] truncate font-medium text-zinc-800 sm:max-w-[240px]">
                {imageInfo.name}
              </span>
              <span className="font-mono-tabular hidden rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-500 md:inline">
                {imageInfo.width}×{imageInfo.height}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Right: Connection Status & Primary Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onCheckHealth}
          title="Refresh backend connection"
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              apiStatus.connected ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span className="hidden sm:inline">
            {apiStatus.connected
              ? apiStatus.modelLoaded
                ? 'best.pt Ready'
                : 'API Online'
              : 'Demo Mode'}
          </span>
          <RefreshCw className="h-3 w-3 text-zinc-400" strokeWidth={1.75} />
        </button>

        {imageInfo && (
          <>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <Upload className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.75} />
              <span className="hidden sm:inline">Replace</span>
            </button>

            <button
              type="button"
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-950 px-3 py-1 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2} />
                  <span>Running...</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" strokeWidth={2} />
                  <span>{hasResult ? 'Re-run' : 'Run Segmentation'}</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </header>
  );
}
