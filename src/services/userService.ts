import type { User, CreateUserRequest, LoginRequest, AuthResponse, ApiResponse, PaginatedResponse } from '../types';

// Simulated database
let users: (User & { password: string })[] = [
  {
    id: 'user-1',
    email: 'admin@example.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    email: 'john@example.com',
    password: 'password123',
    name: 'John Doe',
    role: 'customer',
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'user-3',
    email: 'jane@example.com',
    password: 'password123',
    name: 'Jane Smith',
    role: 'customer',
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
  },
];

// Simulated tokens
const tokens: Map<string, string> = new Map();

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const userService = {
  name: 'user-service',
  port: 3001,

  async register(request: CreateUserRequest): Promise<ApiResponse<AuthResponse>> {
    await delay(100);
    
    if (users.find(u => u.email === request.email)) {
      return { success: false, error: 'Email already registered' };
    }

    const newUser: User & { password: string } = {
      id: `user-${Date.now()}`,
      email: request.email,
      password: request.password,
      name: request.name,
      role: 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    users.push(newUser);
    const token = `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    tokens.set(token, newUser.id);

    const { password: _, ...user } = newUser;
    return { success: true, data: { user, token } };
  },

  async login(request: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    await delay(100);
    
    const user = users.find(u => u.email === request.email && u.password === request.password);
    if (!user) {
      return { success: false, error: 'Invalid credentials' };
    }

    const token = `token-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    tokens.set(token, user.id);

    const { password: _, ...userData } = user;
    return { success: true, data: { user: userData, token } };
  },

  async validateToken(token: string): Promise<ApiResponse<User>> {
    await delay(50);
    
    const userId = tokens.get(token);
    if (!userId) {
      return { success: false, error: 'Invalid token' };
    }

    const user = users.find(u => u.id === userId);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    const { password: _, ...userData } = user;
    return { success: true, data: userData };
  },

  async getUser(id: string): Promise<ApiResponse<User>> {
    await delay(80);
    
    const user = users.find(u => u.id === id);
    if (!user) {
      return { success: false, error: 'User not found' };
    }

    const { password: _, ...userData } = user;
    return { success: true, data: userData };
  },

  async listUsers(page = 1, limit = 10): Promise<ApiResponse<PaginatedResponse<User>>> {
    await delay(100);
    
    const start = (page - 1) * limit;
    const items = users.slice(start, start + limit).map(({ password: _, ...u }) => u);
    
    return {
      success: true,
      data: {
        items,
        total: users.length,
        page,
        limit,
        totalPages: Math.ceil(users.length / limit),
      },
    };
  },

  async updateUser(id: string, updates: Partial<User>): Promise<ApiResponse<User>> {
    await delay(100);
    
    const index = users.findIndex(u => u.id === id);
    if (index === -1) {
      return { success: false, error: 'User not found' };
    }

    users[index] = {
      ...users[index],
      ...updates,
      id: users[index].id,
      updatedAt: new Date().toISOString(),
    };

    const { password: _, ...userData } = users[index];
    return { success: true, data: userData };
  },

  async deleteUser(id: string): Promise<ApiResponse<void>> {
    await delay(100);
    
    const index = users.findIndex(u => u.id === id);
    if (index === -1) {
      return { success: false, error: 'User not found' };
    }

    users.splice(index, 1);
    return { success: true, message: 'User deleted successfully' };
  },

  async healthCheck(): Promise<{ status: 'healthy' | 'unhealthy'; latency: number }> {
    const start = Date.now();
    await delay(10);
    return { status: 'healthy', latency: Date.now() - start };
  },
};
