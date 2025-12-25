import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import { DrawingSettings, ToolType } from '../types';

interface DrawingCanvasProps {
  settings: DrawingSettings;
  className?: string;
}

export interface DrawingCanvasRef {
  getCanvasData: () => string;
  clearCanvas: () => void;
  isEmpty: () => boolean;
}

const DrawingCanvas = forwardRef<DrawingCanvasRef, DrawingCanvasProps>(({ settings, className }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getCanvasData: () => {
      const canvas = canvasRef.current;
      if (!canvas) return "";
      return canvas.toDataURL("image/png");
    },
    clearCanvas: () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        // Force reset context state to ensure clear works
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); 
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
        
        // Reset path
        ctx.beginPath();
        
        setHasDrawn(false);
      }
    },
    isEmpty: () => !hasDrawn
  }));

  // Initialize canvas size
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      const updateSize = () => {
        // Create a temporary canvas to hold the image data during resize
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        if(tempCtx) tempCtx.drawImage(canvas, 0, 0);

        // Resize
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;

        // Restore context defaults
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // Always fill white first to prevent transparent backgrounds on resize
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            if (hasDrawn) {
               // Restore image
               ctx.drawImage(tempCanvas, 0, 0, Math.min(tempCanvas.width, canvas.width), Math.min(tempCanvas.height, canvas.height));
            }
        }
      };

      updateSize();
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasDrawn]); // Add hasDrawn dependency to correctly restore

  const getCoordinates = (event: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in event) {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    } else {
      clientX = (event as React.MouseEvent).clientX;
      clientY = (event as React.MouseEvent).clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
    event.preventDefault(); // Prevent scrolling on touch
    setIsDrawing(true);
    const { x, y } = getCoordinates(event);
    lastPos.current = { x, y };
  };

  const draw = (event: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !lastPos.current || !canvasRef.current) return;
    event.preventDefault();

    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(event);

    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(x, y);
    
    ctx.strokeStyle = settings.tool === ToolType.ERASER ? '#FFFFFF' : settings.color;
    ctx.lineWidth = settings.brushSize;
    ctx.stroke();

    lastPos.current = { x, y };
    if (!hasDrawn) setHasDrawn(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    lastPos.current = null;
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) ctx.beginPath(); // Close path
  };

  return (
    <div ref={containerRef} className={`relative w-full h-full bg-white shadow-inner rounded-lg overflow-hidden cursor-crosshair touch-none ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
      />
      {!hasDrawn && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-gray-300 select-none">
          <span className="text-2xl font-light opacity-50">Draw here...</span>
        </div>
      )}
    </div>
  );
});

export default DrawingCanvas;