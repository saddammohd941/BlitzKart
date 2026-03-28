import { motion } from 'framer-motion';
import { Globe, Database, ArrowRight, Shield, Users, Package, ShoppingCart, Zap } from 'lucide-react';

export function ArchitectureDiagram() {
  return (
    <div className="relative p-8 bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* Glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/10 rounded-full blur-[100px]" />

      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Client */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="p-4 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-2xl">
            <Globe className="w-10 h-10 text-blue-400" />
          </div>
          <span className="text-sm font-medium text-slate-400">Client</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="hidden lg:flex items-center gap-2"
        >
          <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500/50 to-amber-500/50" />
          <Zap className="w-4 h-4 text-amber-400" />
          <div className="w-8 h-0.5 bg-gradient-to-r from-amber-500/50 to-amber-500/50" />
        </motion.div>

        {/* API Gateway */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <div className="relative">
            <div className="p-5 bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-2xl shadow-lg shadow-amber-500/10">
              <Shield className="w-12 h-12 text-amber-400" />
            </div>
            <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
              :3000
            </div>
          </div>
          <span className="text-sm font-semibold text-slate-300">API Gateway</span>
          <span className="text-xs text-slate-500">Auth • Routing • Rate Limit</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="hidden lg:block"
        >
          <ArrowRight className="w-8 h-8 text-slate-600" />
        </motion.div>

        {/* Microservices */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col gap-4"
        >
          {/* User Service */}
          <div className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-xl border border-slate-700/30">
            <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-green-500/20 border border-emerald-500/30 rounded-xl">
              <Users className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-300">User Service</span>
                <span className="text-xs text-emerald-400 font-mono">:3001</span>
              </div>
              <span className="text-xs text-slate-500">Auth • Profiles</span>
            </div>
            <div className="p-2 bg-slate-800/50 rounded-lg ml-auto">
              <Database className="w-4 h-4 text-slate-500" />
            </div>
          </div>

          {/* Product Service */}
          <div className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-xl border border-slate-700/30">
            <div className="p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl">
              <Package className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-300">Product Service</span>
                <span className="text-xs text-cyan-400 font-mono">:3002</span>
              </div>
              <span className="text-xs text-slate-500">Catalog • Inventory</span>
            </div>
            <div className="p-2 bg-slate-800/50 rounded-lg ml-auto">
              <Database className="w-4 h-4 text-slate-500" />
            </div>
          </div>

          {/* Order Service */}
          <div className="flex items-center gap-4 p-3 bg-slate-800/30 rounded-xl border border-slate-700/30">
            <div className="p-3 bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 rounded-xl">
              <ShoppingCart className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-300">Order Service</span>
                <span className="text-xs text-amber-400 font-mono">:3003</span>
              </div>
              <span className="text-xs text-slate-500">Orders • Checkout</span>
            </div>
            <div className="p-2 bg-slate-800/50 rounded-lg ml-auto">
              <Database className="w-4 h-4 text-slate-500" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
