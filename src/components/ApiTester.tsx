import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Loader2, CheckCircle, XCircle, Copy, Check, Zap } from 'lucide-react';
import { apiGateway } from '../services/apiGateway';
import type { GatewayRequest } from '../services/apiGateway';
import type { ApiResponse } from '../types';

interface Endpoint {
  service: GatewayRequest['service'];
  method: string;
  name: string;
  description: string;
  params: { name: string; type: string; required: boolean; default?: string }[];
  requiresAuth: boolean;
}

const endpoints: Endpoint[] = [
  // User Service
  {
    service: 'users',
    method: 'login',
    name: 'Login',
    description: 'Authenticate user and get token',
    params: [
      { name: 'email', type: 'string', required: true, default: 'john@example.com' },
      { name: 'password', type: 'string', required: true, default: 'password123' },
    ],
    requiresAuth: false,
  },
  {
    service: 'users',
    method: 'register',
    name: 'Register',
    description: 'Create new user account',
    params: [
      { name: 'email', type: 'string', required: true },
      { name: 'password', type: 'string', required: true },
      { name: 'name', type: 'string', required: true },
    ],
    requiresAuth: false,
  },
  {
    service: 'users',
    method: 'listUsers',
    name: 'List Users',
    description: 'Get paginated list of users (admin only)',
    params: [
      { name: 'page', type: 'number', required: false, default: '1' },
      { name: 'limit', type: 'number', required: false, default: '10' },
    ],
    requiresAuth: true,
  },
  // Product Service
  {
    service: 'products',
    method: 'listProducts',
    name: 'List Products',
    description: 'Get paginated list of products',
    params: [
      { name: 'page', type: 'number', required: false, default: '1' },
      { name: 'limit', type: 'number', required: false, default: '10' },
      { name: 'category', type: 'string', required: false },
      { name: 'search', type: 'string', required: false },
    ],
    requiresAuth: false,
  },
  {
    service: 'products',
    method: 'getProduct',
    name: 'Get Product',
    description: 'Get product details by ID',
    params: [
      { name: 'id', type: 'string', required: true, default: 'prod-1' },
    ],
    requiresAuth: false,
  },
  {
    service: 'products',
    method: 'getCategories',
    name: 'Get Categories',
    description: 'Get list of product categories',
    params: [],
    requiresAuth: false,
  },
  {
    service: 'products',
    method: 'createProduct',
    name: 'Create Product',
    description: 'Create new product (admin only)',
    params: [
      { name: 'name', type: 'string', required: true },
      { name: 'description', type: 'string', required: true },
      { name: 'price', type: 'number', required: true },
      { name: 'stock', type: 'number', required: true },
      { name: 'category', type: 'string', required: true },
    ],
    requiresAuth: true,
  },
  // Order Service
  {
    service: 'orders',
    method: 'listOrders',
    name: 'List Orders',
    description: 'Get user orders',
    params: [
      { name: 'page', type: 'number', required: false, default: '1' },
      { name: 'limit', type: 'number', required: false, default: '10' },
      { name: 'status', type: 'string', required: false },
    ],
    requiresAuth: true,
  },
  {
    service: 'orders',
    method: 'createOrder',
    name: 'Create Order',
    description: 'Place a new order',
    params: [
      { name: 'items', type: 'json', required: true, default: '[{"productId":"prod-1","quantity":1}]' },
      { name: 'shippingAddress', type: 'string', required: true, default: '123 Main St, City, ST 12345' },
    ],
    requiresAuth: true,
  },
  {
    service: 'orders',
    method: 'getOrderStats',
    name: 'Order Stats',
    description: 'Get order statistics (admin only)',
    params: [],
    requiresAuth: true,
  },
];

interface ApiTesterProps {
  token: string | null;
}

