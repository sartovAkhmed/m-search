import api from './api';
import type { Category, CategoryRequest } from '@/types';

/** Get all categories */
export async function getCategories(): Promise<Category[]> {
  const response = await api.get<Category[]>('/api/categories');
  return response.data;
}

/** Get single category */
export async function getCategory(id: number): Promise<Category> {
  const response = await api.get<Category>(`/api/categories/${id}`);
  return response.data;
}

/** Create a new category */
export async function createCategory(data: CategoryRequest): Promise<Category> {
  const response = await api.post<Category>('/api/categories', data);
  return response.data;
}

/** Update category */
export async function updateCategory(id: number, data: CategoryRequest): Promise<Category> {
  const response = await api.put<Category>(`/api/categories/${id}`, data);
  return response.data;
}

/** Delete category */
export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/api/categories/${id}`);
}
