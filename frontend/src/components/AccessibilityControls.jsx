import React from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { FiType, FiEye } from 'react-icons/fi';

export default function AccessibilityControls() {
  const { fontSize, isColorBlind, toggleFontSize, toggleColorBlind } = useAccessibility();

  return (
    <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-full border border-gray-200 shadow-sm">
      <button
        onClick={toggleFontSize}
        className="flex items-center justify-center p-2 rounded-full hover:bg-white hover:shadow-sm transition-all focus:ring-2 focus:ring-green-500"
        title="Cambiar tamaño de fuente"
        aria-label={`Tamaño actual: ${fontSize}. Presione para cambiar.`}
      >
        <FiType className={`w-5 h-5 ${fontSize !== 'normal' ? 'text-green-600 font-bold' : 'text-gray-600'}`} />
      </button>

      <div className="w-px h-6 bg-gray-300" />

      <button
        onClick={toggleColorBlind}
        className={`flex items-center justify-center p-2 rounded-full transition-all focus:ring-2 focus:ring-green-500 ${
          isColorBlind ? 'bg-orange-100 text-orange-700 shadow-inner' : 'hover:bg-white hover:shadow-sm text-gray-600'
        }`}
        title="Activar/Desactivar modo daltónico"
        aria-label={isColorBlind ? 'Desactivar modo daltónico' : 'Activar modo daltónico'}
      >
        <FiEye className="w-5 h-5" />
      </button>
    </div>
  );
}
