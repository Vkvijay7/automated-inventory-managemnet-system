import { useEffect, useRef } from 'react';
import QrScanner from 'qr-scanner';

const QrScannerComponent = ({ onScan }) => {
  const videoRef = useRef(null);
  const qrScannerRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      qrScannerRef.current = new QrScanner(
        videoRef.current,
        result => {
          onScan(result);
        },
        {
          preferredCamera: 'environment',
          highlightScanRegion: true,
          highlightCodeOutline: true,
        }
      );

      qrScannerRef.current.start();

      return () => {
        qrScannerRef.current.stop();
        qrScannerRef.current.destroy();
      };
    }
  }, [onScan]);

  return (
    <div className="w-full h-64 bg-black rounded-lg overflow-hidden">
      <video ref={videoRef} className="w-full h-full object-cover" />
    </div>
  );
};

export default QrScannerComponent;