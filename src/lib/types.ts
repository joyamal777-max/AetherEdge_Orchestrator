
export type NodeType = 'edge' | 'fog' | 'cloud';

export interface NodeMetrics {
  cpu: number; // 0-100
  ram: number; // 0-100
  battery: number; // 0-100
  latency: number; // ms
}

export interface AINode {
  id: string;
  name: string;
  type: NodeType;
  status: 'online' | 'offline' | 'busy';
  metrics: NodeMetrics;
  lastSeen: number;
  modelVersion: string;
  location: string;
}

export interface AITask {
  id: string;
  complexity: 'low' | 'medium' | 'high';
  payloadSize: number; // KB
  status: 'pending' | 'routing' | 'executing' | 'completed' | 'failed';
  assignedTo?: string;
  result?: string;
  createdAt: number;
  completedAt?: number;
  routingDecision?: string;
}

export interface ModelMetadata {
  version: string;
  name: string;
  size: number; // MB
  updatedAt: number;
}
