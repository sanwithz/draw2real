export interface DrawPoint {
  x: number;
  y: number;
}

export enum ToolType {
  PEN = 'PEN',
  ERASER = 'ERASER'
}

export interface DrawingSettings {
  color: string;
  brushSize: number;
  tool: ToolType;
}

export interface GenerationState {
  isGenerating: boolean;
  resultImage: string | null;
  error: string | null;
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}
