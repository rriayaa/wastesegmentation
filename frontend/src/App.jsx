import { useCallback, useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import ImageCanvas from './components/ImageCanvas';
import InspectionPanel from './components/InspectionPanel';
import {
  checkApiHealth,
  predictWasteSegmentation,
  simulatePrediction,
} from './services/segmentationApi';

export default function App() {
  const [apiStatus, setApiStatus] = useState({
    connected: false,
    modelLoaded: false,
  });
  const [imageInfo, setImageInfo] = useState(null);
  const [result, setResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [activeClassFilter, setActiveClassFilter] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  const refreshHealth = useCallback(async () => {
    const status = await checkApiHealth();
    setApiStatus(status);
    return status;
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const handleFileSelected = (file) => {
    if (imageInfo?.url) {
      URL.revokeObjectURL(imageInfo.url);
    }

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImageInfo({
        file,
        url,
        name: file.name,
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
      setResult(null);
      setSelectedId(null);
      setActiveClassFilter(null);
      setError(null);
    };
    img.src = url;
  };

  const handleReset = () => {
    if (imageInfo?.url) {
      URL.revokeObjectURL(imageInfo.url);
    }
    setImageInfo(null);
    setResult(null);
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
      if (status.connected) {
        const prediction = await predictWasteSegmentation(imageInfo.file);
        setResult(prediction);
      } else {
        const simulated = await simulatePrediction(
          imageInfo.width,
          imageInfo.height
        );
        setResult(simulated);
      }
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
