
import React from 'react';
import type { DesignStyle } from '../types';

interface StyleCarouselProps {
  styles: DesignStyle[];
  onSelectStyle: (style: DesignStyle) => void;
  isLoading: boolean;
  currentStyle: DesignStyle | null;
}

export const StyleCarousel: React.FC<StyleCarouselProps> = ({ styles, onSelectStyle, isLoading, currentStyle }) => {
  return (
    <div className="flex space-x-3 overflow-x-auto pb-4 -mx-4 px-4">
      {styles.map((style) => (
        <button
          key={style.name}
          onClick={() => onSelectStyle(style)}
          disabled={isLoading}
          className={`flex-shrink-0 px-4 py-2 text-sm font-medium rounded-full transition-all duration-200
          ${currentStyle?.name === style.name && !isLoading ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}
          ${isLoading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          `}
        >
          {style.name}
        </button>
      ))}
    </div>
  );
};
