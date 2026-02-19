
export enum HeadshotStyle {
  CORPORATE = 'corporate',
  TECH_OFFICE = 'tech_office',
  OUTDOOR = 'outdoor',
  MINIMAL = 'minimal',
  CREATIVE = 'creative'
}

export interface StyleOption {
  id: HeadshotStyle;
  name: string;
  description: string;
  icon: string;
  prompt: string;
}

export interface GenerationState {
  originalImage: string | null;
  editedImage: string | null;
  isLoading: boolean;
  error: string | null;
  progressMessage: string;
}
