import React, { useState, useRef, useEffect } from "react";
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  RotateCcw,
  Hand
} from "lucide-react";
import { SparePart } from "../types";

interface ImageGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  part: SparePart | null;
  initialIndex?: number;
}

export default function ImageGalleryModal({ isOpen, onClose, part, initialIndex = 0 }: ImageGalleryModalProps) {
  // Build images array safely
  const images: string[] = [];
  if (part) {
    if (part.imageUrls && part.imageUrls.length > 0) {
      part.imageUrls.forEach(url => {
        if (url && !images.includes(url)) {
          images.push(url);
        }
      });
    } else if (part.imageUrl) {
      images.push(part.imageUrl);
    }
  }

  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  // Sync index when opening
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(initialIndex < images.length ? initialIndex : 0);
      resetZoom();
    }
  }, [isOpen, initialIndex, images.length]);

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(images.length - 1); // loop
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0); // loop
    }
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = () => {
    setScale(prev => {
      const next = prev - 0.5;
      if (next <= 1) {
        setPosition({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  };

  const toggleDoubleTapZoom = () => {
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2.5);
    }
  };

  if (!isOpen || !part) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4 overflow-hidden animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-3xl sm:max-w-4xl h-[88vh] sm:h-[82vh] bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Controls */}
        <div className="px-4 py-3 bg-gradient-to-b from-black/90 to-transparent flex flex-row items-center justify-between text-white z-10 shrink-0">
          <div className="flex flex-col min-w-0 pr-2">
            <span className="text-[9px] font-black tracking-widest text-indigo-400 uppercase leading-none block">
              AUTO PARTS GALLERY
            </span>
            <h3 className="text-xs font-extrabold truncate max-w-[180px] sm:max-w-xs mt-1 text-slate-100">
              {part?.title}
            </h3>
          </div>

          <div className="flex flex-row items-center gap-2 shrink-0">
            <span className="bg-white/10 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full text-slate-300">
              {currentIndex + 1} / {images.length}
            </span>

            {scale > 1 && (
              <button 
                onClick={resetZoom}
                className="p-1.5 bg-indigo-600/90 rounded-xl text-white hover:bg-indigo-600 transition-colors cursor-pointer"
                title="Reset Zoom"
              >
                <RotateCcw size={14} />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 bg-white/15 hover:bg-white/25 border border-white/10 rounded-xl text-white shadow-md transition-colors cursor-pointer"
              id="gallery-close-btn"
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Central Display & Gestures Area */}
        <div 
          className="flex-1 w-full flex items-center justify-center relative overflow-hidden"
          id="gallery-gesture-stage"
        >
          {/* Side navigation arrows */}
          {scale === 1 && images.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-3 p-2.5 bg-black/60 hover:bg-black/80 rounded-full text-white border border-white/10 z-20 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                id="gallery-arrow-left"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-3 p-2.5 bg-black/60 hover:bg-black/80 rounded-full text-white border border-white/10 z-20 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                id="gallery-arrow-right"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* Main Displayed Image */}
          <div className="w-full h-full p-2 flex items-center justify-center">
            <img
              src={images[currentIndex]}
              alt={part.title}
              className="max-w-full max-h-[58vh] sm:max-h-[62vh] object-contain rounded-xl shadow-xl transition-transform duration-200"
              style={{
                transform: `scale(${scale})`,
              }}
            />
          </div>

          {scale === 1 && (
            <div className="absolute bottom-2 bg-black/70 backdrop-blur-xs text-[9px] font-extrabold tracking-wider text-slate-300 px-3 py-1 rounded-full uppercase flex flex-row items-center gap-1 border border-white/10 shadow-md pointer-events-none">
              <Hand size={11} className="text-indigo-400" />
              <span>Tap to Zoom</span>
            </div>
          )}
        </div>

        {/* Bottom Panel: Thumbnails Strip + Zoom Controller Toolbar */}
        <div className="bg-gradient-to-t from-black/95 via-black/85 to-transparent px-4 pb-4 pt-3 z-10 flex flex-col gap-2.5 shrink-0">
          
          {/* Magnification Toolbar */}
          <div className="flex flex-row items-center justify-center gap-3">
            <button
              onClick={handleZoomOut}
              disabled={scale <= 1}
              className="p-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-xl text-white transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut size={14} />
            </button>
            
            <span className="text-[10px] font-mono font-bold text-slate-400 w-12 text-center">
              {scale.toFixed(1)}x
            </span>

            <button
              onClick={handleZoomIn}
              disabled={scale >= 4}
              className="p-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30 rounded-xl text-white transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn size={14} />
            </button>

            <div className="h-4 w-px bg-white/10 mx-1" />

            <button
              onClick={toggleDoubleTapZoom}
              className="p-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-indigo-400 transition-colors cursor-pointer"
              title={scale > 1 ? "Actual Size" : "Zoom Fit"}
            >
              {scale > 1 ? <RotateCcw size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>

          {/* Thumbnails Strip */}
          <div className="flex flex-row items-center justify-center gap-2 overflow-x-auto py-1">
            {images.map((item, index) => (
              <button
                key={index}
                onClick={() => {
                  setCurrentIndex(index);
                  resetZoom();
                }}
                className={`relative w-10 h-10 rounded-lg overflow-hidden shrink-0 transition-all border cursor-pointer ${
                  index === currentIndex 
                    ? "border-indigo-500 scale-105 shadow-md shadow-indigo-500/20" 
                    : "border-white/10 opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={item}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Slide Indicator Dots */}
          <div className="flex flex-row justify-center gap-1.5">
            {images.map((_, idx) => (
              <div
                key={idx}
                className={`h-1 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "w-3 bg-indigo-500" : "w-1 bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
