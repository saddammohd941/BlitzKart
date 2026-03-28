import type { Order, CreateOrderRequest, OrderItem, ApiResponse, PaginatedResponse } from '../types';
import { productService } from './productService';

// Simulated database
let orders: Order[] = [
  {
    id: 'order-1',
    userId: 'user-2',
    items: [
      { productId: 'prod-1', productName: 'Wireless Headphones', quantity: 1, price: 299.99 },
      { productId: 'prod-5', productName: 'Laptop Backpack', quantity: 2, price: 79.99 },
    ],
    total: 459.97,
    status: 'delivered',
    shippingAddress: '123 Main St, New York, NY 10001',
    createdAt: '2024-01-20T10:00:00Z',
    updatedAt: '2024-01-25T15:00:00Z',
  },
  {
    id: 'order-2',
    userId: 'user-3',
    items: [
      { productId: 'prod-3', productName: 'Running Shoes', quantity: 1, price: 129.99 },
    ],
    total: 129.99,
    status: 'shipped',
    shippingAddress: '456 Oak Ave, Los Angeles, CA 90001',
    createdAt: '2024-02-01T14:30:00Z',
    updatedAt: '2024-02-03T09:00:00Z',
  },
  {
    id: 'order-3',
    userId: 'user-2',
    items: [
      { productId: 'prod-4', productName: 'Smart Watch', quantity: 1, price: 249.99 },
      { productId: 'prod-2', productName: 'Mechanical Keyboard', quantity: 1, price: 149.99 },
    ],
    total: 399.98,
    status: 'confirmed',
    shippingAddress: '123 Main St, New York, NY 10001',
    createdAt: '2024-02-10T08:00:00Z',
    updatedAt: '2024-02-10T08:30:00Z',
  },
];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const orderService = {
  name: 'order-service',
  port: 3003,

  async createOrder(userId: string, request: CreateOrderRequest): Promise<ApiResponse<Order>> {
    await delay(150);
    
    const items: OrderItem[] = [];
    let total = 0;

    // Validate products and calculate total
    for (const item of request.items) {
      const productResult = await productService.getProduct(item.productId);
      if (!productResult.success || !productResult.data) {
        return { success: false, error: `Product ${item.productId} not found` };
      }

      const product = productResult.data;
      if (product.stock < item.quantity) {
        return { success: false, error: `Insufficient stock for ${product.name}` };
      }

      items.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        price: product.price,
      });

      total += product.price * item.quantity;
    }

    // Update stock for each product
    for (const item of request.items) {
      await productService.updateStock(item.productId, -item.quantity);
    }

    const newOrder: Order = {
      id: `order-${Date.now()}`,
      userId,
      items,
      total: Math.round(total * 100) / 100,
      status: 'pending',
      shippingAddress: request.shippingAddress,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    orders.push(newOrder);
    return { success: true, data: newOrder };
  },

  async getOrder(id: string): Promise<ApiResponse<Order>> {
    await delay(80);
    
    const order = orders.find(o => o.id === id);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }

    return { success: true, data: order };
  },

  async listOrders(
    page = 1,
    limit = 10,
    userId?: string,
    status?: Order['status']
  ): Promise<ApiResponse<PaginatedResponse<Order>>> {
    await delay(100);
    
    let filtered = [...orders];

    if (userId) {
      filtered = filtered.filter(o => o.userId === userId);
    }

    if (status) {
      filtered = filtered.filter(o => o.status === status);
    }

    // Sort by date descending
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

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

  async updateOrderStatus(id: string, status: Order['status']): Promise<ApiResponse<Order>> {
    await delay(100);
    
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) {
      return { success: false, error: 'Order not found' };
    }

    // Validate status transitions
    const currentStatus = orders[index].status;
    const validTransitions: Record<Order['status'], Order['status'][]> = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: [],
    };

    if (!validTransitions[currentStatus].includes(status)) {
      return { 
        success: false, 
        error: `Cannot transition from ${currentStatus} to ${status}` 
      };
    }

    // If cancelling, restore stock
    if (status === 'cancelled') {
      for (const item of orders[index].items) {
        await productService.updateStock(item.productId, item.quantity);
      }
    }

    orders[index].status = status;
    orders[index].updatedAt = new Date().toISOString();

    return { success: true, data: orders[index] };
  },

  async cancelOrder(id: string): Promise<ApiResponse<Order>> {
    return this.updateOrderStatus(id, 'cancelled');
  },

  async getOrderStats(): Promise<ApiResponse<{
    totalOrders: number;
    totalRevenue: number;
    ordersByStatus: Record<Order['status'], number>;
  }>> {
    await delay(100);
    
    const stats = {
      totalOrders: orders.length,
      totalRevenue: orders
        .filter(o => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
      ordersByStatus: {
        pending: orders.filter(o => o.status === 'pending').length,
        confirmed: orders.filter(o => o.status === 'confirmed').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
      },
    };

    return { success: true, data: stats };
  },

  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
    const start = Date.now();
    await delay(10);
    return { status: 'healthy', latency: Date.now() - start };
  },
};
