import { useState, useCallback } from 'react';
import { apiGateway } from '../services/apiGateway';
import type { GatewayRequest, GatewayLog } from '../services/apiGateway';
import type { ApiResponse, User, AuthResponse } from '../types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    const result = await apiGateway.route({
      service: 'users',
      method: 'login',
      params: { email, password },
    }) as ApiResponse<AuthResponse>;

    setLoading(false);
    
    if (result.success && result.data) {
      setUser(result.data.user);
      setToken(result.data.token);
      return true;
    } else {
      setError(result.error || 'Login failed');
      return false;
    }
  }, []);

  const register = useCallback(async (email: string, password: string, name: string) => {
    setLoading(true);
    setError(null);
    
    const result = await apiGateway.route({
      service: 'users',
      method: 'register',
      params: { email, password, name },
    }) as ApiResponse<AuthResponse>;

    setLoading(false);
    
    if (result.success && result.data) {
      setUser(result.data.user);
      setToken(result.data.token);
      return true;
    } else {
      setError(result.error || 'Registration failed');
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
  }, []);

  return { user, token, loading, error, login, register, logout };
}

export function useApiRequest<T>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (request: GatewayRequest): Promise<ApiResponse<T>> => {
    setLoading(true);
    setError(null);
    
    const result = await apiGateway.route(request) as ApiResponse<T>;
    
    setLoading(false);
    
    if (result.success && result.data) {
      setData(result.data);
    } else {
      setError(result.error || 'Request failed');
    }

    return result;
  }, []);

  return { data, loading, error, execute };
}

export function useGatewayLogs() {
  const [logs, setLogs] = useState<GatewayLog[]>([]);

  const refreshLogs = useCallback(() => {
    setLogs(apiGateway.getLogs(50));
  }, []);

  return { logs, refreshLogs };
}