export function ApiTester({ token }: ApiTesterProps) {
  const [selectedEndpoint, setSelectedEndpoint] = useState<Endpoint>(endpoints[0]);
  const [params, setParams] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResponse<unknown> | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleEndpointChange = (endpoint: Endpoint) => {
    setSelectedEndpoint(endpoint);
    setDropdownOpen(false);
    setResult(null);
    setLatency(null);
    // Set default values
    const defaults: Record<string, string> = {};
    endpoint.params.forEach(p => {
      if (p.default) defaults[p.name] = p.default;
    });
    setParams(defaults);
  };

  const handleExecute = async () => {
    setLoading(true);
    const start = Date.now();

    const processedParams: Record<string, unknown> = {};
    selectedEndpoint.params.forEach(p => {
      const value = params[p.name];
      if (value) {
        if (p.type === 'number') {
          processedParams[p.name] = Number(value);
        } else if (p.type === 'json') {
          try {
            processedParams[p.name] = JSON.parse(value);
          } catch {
            processedParams[p.name] = value;
          }
        } else {
          processedParams[p.name] = value;
        }
      }
    });

    const response = await apiGateway.route({
      service: selectedEndpoint.service,
      method: selectedEndpoint.method,
      params: processedParams,
      token: token || undefined,
    });

    setLatency(Date.now() - start);
    setResult(response);
    setLoading(false);
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const serviceColors: Record<string, string> = {
    users: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    products: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    orders: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  };

  return (
    <div className="space-y-6">
      {/* Endpoint Selector */}
      <div className="relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="w-full flex items-center justify-between p-4 bg-slate-900/50 border border-slate-700/50 rounded-xl hover:border-amber-500/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className={`px-2.5 py-1 text-xs font-mono rounded border ${serviceColors[selectedEndpoint.service]}`}>
              {selectedEndpoint.service}
            </span>
            <span className="font-medium text-slate-200">{selectedEndpoint.name}</span>
            <span className="text-sm text-slate-500 hidden sm:inline">{selectedEndpoint.description}</span>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
        </button>

        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute z-50 w-full mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden"
            >
              <div className="max-h-80 overflow-y-auto">
                {endpoints.map((endpoint, i) => (
                  <button
                    key={i}
                    onClick={() => handleEndpointChange(endpoint)}
                    className={`w-full flex items-center gap-3 p-3 hover:bg-slate-800/50 transition-colors ${
                      selectedEndpoint === endpoint ? 'bg-amber-500/10' : ''
                    }`}
                  >
                    <span className={`px-2 py-0.5 text-xs font-mono rounded border ${serviceColors[endpoint.service]}`}>
                      {endpoint.service}
                    </span>
                    <span className="font-medium text-slate-200">{endpoint.name}</span>
                    {endpoint.requiresAuth && (
                      <span className="px-1.5 py-0.5 text-[10px] bg-red-500/20 text-red-400 rounded">AUTH</span>
                    )}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Parameters */}
      {selectedEndpoint.params.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-slate-400">Parameters</h4>
          <div className="grid gap-3">
            {selectedEndpoint.params.map((param) => (
              <div key={param.name} className="flex items-center gap-3">
                <label className="w-32 text-sm font-mono text-slate-400">
                  {param.name}
                  {param.required && <span className="text-amber-400">*</span>}
                </label>
                <input
                  type="text"
                  value={params[param.name] || ''}
                  onChange={(e) => setParams({ ...params, [param.name]: e.target.value })}
                  placeholder={param.type}
                  className="flex-1 px-3 py-2 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Auth Warning */}
      {selectedEndpoint.requiresAuth && !token && (
        <div className="flex items-center gap-2 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400 text-sm">
          <XCircle className="w-4 h-4" />
          <span>This endpoint requires authentication. Please login first.</span>
        </div>
      )}

      {/* Execute Button */}
      <button
        onClick={handleExecute}
        disabled={loading || (selectedEndpoint.requiresAuth && !token)}
        className="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20"
      >
        {loading ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Zap className="w-5 h-5" />
        )}
        Execute Request
      </button>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {result.success ? (
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm font-medium">Success</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-400">
                    <XCircle className="w-4 h-4" />
                    <span className="text-sm font-medium">Error</span>
                  </div>
                )}
                {latency && (
                  <span className="text-xs text-slate-500 font-mono">{latency}ms</span>
                )}
              </div>
              <button
                onClick={copyResult}
                className="flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-400 hover:text-slate-200 bg-slate-800 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto text-sm font-mono text-slate-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
