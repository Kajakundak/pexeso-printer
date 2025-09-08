export type AppStep = 'config' | 'upload' | 'edit' | 'preview';

export interface ConfigOptions {
  aspectRatio: string;
  cols: number;
  rows: number;
}

export interface ImageTransform {
  scale: number;
  position: { x: number; y: number };
}

export interface UploadedImage {
  id: string;
  src: string;
  name: string;
  comment: string;
  transform: ImageTransform;
}
