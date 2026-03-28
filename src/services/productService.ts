import type { Product, CreateProductRequest, ApiResponse, PaginatedResponse } from '../types';

// Simulated database
let products: Product[] = [
  {
    id: 'prod-1',
    name: 'Wireless Headphones',
    description: 'Premium noise-canceling wireless headphones with 30-hour battery life',
    price: 299.99,
    stock: 150,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-2',
    name: 'Mechanical Keyboard',
    description: 'RGB mechanical gaming keyboard with Cherry MX switches',
    price: 149.99,
    stock: 75,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=400',
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-05T00:00:00Z',
  },
  {
    id: 'prod-3',
    name: 'Running Shoes',
    description: 'Lightweight running shoes with responsive cushioning',
    price: 129.99,
    stock: 200,
    category: 'Sports',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-10T00:00:00Z',
  },
  {
    id: 'prod-4',
    name: 'Smart Watch',
    description: 'Fitness tracking smartwatch with heart rate monitor',
    price: 249.99,
    stock: 100,
    category: 'Electronics',
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'prod-5',
    name: 'Laptop Backpack',
    description: 'Water-resistant laptop backpack with USB charging port',
    price: 79.99,
    stock: 300,
    category: 'Accessories',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    createdAt: '2024-01-20T00:00:00Z',
    updatedAt: '2024-01-20T00:00:00Z',
  },
  {
    id: 'prod-6',
    name: 'Coffee Maker',
    description: 'Programmable coffee maker with thermal carafe',
    price: 89.99,
    stock: 50,
    category: 'Home',
    imageUrl: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400',
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
  },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const productService = {
  name: 'product-service',
  port: 3002,

  async createProduct(request: CreateProductRequest): Promise<ApiResponse<Product>> {
    await delay(100);
    
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      ...request,
      imageUrl: request.imageUrl || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=400',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    products.push(newProduct);
    return { success: true, data: newProduct };
  },

  async getProduct(id: string): Promise<ApiResponse<Product>> {
    await delay(80);
    
    const product = products.find(p => p.id === id);
    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    return { success: true, data: product };
  },

  async listProducts(
    page = 1,
    limit = 10,
    category?: string,
    search?: string
  ): Promise<ApiResponse<PaginatedResponse<Product>>> {
    await delay(100);
    
    let filtered = [...products];

    if (category) {
      filtered = filtered.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        p => p.name.toLowerCase().includes(searchLower) || 
             p.description.toLowerCase().includes(searchLower)
      );
    }

    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);
    
    return {
      success: true,
      data: {
        items,
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<ApiResponse<Product>> {
    await delay(100);
    
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return { success: false, error: 'Product not found' };
    }

    products[index] = {
      ...products[index],
      ...updates,
      id: products[index].id,
      updatedAt: new Date().toISOString(),
    };

    return { success: true, data: products[index] };
  },

  async deleteProduct(id: string): Promise<ApiResponse<void>> {
    await delay(100);
    
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return { success: false, error: 'Product not found' };
    }

    products.splice(index, 1);
    return { success: true, message: 'Product deleted successfully' };
  },

  async updateStock(id: string, quantity: number): Promise<ApiResponse<Product>> {
    await delay(80);
    
    const index = products.findIndex(p => p.id === id);
    if (index === -1) {
      return { success: false, error: 'Product not found' };
    }

    if (products[index].stock + quantity < 0) {
      return { success: false, error: 'Insufficient stock' };
    }

    products[index].stock += quantity;
    products[index].updatedAt = new Date().toISOString();

    return { success: true, data: products[index] };
  },

  async getCategories(): Promise<ApiResponse<string[]>> {
    await delay(50);
    const categories = [...new Set(products.map(p => p.category))];
    return { success: true, data: categories };
  },

  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
    const start = Date.now();
    await delay(10);
    return { status: 'healthy', latency: Date.now() - start };
  },
};
