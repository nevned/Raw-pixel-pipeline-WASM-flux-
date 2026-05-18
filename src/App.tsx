import React, { useRef, useState, useEffect } from 'react';
import wasmUrl from '../build/optimized.wasm?url';

interface WasmExports {
  applyGrayscale: (length: number) => void;
  memory: WebAssembly.Memory;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wasmInstance, setWasmInstance] = useState<WasmExports | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  
  useEffect(() => {
    WebAssembly.instantiateStreaming(fetch(wasmUrl))
      .then((result) => {
        setWasmInstance(result.instance.exports as unknown as WasmExports);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Greška:", err);
        setError("Nije uspelo učitavanje.");
        setLoading(false);
      });
  }, []);

  
  const processImage = () => {
    if (!wasmInstance || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    const len = pixels.length;

    const requiredPages = Math.ceil(len / (64 * 1024));
    const currentPages = wasmInstance.memory.buffer.byteLength / (64 * 1024);
    
    if (requiredPages > currentPages) {
      wasmInstance.memory.grow(requiredPages - currentPages);
    }

    const wasmBuffer = new Uint8Array(wasmInstance.memory.buffer, 0, len);
    wasmBuffer.set(pixels);

    wasmInstance.applyGrayscale(len);

    pixels.set(wasmBuffer);
    ctx.putImageData(imageData, 0, 0);
  };

  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canvasRef.current) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;

      const maxWidth = 600;
      const scale = maxWidth / img.width;
      
      canvas.width = maxWidth;
      canvas.height = img.height * scale;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
  };

  if (loading) return <div id="center"><p>Cekanje da proradi</p></div>;
  if (error) return <div id="center"><p style={{ color: 'red' }}>{error}</p></div>;

  return (
    <div id="center">
      <div className="hero">
        <h1>-Izmeni svoju sliku-</h1>
        <p>Klikni na dugme i probaj.</p>
      </div>

      <div style={{ display: 'flex', gap: '16px', margin: '24px 0' }}>
        <label className="counter" style={{ cursor: 'pointer' }}>
          Izaberi sliku
          <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
        </label>
        
        <button onClick={processImage} className="counter" style={{ cursor: 'pointer' }}>
          Pokreni Filter!
        </button>
      </div>

      <div style={{ boxShadow: 'var(--shadow)', borderRadius: '8px', overflow: 'hidden', background: 'var(--code-bg)' }}>
        <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%' }} />
      </div>

      <div id="spacer"></div>
    </div>
  );
}

export default App;