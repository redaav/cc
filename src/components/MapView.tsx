import { useEffect, useRef, useState } from 'react';

interface MapViewProps {
  pickup?: { lat: number; lng: number; address: string } | null;
  destination?: { lat: number; lng: number; address: string } | null;
  driverLocation?: { lat: number; lng: number } | null;
  style?: React.CSSProperties;
}

export default function MapView({ pickup, destination, driverLocation, style }: MapViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size.width * dpr;
    canvas.height = size.height * dpr;
    ctx.scale(dpr, dpr);

    // Background - dark map style
    ctx.fillStyle = '#1a2332';
    ctx.fillRect(0, 0, size.width, size.height);

    // Draw grid lines to simulate streets
    const gridSize = 40;
    ctx.strokeStyle = '#253040';
    ctx.lineWidth = 1;
    for (let x = 0; x < size.width; x += gridSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size.height); ctx.stroke();
    }
    for (let y = 0; y < size.height; y += gridSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size.width, y); ctx.stroke();
    }

    // Draw some "blocks" / buildings
    ctx.fillStyle = '#1e2d3d';
    const seed = 42;
    for (let i = 0; i < 30; i++) {
      const px = ((seed * (i + 1) * 7) % (size.width - 30)) + 5;
      const py = ((seed * (i + 1) * 13) % (size.height - 25)) + 5;
      const pw = ((seed * (i + 1) * 3) % 20) + 10;
      const ph = ((seed * (i + 1) * 5) % 15) + 8;
      ctx.fillRect(px, py, pw, ph);
    }

    // Draw route if we have pickup and destination
    if (pickup && destination) {
      const points = [
        { lat: pickup.lat, lng: pickup.lng },
        { lat: destination.lat, lng: destination.lng },
      ];
      const allLats = points.map(p => p.lat);
      const allLngs = points.map(p => p.lng);
      const minLat = Math.min(...allLats);
      const maxLat = Math.max(...allLats);
      const minLng = Math.min(...allLngs);
      const maxLng = Math.max(...allLngs);
      const latRange = maxLat - minLat || 0.01;
      const lngRange = maxLng - minLng || 0.01;
      const padding = 60;

      const toScreen = (lat: number, lng: number) => ({
        x: padding + ((lng - minLng) / lngRange) * (size.width - 2 * padding),
        y: size.height - padding - ((lat - minLat) / latRange) * (size.height - 2 * padding),
      });

      const pickupScreen = toScreen(pickup.lat, pickup.lng);
      const destScreen = toScreen(destination.lat, destination.lng);

      // Route line with glow
      ctx.strokeStyle = 'var(--primary-500)';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#2b91ff';
      ctx.shadowBlur = 12;

      // Create a curved path
      const midX = (pickupScreen.x + destScreen.x) / 2;
      const midY = (pickupScreen.y + destScreen.y) / 2;
      const offsetX = (destScreen.y - pickupScreen.y) * 0.2;
      const offsetY = -(destScreen.x - pickupScreen.x) * 0.2;

      ctx.beginPath();
      ctx.moveTo(pickupScreen.x, pickupScreen.y);
      ctx.quadraticCurveTo(midX + offsetX, midY + offsetY, destScreen.x, destScreen.y);
      ctx.strokeStyle = '#2b91ff';
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Pickup marker
      ctx.beginPath();
      ctx.arc(pickupScreen.x, pickupScreen.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#4caf50';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Destination marker
      ctx.beginPath();
      ctx.arc(destScreen.x, destScreen.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#ef5350';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Labels
      ctx.font = '11px Inter, sans-serif';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.fillText('Pickup', pickupScreen.x, pickupScreen.y - 14);
      ctx.fillText('Drop-off', destScreen.x, destScreen.y - 14);

      // Driver marker if present
      if (driverLocation) {
        const driverScreen = toScreen(driverLocation.lat, driverLocation.lng);
        ctx.beginPath();
        ctx.arc(driverScreen.x, driverScreen.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#ffc107';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Car icon approximation
        ctx.font = 'bold 10px sans-serif';
        ctx.fillStyle = '#1a2332';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🚗', driverScreen.x, driverScreen.y);
      }
    } else {
      // No route: show centered city text
      ctx.font = '16px Inter, sans-serif';
      ctx.fillStyle = 'var(--neutral-500)';
      ctx.textAlign = 'center';
      ctx.fillText('Select pickup & destination', size.width / 2, size.height / 2);
    }
  }, [size, pickup, destination, driverLocation]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg)', ...style }}>
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
