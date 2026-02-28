export interface Media {
  id: number;
  name?: string;
  url: string;
  type: 'image' | 'videos';
  order_index: number;
  createdAt: string; // ISO date string
  ref: string | null;
}

export interface MediaResponse {
  success: boolean;
  medias: Media[];
  message?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  url: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
}

