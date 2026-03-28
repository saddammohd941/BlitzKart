import { motion } from 'framer-motion';
import { Server, Activity, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import type { ServiceHealth } from '../types';

interface ServiceCardProps {
  service: ServiceHealth;
  index: number;
}

export function ServiceCard({ service, index }: ServiceCardProps) {
  const statusConfig = {
    healthy: {
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/30',
      glow: 'shadow-emerald-500/10',
      icon: CheckCircle,
      label: 'Healthy',
    },
    degraded: {
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/30',
      glow: 'shadow-amber-500/10',
      icon: AlertCircle,
      label: 'Degraded',
    },
    unhealthy: {
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/30',
      glow: 'shadow-red-500/10',
      icon: XCircle,
      label: 'Unhealthy',
    },
  };

  const config = statusConfig[service.status];
  const StatusIcon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`relative overflow-hidden rounded-xl border ${config.border} ${config.bg} p-5 shadow-lg ${config.glow}`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
        <Server className="w-full h-full" />
      </div>
      
      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${config.bg} border ${config.border}`}>
              <Server className={`w-5 h-5 ${config.color}`} />
            </div>
            <h3 className="font-mono text-sm text-slate-300">{service.service}</h3>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg} border ${config.border}`}>
            <StatusIcon className={`w-3.5 h-3.5 ${config.color}`} />
            <span className={`text-xs font-medium ${config.color}`}>{config.label}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-500">Latency</p>
              <p className="text-sm font-mono text-slate-200">{service.latency}ms</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-xs text-slate-500">Last Check</p>
              <p className="text-sm font-mono text-slate-200">
                {new Date(service.lastChecked).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
