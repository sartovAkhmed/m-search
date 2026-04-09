import api from './api';
import type { ImageSearchResponse } from '@/types';

/** Search products by uploading an image (Gemini AI) */
export async function searchByImage(imageFile: File): Promise<ImageSearchResponse> {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await api.post<ImageSearchResponse>('/api/search/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}
