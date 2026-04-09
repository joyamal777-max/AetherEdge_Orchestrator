
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { AINode, AITask, NodeType, ModelMetadata } from './src/lib/types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- In-Memory State ---
  let nodes: AINode[] = [
    {
      id: 'cloud-primary',
      name: 'Cloud Central',
      type: 'cloud',
      status: 'online',
      metrics: { cpu: 20, ram: 30, battery: 100, latency: 5 },
      lastSeen: Date.now(),
      modelVersion: '1.0.0',
      location: 'US-East'
    },
    {
      id: 'fog-node-1',
      name: 'Fog Node Alpha',
      type: 'fog',
      status: 'online',
      metrics: { cpu: 15, ram: 25, battery: 100, latency: 25 },
      lastSeen: Date.now(),
      modelVersion: '1.0.0',
      location: 'Regional Hub'
    }
  ];

  let tasks: AITask[] = [];
  let currentModel: ModelMetadata = {
    version: '1.0.0',
    name: 'VisionCore-X',
    size: 45,
    updatedAt: Date.now()
  };

  // --- Simulation Logic ---
  const simulateNodes = () => {
    nodes = nodes.map(node => {
      if (node.type === 'cloud') return node;
      
      // Randomly fluctuate metrics
      const cpu = Math.max(0, Math.min(100, node.metrics.cpu + (Math.random() * 10 - 5)));
      const ram = Math.max(0, Math.min(100, node.metrics.ram + (Math.random() * 5 - 2)));
      const battery = node.type === 'edge' ? Math.max(0, node.metrics.battery - 0.1) : 100;
      
      return {
        ...node,
        metrics: { ...node.metrics, cpu, ram, battery },
        lastSeen: Date.now()
      };
    });
  };

  setInterval(simulateNodes, 5000);

  // --- API Routes ---

  // Get all nodes
  app.get('/api/nodes', (req, res) => {
    res.json(nodes);
  });

  // Register/Update node
  app.post('/api/nodes/report', (req, res) => {
    const report = req.body as AINode;
    const index = nodes.findIndex(n => n.id === report.id);
    if (index !== -1) {
      nodes[index] = { ...nodes[index], ...report, lastSeen: Date.now() };
    } else {
      nodes.push({ ...report, lastSeen: Date.now() });
    }
    res.json({ status: 'ok' });
  });

  // Get tasks
  app.get('/api/tasks', (req, res) => {
    res.json(tasks.slice(-20).reverse());
  });

  // Submit task
  app.post('/api/tasks', (req, res) => {
    const { complexity, payloadSize } = req.body;
    const newTask: AITask = {
      id: `task-${Date.now()}`,
      complexity,
      payloadSize,
      status: 'pending',
      createdAt: Date.now()
    };
    tasks.push(newTask);
    
    // Trigger routing decision (simulated)
    setTimeout(() => handleRouting(newTask.id), 500);
    
    res.json(newTask);
  });

  // Intelligent Routing Logic
  const handleRouting = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    task.status = 'routing';

    // Heuristic Routing Decision
    let targetNodeId = 'cloud-primary';
    let decisionReason = 'Default to cloud';

    // Filter online nodes
    const onlineNodes = nodes.filter(n => n.status === 'online');
    
    // Find best edge node if task is simple and battery is high
    if (task.complexity === 'low') {
      const bestEdge = onlineNodes
        .filter(n => n.type === 'edge' && n.metrics.battery > 20 && n.metrics.cpu < 70)
        .sort((a, b) => a.metrics.latency - b.metrics.latency)[0];
      
      if (bestEdge) {
        targetNodeId = bestEdge.id;
        decisionReason = 'Edge execution for low latency and simple task';
      } else {
        const bestFog = onlineNodes.find(n => n.type === 'fog' && n.metrics.cpu < 60);
        if (bestFog) {
          targetNodeId = bestFog.id;
          decisionReason = 'Edge busy/low battery, offloading to Fog';
        }
      }
    } else if (task.complexity === 'medium') {
      const bestFog = onlineNodes.find(n => n.type === 'fog' && n.metrics.cpu < 50);
      if (bestFog) {
        targetNodeId = bestFog.id;
        decisionReason = 'Fog node selected for balanced compute';
      }
    } else {
      decisionReason = 'High complexity task routed to Cloud for maximum compute';
    }

    task.assignedTo = targetNodeId;
    task.routingDecision = decisionReason;
    task.status = 'executing';

    // Simulate execution time
    const execTime = task.complexity === 'high' ? 3000 : task.complexity === 'medium' ? 1500 : 500;
    setTimeout(() => {
      task.status = 'completed';
      task.completedAt = Date.now();
      task.result = `Inference successful on ${targetNodeId}`;
    }, execTime);
  };

  // Model Registry
  app.get('/api/model', (req, res) => {
    res.json(currentModel);
  });

  app.post('/api/model/update', (req, res) => {
    const { version, name } = req.body;
    currentModel = {
      version,
      name,
      size: Math.random() * 50 + 10,
      updatedAt: Date.now()
    };
    
    // Simulate push to nodes
    nodes.forEach(n => {
      if (Math.random() > 0.1) { // 90% success rate
        n.modelVersion = version;
      }
    });

    res.json(currentModel);
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AetherEdge Control Plane running on http://localhost:${PORT}`);
  });
}

startServer();
