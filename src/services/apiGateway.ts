import { userService } from './userService';
import { productService } from './productService';
import { orderService } from './orderService';
import type { ServiceHealth, User, ApiResponse } from '../types';

export interface GatewayRequest {
  service: 'users' | 'products' | 'orders';
  method: string;
  params?: Record<string, unknown>;
  token?: string;
}

export interface GatewayLog {
  id: string;
  timestamp: string;
  service: string;
  method: string;
  status: 'success' | 'error';
  latency: number;
  error?: string;
}

const logs: GatewayLog[] = [];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const apiGateway = {
  name: 'api-gateway',
  port: 3000,

  // Authentication middleware
  async authenticate(token?: string): Promise<ApiResponse<User>> {
    if (!token) {
      return { success: false, error: 'No authentication token provided' };
    }
    return userService.validateToken(token);
  },

  // Rate limiting (simplified)
  rateLimits: new Map<string, { count: number; resetAt: number }>(),
  
  checkRateLimit(clientId: string): boolean {
    const now = Date.now();
    const limit = this.rateLimits.get(clientId);
    
    if (!limit || limit.resetAt < now) {
      this.rateLimits.set(clientId, { count: 1, resetAt: now + 60000 });
      return true;
    }
    
    if (limit.count >= 100) {
      return false;
    }
    
    limit.count++;
    return true;
  },

  // Request routing
  async route(request: GatewayRequest): Promise<ApiResponse<unknown>> {
    const startTime = Date.now();
    let result: ApiResponse<unknown>;
    
    try {
      // Add gateway latency
      await delay(20);

      // Check authentication for protected routes
      const publicRoutes = ['login', 'register', 'listProducts', 'getProduct', 'getCategories'];
      let currentUser: User | undefined;
      
      if (!publicRoutes.includes(request.method)) {
        const authResult = await this.authenticate(request.token);
        if (!authResult.success) {
          result = authResult;
          this.logRequest(request, result, Date.now() - startTime);
          return result;
        }
        currentUser = authResult.data;
      }

      // Route to appropriate service
      switch (request.service) {
        case 'users':
          result = await this.routeToUserService(request.method, request.params || {}, currentUser);
          break;
        case 'products':
          result = await this.routeToProductService(request.method, request.params || {}, currentUser);
          break;
        case 'orders':
          result = await this.routeToOrderService(request.method, request.params || {}, currentUser);
          break;
        default:
          result = { success: false, error: 'Unknown service' };
      }
    } catch (error) {
      result = { success: false, error: error instanceof Error ? error.message : 'Internal error' };
    }

    this.logRequest(request, result, Date.now() - startTime);
    return result;
  },

  async routeToUserService(
    method: string, 
    params: Record<string, unknown>,
    currentUser?: User
  ): Promise<ApiResponse<unknown>> {
    switch (method) {
      case 'register':
        return userService.register(params as any);
      case 'login':
        return userService.login(params as any);
      case 'getUser':
        return userService.getUser(params.id as string);
      case 'listUsers':
        if (currentUser?.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return userService.listUsers(params.page as number, params.limit as number);
      case 'updateUser':
        if (currentUser?.id !== params.id && currentUser?.role !== 'admin') {
          return { success: false, error: 'Unauthorized' };
        }
        return userService.updateUser(params.id as string, params.updates as any);
      case 'deleteUser':
        if (currentUser?.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return userService.deleteUser(params.id as string);
      default:
        return { success: false, error: 'Unknown method' };
    }
  },

  async routeToProductService(
    method: string,
    params: Record<string, unknown>,
    currentUser?: User
  ): Promise<ApiResponse<unknown>> {
    switch (method) {
      case 'createProduct':
        if (currentUser?.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return productService.createProduct(params as any);
      case 'getProduct':
        return productService.getProduct(params.id as string);
      case 'listProducts':
        return productService.listProducts(
          params.page as number,
          params.limit as number,
          params.category as string,
          params.search as string
        );
      case 'updateProduct':
        if (currentUser?.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return productService.updateProduct(params.id as string, params.updates as any);
      case 'deleteProduct':
        if (currentUser?.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return productService.deleteProduct(params.id as string);
      case 'getCategories':
        return productService.getCategories();
      default:
        return { success: false, error: 'Unknown method' };
    }
  },

  async routeToOrderService(
    method: string,
    params: Record<string, unknown>,
    currentUser?: User
  ): Promise<ApiResponse<unknown>> {
    if (!currentUser) {
      return { success: false, error: 'Authentication required' };
    }

    switch (method) {
      case 'createOrder':
        return orderService.createOrder(currentUser.id, params as any);
      case 'getOrder': {
        const order = await orderService.getOrder(params.id as string);
        if (order.success && order.data && 
            order.data.userId !== currentUser.id && 
            currentUser.role !== 'admin') {
          return { success: false, error: 'Unauthorized' };
        }
        return order;
      }
      case 'listOrders': {
        const userId = currentUser.role === 'admin' ? params.userId as string : currentUser.id;
        return orderService.listOrders(
          params.page as number,
          params.limit as number,
          userId,
          params.status as any
        );
      }
      case 'updateOrderStatus':
        if (currentUser.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return orderService.updateOrderStatus(params.id as string, params.status as any);
      case 'cancelOrder': {
        const order = await orderService.getOrder(params.id as string);
        if (order.success && order.data && 
            order.data.userId !== currentUser.id && 
            currentUser.role !== 'admin') {
          return { success: false, error: 'Unauthorized' };
        }
        return orderService.cancelOrder(params.id as string);
      }
      case 'getOrderStats':
        if (currentUser.role !== 'admin') {
          return { success: false, error: 'Admin access required' };
        }
        return orderService.getOrderStats();
      default:
        return { success: false, error: 'Unknown method' };
    }
  },

  logRequest(request: GatewayRequest, result: ApiResponse<unknown>, latency: number) {
    logs.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      service: request.service,
      method: request.method,
      status: result.success ? 'success' : 'error',
      latency,
      error: result.error,
    });

    // Keep only last 100 logs
    if (logs.length > 100) {
      logs.pop();
    }
  },

  getLogs(limit = 20): GatewayLog[] {
    return logs.slice(0, limit);
  },

  async healthCheck(): Promise<{
    gateway: ServiceHealth;
    services: ServiceHealth[];
  }> {
    const [userHealth, productHealth, orderHealth] = await Promise.all([
      userService.healthCheck(),
      productService.healthCheck(),
      orderService.healthCheck(),
    ]);

    return {
      gateway: {
        service: 'api-gateway',
        status: 'healthy',
        latency: 5,
        lastChecked: new Date().toISOString(),
      },
      services: [
        {
          service: 'user-service',
          status: userHealth.status,
          latency: userHealth.latency,
          lastChecked: new Date().toISOString(),
        },
        {
          service: 'product-service',
          status: productHealth.status,
          latency: productHealth.latency,
          lastChecked: new Date().toISOString(),
        },
        {
          service: 'order-service',
          status: orderHealth.status,
          latency: orderHealth.latency,
          lastChecked: new Date().toISOString(),
        },
      ],
    };
  },
};
