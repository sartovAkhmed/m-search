// ============================================================
// TypeScript interfaces for M-Search Marketplace
// ============================================================

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  mainPhoto: string;
  auxiliaryPhotos?: string[] | null;
  categories: Category[];
  ownerId?: number | null;
  price?: number | null;
}

export interface UserProfile {
  id: number;
  email: string;
  phoneNumber?: string | null;
  isVerified: boolean;
  roles: string[];
}

export interface AuthTokenResponse {
  token: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VerifyRequest {
  email: string;
  code: string;
}

export interface ProductRequest {
  title: string;
  description: string;
  mainPhoto: string;
  auxiliaryPhotos?: string[] | null;
  categoryIds?: number[];
  price?: number | null;
}

export interface CategoryRequest {
  name: string;
}

export interface CreateOrderRequest {
  address: string;
  productIds: number[];
}

export interface ImageSearchResponse {
  query: string;
  results: Product[];
}

export interface ApiError {
  message: string;
  status?: number;
}
