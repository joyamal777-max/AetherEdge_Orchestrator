import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { 
  Activity, 
  Cpu, 
  Battery, 
  Wifi, 
  Server, 
  Smartphone, 
  Cloud, 
  RefreshCw, 
  Plus, 
  Zap,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  History,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from './lib/utils';
import { AINode, AITask, ModelMetadata } from './lib/types';

export default function App() {
  const [nodes, setNodes] = useState<AINode[]>([]);
  const [tasks, setTasks] = useState<AITask[]>([]);
  const [model, setModel] = useState<ModelMetadata | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<'nodes' | 'tasks' | 'metrics'>('nodes');

  const fetchData = useCallback(async () => {
    try {
      const [nodesRes, tasksRes, modelRes] = await Promise.all([
        fetch('/api/nodes'),
        fetch('/api/tasks'),
        fetch('/api/model')
      ]);
      setNodes(await nodesRes.json());
      setTasks(await tasksRes.json());
      setModel(await modelRes.json());
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const addEdgeNode = async () => {
    const id = `edge-${Math.random().toString(36).substr(2, 5)}`;
    const newNode: Partial<AINode> = {
      id,
      name: `Edge Device ${id.toUpperCase()}`,
      type: 'edge',
      status: 'online',
      metrics: {
        cpu: Math.random() * 30,
        ram: Math.random() * 40,
        battery: 80 + Math.random() * 20,
        latency: 50 + Math.random() * 100
      },
      modelVersion: model?.version || '1.0.0',
      location: 'Field Unit'
    };

    await fetch('/api/nodes/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newNode)
    });
    fetchData();
  };

  const submitTask = async (complexity: 'low' | 'medium' | 'high') => {
    await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ complexity, payloadSize: Math.random() * 100 + 10 })
    });
    fetchData();
  };

  const updateModel = async () => {
    setIsUpdating(true);
    const nextVersion = (parseFloat(model?.version || '1.0.0') + 0.1).toFixed(1);
    await fetch('/api/model/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ version: nextVersion, name: 'VisionCore-Pro' })
    });
    setTimeout(() => {
      setIsUpdating(false);
      fetchData();
    }, 2000);
  };

  return (
    <div className="min-h-screen p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-xs font-mono text-blue-400 uppercase tracking-widest">System Live</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white flex items-center gap-3">
            AetherEdge <span className="text-zinc-500 font-light">Orchestrator</span>
          </h1>
          <p className="text-zinc-400 mt-2 max-w-xl">
            Next-generation distributed AI framework. Managing {nodes.length} active nodes across the edge-cloud continuum.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={addEdgeNode}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors text-sm font-medium"
          >
            <Plus size={16} />
            Add Edge Node
          </button>
          <button 
            onClick={updateModel}
            disabled={isUpdating}
            className={cn(
              "flex items-center gap-2 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-all text-sm font-medium shadow-lg shadow-blue-900/20",
              isUpdating && "opacity-50 cursor-not-allowed"
            )}
          >
            <RefreshCw size={16} className={cn(isUpdating && "animate-spin")} />
            {isUpdating ? 'Pushing Update...' : 'Update Model'}
          </button>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Active Nodes" 
          value={nodes.length.toString()} 
          icon={<Server className="text-blue-400" size={20} />} 
          trend="+2 since last hour"
        />
        <StatCard 
          label="Total Inferences" 
          value={tasks.length.toString()} 
          icon={<Activity className="text-green-400" size={20} />} 
          trend="99.9% Success Rate"
        />
        <StatCard 
          label="Avg. Latency" 
          value={`${Math.round(nodes.reduce((acc, n) => acc + n.metrics.latency, 0) / nodes.length)}ms`} 
          icon={<Wifi className="text-orange-400" size={20} />} 
          trend="Optimal"
        />
        <StatCard 
          label="Model Version" 
          value={model?.version || '---'} 
          icon={<ShieldCheck className="text-purple-400" size={20} />} 
          trend="LATEST"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Node Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Zap size={20} className="text-yellow-400" />
              Distributed Network
            </h2>
            <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
              {(['nodes', 'tasks', 'metrics'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all capitalize",
                    activeTab === tab ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'nodes' && (
              <motion.div 
                key="nodes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {nodes.map((node) => (
                  <NodeCard key={node.id} node={node} />
                ))}
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div 
                key="tasks"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-panel p-4 overflow-hidden"
              >
                <div className="space-y-4">
                  {tasks.length === 0 ? (
                    <div className="py-20 text-center text-zinc-500 italic">No tasks processed yet.</div>
                  ) : (
                    tasks.map((task) => (
                      <TaskRow key={task.id} task={task} />
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'metrics' && (
              <motion.div 
                key="metrics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass-panel p-6 h-[400px]"
              >
                <h3 className="text-sm font-medium text-zinc-400 mb-6">System Performance (Real-time)</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={tasks.slice(-10).map((t, i) => ({ name: i, latency: t.completedAt ? t.completedAt - t.createdAt : 0 }))}>
                    <defs>
                      <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" hide />
                    <YAxis stroke="#52525b" fontSize={10} axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                      itemStyle={{ color: '#3b82f6' }}
                    />
                    <Area type="monotone" dataKey="latency" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLatency)" />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Controls & Info */}
        <div className="space-y-6">
          <div className="glass-panel p-6 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Zap size={18} className="text-blue-400" />
              Task Simulation
            </h2>
            <p className="text-sm text-zinc-400">
              Trigger AI inference tasks to test the Intelligent Routing Engine.
            </p>
            <div className="grid grid-cols-1 gap-3">
              <button 
                onClick={() => submitTask('low')}
                className="w-full py-3 px-4 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium flex items-center justify-between group transition-all"
              >
                <span>Simple Inference (Edge)</span>
                <ChevronRight size={16} className="text-zinc-500 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => submitTask('medium')}
                className="w-full py-3 px-4 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium flex items-center justify-between group transition-all"
              >
                <span>Complex Analysis (Fog)</span>
                <ChevronRight size={16} className="text-zinc-500 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => submitTask('high')}
                className="w-full py-3 px-4 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium flex items-center justify-between group transition-all"
              >
                <span>Deep Learning (Cloud)</span>
                <ChevronRight size={16} className="text-zinc-500 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          <div className="glass-panel p-6 space-y-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShieldCheck size={18} className="text-green-400" />
              Security & Health
            </h2>
            <div className="space-y-3">
              <HealthItem label="API Authentication" status="Active" icon={<ShieldCheck size={14} />} />
              <HealthItem label="Model Integrity" status="Verified" icon={<ShieldCheck size={14} />} />
              <HealthItem label="Self-Healing" status="Enabled" icon={<RefreshCw size={14} />} />
              <HealthItem label="Anomaly Detection" status="Monitoring" icon={<Activity size={14} />} />
            </div>
          </div>

          <div className="p-6 bg-blue-600/10 border border-blue-500/20 rounded-xl space-y-3">
            <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider">Innovation Highlight</h3>
            <p className="text-xs text-blue-200/70 leading-relaxed">
              Our <strong>Adaptive Decision Engine</strong> uses real-time telemetry (CPU, Battery, Latency) to route tasks. 
              Low-battery edge nodes automatically offload compute to Fog or Cloud to ensure 100% availability.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend }: { label: string; value: string; icon: ReactNode; trend: string }) {
  return (
    <div className="glass-panel p-5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{label}</span>
        {icon}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-white">{value}</span>
        <span className="text-[10px] text-zinc-500 font-mono">{trend}</span>
      </div>
    </div>
  );
}

interface NodeCardProps {
  node: AINode;
  key?: string | number;
}

function NodeCard({ node }: NodeCardProps) {
  const isEdge = node.type === 'edge';
  const isFog = node.type === 'fog';
  const isCloud = node.type === 'cloud';

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "glass-panel p-5 space-y-4 relative overflow-hidden group",
        isCloud && "border-blue-500/30 glow-blue",
        isFog && "border-purple-500/30",
        isEdge && "border-zinc-700"
      )}
    >
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            isCloud ? "bg-blue-500/20 text-blue-400" : 
            isFog ? "bg-purple-500/20 text-purple-400" : 
            "bg-zinc-800 text-zinc-400"
          )}>
            {isCloud ? <Cloud size={18} /> : isFog ? <Server size={18} /> : <Smartphone size={18} />}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">{node.name}</h3>
            <span className="text-[10px] font-mono text-zinc-500 uppercase">{node.type} • {node.location}</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
          <span className="text-[10px] font-bold text-green-500 uppercase tracking-tighter">Online</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 relative z-10">
        <MetricItem label="CPU" value={`${Math.round(node.metrics.cpu)}%`} icon={<Cpu size={12} />} />
        <MetricItem label="Latency" value={`${Math.round(node.metrics.latency)}ms`} icon={<Wifi size={12} />} />
        {isEdge && (
          <MetricItem 
            label="Battery" 
            value={`${Math.round(node.metrics.battery)}%`} 
            icon={<Battery size={12} />} 
            color={node.metrics.battery < 30 ? 'text-red-400' : 'text-green-400'}
          />
        )}
        <MetricItem label="Model" value={node.modelVersion} icon={<ShieldCheck size={12} />} />
      </div>

      {/* Background Decor */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity">
        {isCloud ? <Cloud size={120} /> : isFog ? <Server size={120} /> : <Smartphone size={120} />}
      </div>
    </motion.div>
  );
}

