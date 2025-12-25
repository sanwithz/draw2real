import React from 'react';
import { DrawingSettings, ToolType } from '../types';
import { 
  PencilIcon, 
  TrashIcon, 
  ArrowPathIcon,
  SunIcon // Used as an eraser icon proxy or clear
} from '@heroicons/react/24/outline';

interface ToolbarProps {
  settings: DrawingSettings;
  onSettingsChange: (newSettings: Partial<DrawingSettings>) => void;
  onClear: () => void;
  isGenerating: boolean;
  onGenerate: () => void;
  disabled: boolean;
}

const COLORS = [
  '#000000', // Black
  '#ef4444', // Red
  '#22c55e', // Green
  '#3b82f6', // Blue
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#f97316', // Orange
  '#ec4899', // Pink
  '#8B4513', // Brown
];

const Toolbar: React.FC<ToolbarProps> = ({ 
  settings, 
  onSettingsChange, 
  onClear, 
  isGenerating, 
  onGenerate,
  disabled 
}) => {
  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col gap-6">
      
      {/* Tools */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tools</label>
        <div className="flex gap-2">
          <button
            onClick={() => onSettingsChange({ tool: ToolType.PEN })}
            className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
              settings.tool === ToolType.PEN 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <PencilIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Pen</span>
          </button>
          <button
            onClick={() => onSettingsChange({ tool: ToolType.ERASER })}
            className={`flex-1 p-2 rounded-lg flex items-center justify-center gap-2 transition-all ${
              settings.tool === ToolType.ERASER 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <div className="w-5 h-5 border-2 border-current rounded-full" />
            <span className="text-sm font-medium">Eraser</span>
          </button>
        </div>
      </div>

      {/* Brush Size */}
      <div className="flex flex-col gap-2">
         <div className="flex justify-between items-center">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Brush Size</label>
            <span className="text-xs text-slate-400">{settings.brushSize}px</span>
         </div>
         <input
          type="range"
          min="1"
          max="30"
          value={settings.brushSize}
          onChange={(e) => onSettingsChange({ brushSize: parseInt(e.target.value) })}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
      </div>

      {/* Colors */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Color</label>
        <div className="grid grid-cols-5 gap-2">
          {COLORS.map((color) => (
            <button
              key={color}
              onClick={() => onSettingsChange({ color, tool: ToolType.PEN })}
              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                settings.color === color && settings.tool === ToolType.PEN
                  ? 'border-indigo-600 ring-2 ring-indigo-100 scale-110' 
                  : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
            />
          ))}
        </div>
      </div>

      <div className="h-px bg-slate-200 my-1"></div>

      {/* Actions */}
      <div className="flex gap-3">
         <button
            onClick={onClear}
            disabled={disabled || isGenerating}
            className="flex-1 py-2 px-4 rounded-lg border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <TrashIcon className="w-4 h-4" />
            Clear
          </button>
      </div>

      {/* Generate Button (Main CTA) - Moved to bottom for easy access */}
      <button
        onClick={onGenerate}
        disabled={disabled || isGenerating}
        className={`w-full py-3 px-4 rounded-xl text-white font-semibold shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2
          ${isGenerating 
            ? 'bg-indigo-400 cursor-wait' 
            : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 hover:shadow-xl active:scale-95'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {isGenerating ? (
          <>
            <ArrowPathIcon className="w-5 h-5 animate-spin" />
            Dreaming...
          </>
        ) : (
          <>
            <SunIcon className="w-5 h-5" />
            Make it Real
          </>
        )}
      </button>

    </div>
  );
};

export default Toolbar;
