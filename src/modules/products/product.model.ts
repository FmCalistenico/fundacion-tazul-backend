export interface Product {
  id?: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category_id?: number | null;
  sku?: string;
  image_url?: string | null;
  product_type?: 'physical' | 'service' | 'customizable';
  allows_customization?: boolean;
  featured?: boolean;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductCreateDTO {
  name: string;
  description?: string;
  price: number;
  stock?: number;
  category_id?: number | null;
  sku?: string;
  image_url?: string | null;
  product_type?: 'physical' | 'service' | 'customizable';
  allows_customization?: boolean;
  featured?: boolean;
  is_active?: boolean;
}

export interface ProductUpdateDTO {
  name?: string;
  description?: string;
  price?: number;
  stock?: number;
  category_id?: number | null;
  sku?: string;
  image_url?: string | null;
  product_type?: 'physical' | 'service' | 'customizable';
  allows_customization?: boolean;
  featured?: boolean;
  is_active?: boolean;
}

export interface ProductListQuery {
  page?: number;
  limit?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}
