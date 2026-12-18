import type { ProductImage, ProductSpecs, ProductVariant as SharedProductVariant } from "@Fiandriananaprime/nova_api_type/products";

export type { ProductImage, ProductSpecs };
export type RatingCount = {
  all: number;
  "1": number;
  "2": number;
  "3": number;
  "4": number;
  "5": number;
};

export type productStatus = 'draft' | 'active' | 'inactive' | 'pending' | 'approved' | 'rejected';
export type productStatusDto = 'pending' | 'approved' | 'rejected';
export type ProductVariant = Required<Pick<SharedProductVariant, "name" | "values">>;

export interface Product {
  id: string;
  name: string;
  nameF?: string;
  brand: string;
  description: string;
  price: number;
  originalPrice: number;
  discount?: number;
  rating: number;
  reviewsCount: number;
  sellerId: string;
  sellerName: string;
  categoryId: string;
  categoryName:string;
  image: string;
  images: ProductImage[];
  stock: number;
  sku: string;
  tags: string[];
  specs: ProductSpecs;
  variants: ProductVariant[];
  weightGrams?: number;
  dimensions?: string;
  status: productStatus;
  createdAt: string;
}

export interface PaginationMeta {
  page?: number;
  limit?: number;
  total: number;
  totalPages: number;
}

export interface GetProductsResponse {
  data: Product[];
  meta: PaginationMeta;
}

export interface GetProductsQueryParams {
  search?: string;
  page?: number;
  limit?: number;
  category?: string;
  sellerId?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  onSale?: boolean;
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest';
}