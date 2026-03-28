import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import type { GatewayLog } from '../services/apiGateway';

interface RequestLogsProps {
  logs: GatewayLog[];
  onRefresh: () => void;
}

export function RequestLogs({ logs, onRefresh }: RequestLogsProps) {
  useEffect(() => {
    const interval = setInterval(onRefresh, 2000);
    return () => clearInterval(interval);
  }, [onRefresh]);

  const serviceColors: Record<string, string> = {
    users: 'bg-violet-500/20 text-violet-400',
    products: 'bg-cyan-500/20 text-cyan-400',
    orders: 'bg-amber-500/20 text-amber-400',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-200">Request Logs</h3>
        <button
          onClick={onRefresh}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {logs.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No requests yet. Try the API tester!
            </div>
          ) : (
            logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                layout
                className="flex items-center gap-3 p-3 bg-slate-800/30 border border-slate-700/30 rounded-lg"
              >
                {log.status === 'success' ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                
                <span className={`px-2 py-0.5 text-xs font-mono rounded ${serviceColors[log.service]}`}>
                  {log.service}
                </span>
                
                <span className="font-mono text-sm text-slate-300 truncate">
                  {log.method}
                </span>
                
                <div className="flex-1" />
                
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="w-3 h-3" />
                  {log.latency}ms
                </div>
                
                <span className="text-xs text-slate-600 font-mono">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
