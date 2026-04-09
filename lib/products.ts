import api from './api';
import type { Product, ProductRequest } from '@/types';

/** Get all products */
export async function getProducts(): Promise<Product[]> {
  const response = await api.get<Product[]>('/api/products');
  return response.data;
}

/** Get single product by ID */
export async function getProduct(id: number): Promise<Product> {
  const response = await api.get<Product>(`/api/products/${id}`);
  return response.data;
}

/** Create product using JSON (mainPhoto as URL string) */
export async function createProduct(data: ProductRequest): Promise<Product> {
  const response = await api.post<Product>('/api/products', data);
  return response.data;
}

/** Create product with file upload (multipart/form-data) */
export async function createProductWithUpload(formData: FormData): Promise<Product> {
  const response = await api.post<Product>('/api/products/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

/** Update existing product */
export async function updateProduct(id: number, data: ProductRequest): Promise<Product> {
  const response = await api.put<Product>(`/api/products/${id}`, data);
  return response.data;
}

/** Delete product by ID */
export async function deleteProduct(id: number): Promise<void> {
  await api.delete(`/api/products/${id}`);
}
