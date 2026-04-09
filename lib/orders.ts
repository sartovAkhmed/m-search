import api from './api';
import type { CreateOrderRequest, Product } from '@/types';

/** Create a new order (requires authentication) */
export async function createOrder(data: CreateOrderRequest): Promise<void> {
  await api.post('/api/orders', data);
}

/** Get user order history (requires authentication) */
export async function getOrderHistory(): Promise<unknown[]> {
  const response = await api.get<unknown[]>('/api/orders/history');
  return response.data;
}
