import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Activity, Code2, LogOut, User, Shield, RefreshCw, ShoppingBag } from 'lucide-react';
import { ServiceCard } from './components/ServiceCard';
import { ApiTester } from './components/ApiTester';
import { RequestLogs } from './components/RequestLogs';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import { LoginForm } from './components/LoginForm';
import { useAuth, useGatewayLogs } from './hooks/useApi';
import { apiGateway } from './services/apiGateway';
import type { ServiceHealth } from './types';

type Tab = 'overview' | 'tester' | 'logs';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [services, setServices] = useState<ServiceHealth[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { user, token, loading, error, login, register, logout } = useAuth();
  const { logs, refreshLogs } = useGatewayLogs();

  const refreshHealth = async () => {
    setRefreshing(true);
    const health = await apiGateway.healthCheck();
    setServices(health.services);
    setRefreshing(false);
  };

  useEffect(() => {
    refreshHealth();
    const interval = setInterval(refreshHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: Activity },
    { id: 'tester' as Tab, label: 'API Tester', icon: Code2 },
    { id: 'logs' as Tab, label: 'Request Logs', icon: Server },
  ];

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-slate-100">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-500/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-orange-500/8 rounded-full blur-[120px]" />
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-800/50 backdrop-blur-xl bg-[#0d0d1a]/80">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="p-2.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg shadow-amber-500/20">
                  <ShoppingBag className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0d0d1a]" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">
                  <span className="text-amber-400">Blitz</span>
                  <span className="text-orange-500">Kart</span>
                </h1>
                <p className="text-xs text-slate-500 tracking-wide">Lightning Fast Commerce Platform</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700/50">
                    <User className="w-4 h-4 text-amber-400" />
                    <span className="text-sm text-slate-300">{user.name}</span>
                    {user.role === 'admin' && (
                      <span className="px-1.5 py-0.5 text-[10px] bg-amber-500/20 text-amber-400 rounded font-semibold">
                        ADMIN
                      </span>
                    )}
                  </div>
                  <button
                    onClick={logout}
                    className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg border border-slate-700/50 text-slate-400">
                  <Shield className="w-4 h-4" />
                  <span className="text-sm">Not authenticated</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="relative max-w-7xl mx-auto px-6 py-8">
        {/* Service Status Bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-400">Services:</span>
            <div className="flex gap-2">
              {services.map((s) => (
                <div
                  key={s.service}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                    s.status === 'healthy'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : s.status === 'degraded'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    s.status === 'healthy' ? 'bg-emerald-400 animate-pulse' :
                    s.status === 'degraded' ? 'bg-amber-400' : 'bg-red-400'
                  }`} />
                  {s.service.replace('-service', '')}
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={refreshHealth}
            disabled={refreshing}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-400 hover:text-amber-400 hover:bg-slate-800/50 rounded-lg transition-colors border border-transparent hover:border-amber-500/20"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 mb-8 p-1 bg-slate-900/50 rounded-xl w-fit border border-slate-800/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Architecture Diagram */}
              <section>
                <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
                  System Architecture
                </h2>
                <ArchitectureDiagram />
              </section>

              {/* Service Cards */}
              <section>
                <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
                  Service Health
                </h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {services.map((service, i) => (
                    <ServiceCard key={service.service} service={service} index={i} />
                  ))}
                </div>
              </section>

              {/* Auth Section */}
              {!user && (
                <section>
                  <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                    <span className="w-1 h-5 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
                    Authentication
                  </h2>
                  <LoginForm
                    onLogin={login}
                    onRegister={register}
                    loading={loading}
                    error={error}
                  />
                </section>
              )}
            </motion.div>
          )}

          {activeTab === 'tester' && (
            <motion.div
              key="tester"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                  <span className="w-1 h-5 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
                  Interactive API Tester
                </h2>
                <ApiTester token={token} />
              </div>
              <div>
                {!user ? (
                  <div>
                    <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                      <span className="w-1 h-5 bg-gradient-to-b from-amber-500 to-orange-500 rounded-full" />
                      Login to Test Auth Endpoints
                    </h2>
                    <LoginForm
                      onLogin={login}
                      onRegister={register}
                      loading={loading}
                      error={error}
                    />
                  </div>
                ) : (
                  <RequestLogs logs={logs} onRefresh={refreshLogs} />
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <RequestLogs logs={logs} onRefresh={refreshLogs} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-slate-800/50 mt-16 bg-[#0a0a14]">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <span><span className="text-amber-400">Blitz</span><span className="text-orange-500">Kart</span> — Where Speed Meets Shopping</span>
            </div>
            <div className="flex items-center gap-6 text-xs">
              <span className="text-emerald-400/70">● User :3001</span>
              <span className="text-cyan-400/70">● Product :3002</span>
              <span className="text-amber-400/70">● Order :3003</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
