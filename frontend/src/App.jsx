import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import ImageCanvas from './components/ImageCanvas';
import InspectionPanel from './components/InspectionPanel';
import {
  checkApiHealth,
  DEFAULT_WASTE_CLASSES,
  fetchWasteClasses,
  predictWasteSegmentation,
  simulatePrediction,
} from './services/segmentationApi';

export default function App() {
  const [apiStatus, setApiStatus] = useState({
    connected: false,
    modelLoaded: false,
  });
  const [wasteClasses, setWasteClasses] = useState(DEFAULT_WASTE_CLASSES);
  const [imageInfo, setImageInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [activeHistoryId, setActiveHistoryId] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.25);
  const [activeClassFilter, setActiveClassFilter] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const refreshHealth = useCallback(async () => {
    const status = await checkApiHealth();
    setApiStatus(status);
    if (status.connected) {
      const classes = await fetchWasteClasses();
      if (classes.length > 0) setWasteClasses(classes);
    }
    return status;
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const handleFileSelected = (file) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const nextImageInfo = {
        file,
        url,
        name: file.name,
        width: img.naturalWidth,
        height: img.naturalHeight,
      };
      setImageInfo(nextImageInfo);
      setResult(null);
      setActiveHistoryId(null);
      setSelectedId(null);
      setActiveClassFilter(null);
      setError(null);
    };
    img.src = url;
  };

  const handleReset = () => {
    setImageInfo(null);
    setResult(null);
    setActiveHistoryId(null);
    setSelectedId(null);
    setActiveClassFilter(null);
    setError(null);
  };

  const handleSelectHistory = (id) => {
    const entry = history.find((item) => item.id === id);
    if (!entry) return;
    setImageInfo(entry.imageInfo);
    setResult(entry.result);
    setActiveHistoryId(entry.id);
    setSelectedId(null);
    setActiveClassFilter(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!imageInfo) return;
    setIsAnalyzing(true);
    setError(null);
    setSelectedId(null);
    setActiveClassFilter(null);

    try {
      const status = await refreshHealth();
      const prediction = status.connected
        ? await predictWasteSegmentation(imageInfo.file, 0.25)
        : await simulatePrediction(imageInfo.width, imageInfo.height);

      setResult(prediction);

      const entryId = `${Date.now()}-${imageInfo.name}`;
      setHistory((prev) => {
        const filtered = prev.filter((item) => item.imageInfo.url !== imageInfo.url);
        return [{ id: entryId, imageInfo, result: prediction }, ...filtered].slice(0, 8);
      });
      setActiveHistoryId(entryId);
    } catch (err) {
      setError(err.message || 'Failed to process image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredDetections = useMemo(() => {
    if (!result?.detections) return [];
    return result.detections.filter((det) => {
      const passesConf = (det.confidence ?? 0) >= confidenceThreshold;
      const passesClass =
        !activeClassFilter ||
        (det.class_name || '').toLowerCase() === activeClassFilter;
      return passesConf && passesClass;
    });
  }, [result, confidenceThreshold, activeClassFilter]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 text-slate-900">
      <Header
        apiStatus={apiStatus}
        onCheckHealth={refreshHealth}
        imageInfo={imageInfo}
        hasResult={Boolean(result)}
        isAnalyzing={isAnalyzing}
        onAnalyze={handleAnalyze}
        onReset={handleReset}
      />

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="min-h-0 flex-1">
          <ImageCanvas
            imageInfo={imageInfo}
            result={result}
            detections={filteredDetections}
            wasteClasses={wasteClasses}
            history={history}
            activeHistoryId={activeHistoryId}
            onSelectHistory={handleSelectHistory}
            error={error}
            selectedId={selectedId}
            onSelectDetection={setSelectedId}
            onFileSelected={handleFileSelected}
          />
        </div>

        <InspectionPanel
          imageInfo={imageInfo}
          result={result}
          allDetections={result?.detections || []}
          detections={filteredDetections}
          wasteClasses={wasteClasses}
          confidenceThreshold={confidenceThreshold}
          onConfidenceChange={setConfidenceThreshold}
          activeClassFilter={activeClassFilter}
          onClassFilterChange={setActiveClassFilter}
          selectedId={selectedId}
          onSelectDetection={setSelectedId}
        />
      </main>
    </div>
  );
}
