
import React, { useState } from 'react';

interface ImageComparatorProps {
  original: string;
  modified: string;
}

export const ImageComparator: React.FC<ImageComparatorProps> = ({ original, modified }) => {
  const [sliderPosition, setSliderPosition] = useState(50);

  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg select-none">
      <img
        src={modified}
        alt="Modified"
        className="absolute top-0 left-0 w-full h-full object-contain"
      />
      <img
        src={original}
        alt="Original"
        className="absolute top-0 left-0 w-full h-full object-contain"
        style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
      />
      <div className="absolute top-0 left-0 w-full h-full" style={{ touchAction: 'none' }}>
        <div 
          className="absolute top-0 bottom-0 w-1 bg-indigo-500 cursor-ew-resize" 
          style={{ left: `calc(${sliderPosition}% - 2px)` }}
        >
            <div className="absolute top-1/2 -translate-y-1/2 -left-3.5 bg-white border-2 border-indigo-500 rounded-full h-8 w-8 flex items-center justify-center text-indigo-500">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>
            </div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={sliderPosition}
          onChange={(e) => setSliderPosition(Number(e.target.value))}
          className="absolute top-0 left-0 w-full h-full opacity-0 cursor-ew-resize"
          aria-label="Image comparison slider"
        />
      </div>
    </div>
  );
};