function MetricItem({ label, value, icon, color = 'text-zinc-300' }: { label: string; value: string; icon: ReactNode; color?: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 uppercase font-medium">
        {icon}
        {label}
      </div>
      <div className={cn("text-xs font-bold font-mono", color)}>{value}</div>
    </div>
  );
}

interface TaskRowProps {
  task: AITask;
  key?: string | number;
}

function TaskRow({ task }: TaskRowProps) {
  const isCompleted = task.status === 'completed';
  const isExecuting = task.status === 'executing';

  return (
    <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/50 border border-zinc-800/50 hover:bg-zinc-800/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center",
          isCompleted ? "bg-green-500/10 text-green-500" : 
          isExecuting ? "bg-blue-500/10 text-blue-500 animate-pulse" : 
          "bg-zinc-800 text-zinc-500"
        )}>
          {isCompleted ? <ShieldCheck size={14} /> : <Activity size={14} />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-zinc-300">{task.id}</span>
            <span className={cn(
              "text-[10px] px-1.5 py-0.5 rounded uppercase font-bold",
              task.complexity === 'high' ? "bg-red-500/10 text-red-400" :
              task.complexity === 'medium' ? "bg-orange-500/10 text-orange-400" :
              "bg-blue-500/10 text-blue-400"
            )}>
              {task.complexity}
            </span>
          </div>
          <div className="text-[10px] text-zinc-500 mt-1">
            {task.routingDecision || 'Pending routing...'}
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className={cn(
          "text-[10px] font-bold uppercase",
          isCompleted ? "text-green-500" : "text-zinc-500"
        )}>
          {task.status}
        </div>
        {task.completedAt && (
          <div className="text-[10px] text-zinc-600 font-mono">
            {Math.round(task.completedAt - task.createdAt)}ms
          </div>
        )}
      </div>
    </div>
  );
}

function HealthItem({ label, status, icon }: { label: string; status: string; icon: ReactNode }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <div className="flex items-center gap-2 text-zinc-400">
        {icon}
        {label}
      </div>
      <span className="text-zinc-200 font-medium">{status}</span>
    </div>
  );
}
