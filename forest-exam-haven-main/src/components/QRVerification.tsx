import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { QrCode, Smartphone, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function QRVerification() {
  const { qrLinked, setQrLinked, demoMode, addLog } = useApp();
  const [sessionCode] = useState(() => Math.random().toString(36).substring(2, 10).toUpperCase());
  const [heartbeat, setHeartbeat] = useState(true);

  useEffect(() => {
    if (!qrLinked) return;
    const interval = setInterval(() => setHeartbeat(h => !h), 1500);
    return () => clearInterval(interval);
  }, [qrLinked]);

  const handleScan = () => {
    setQrLinked(true);
    addLog('success', 'QR code scanned, device linked', 'QRVerification');
  };

  const handleInvalidScan = () => {
    addLog('error', 'Invalid QR scan attempt rejected', 'QRVerification');
  };

  const handleDisconnect = () => {
    setQrLinked(false);
  };

  return (
    <div className="card-forest p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
          <QrCode className="w-5 h-5 text-accent" />
        </div>
        <div>
          <h2 className="font-pixel text-sm text-accent">QR VERIFICATION</h2>
          <p className="text-xs text-muted-foreground">Link secondary device</p>
        </div>
      </div>

      {/* QR Display */}
      <div className="bg-background/50 rounded-lg p-6 mb-4 flex flex-col items-center border border-border">
        <div className="w-40 h-40 bg-foreground/10 rounded-lg flex items-center justify-center mb-3 relative">
          <div className="grid grid-cols-8 gap-0.5 p-2">
            {Array.from({ length: 64 }, (_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm ${Math.random() > 0.4 ? 'bg-foreground' : 'bg-transparent'}`}
              />
            ))}
          </div>
          {qrLinked && (
            <div className="absolute inset-0 bg-primary/20 rounded-lg flex items-center justify-center">
              <Wifi className="w-8 h-8 text-primary animate-pulse-glow" />
            </div>
          )}
        </div>
        <p className="font-mono text-xs text-muted-foreground">Session: {sessionCode}</p>
      </div>

      {/* Connection Status */}
      <div className={`flex items-center gap-2 mb-4 p-2 rounded text-sm ${qrLinked ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
        {qrLinked ? (
          <>
            <div className={`w-2 h-2 rounded-full bg-primary ${heartbeat ? 'opacity-100' : 'opacity-30'} transition-opacity`} />
            <span>Device Connected · Heartbeat Active</span>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4" />
            <span>No device linked</span>
          </>
        )}
      </div>

      <div className="space-y-2">
        {!qrLinked ? (
          <>
            <Button onClick={handleScan} className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Smartphone className="w-4 h-4" /> Scan from Phone
            </Button>
            <Button onClick={handleInvalidScan} variant="outline" className="w-full gap-2 border-destructive/50 text-destructive hover:bg-destructive/10">
              Simulate Invalid Scan
            </Button>
          </>
        ) : (
          <Button onClick={handleDisconnect} variant="outline" className="w-full gap-2">
            <RefreshCw className="w-4 h-4" /> Disconnect Device
          </Button>
        )}
      </div>
    </div>
  );
}
