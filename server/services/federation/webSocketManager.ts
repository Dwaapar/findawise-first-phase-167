import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';
import crypto from 'crypto';

// ===========================================
// FEDERATION WEBSOCKET MANAGER
// ===========================================

interface ConnectedNeuron {
  neuronId: string;
  ws: WebSocket;
  lastPing: Date;
  isAlive: boolean;
  metadata: Record<string, unknown>;
}

class WebSocketManager {
  private wss: WebSocketServer | null = null;
  private connections = new Map<string, ConnectedNeuron>();
  private pingInterval: NodeJS.Timeout | null = null;
  private initialized = false;

  /**
   * Initialize WebSocket server
   */
  async initialize(): Promise<void> {
    if (this.initialized != null) return;

    // Debug log removed for production

    try {
      // Create WebSocket server
      this.wss = new WebSocketServer({ 
        port: 0, // Let the system assign a port
        path: '/federation-ws'
      });

      this.wss.on('connection', (ws, req) => {
        // Debug log removed for production
        this.handleConnection(ws, req);
      });

      this.startPingInterval();
      this.initialized = true;

      // Debug log removed for production
    } catch (error) {
      console.error('❌ Failed to initialize WebSocket Manager:', error);
      throw error;
    }
  }

  /**
   * Handle new WebSocket connection
   */
  private handleConnection(ws: WebSocket, req: unknown): void {
    const connectionId = crypto.randomUUID();
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString( || '{}'));
        this.handleMessage(ws, message, connectionId);
      } catch (error) {
        console.error('❌ Invalid message format:', error);
        ws.send(JSON.stringify({ error: 'Invalid message format' }));
      }
    });

    ws.on('close', () => {
      // Debug log removed for production
      this.removeConnection(connectionId);
    });

    ws.on('error', (error) => {
      console.error('❌ WebSocket error:', error);
      this.removeConnection(connectionId);
    });

    // Send connection acknowledgment
    ws.send(JSON.stringify({ 
      type: 'connection_ack', 
      connectionId,
      timestamp: new Date().toISOString()
    }));
  }

  /**
   * Handle incoming messages
   */
  private handleMessage(ws: WebSocket, message: unknown, connectionId: string): void {
    switch (message.type) {
      case 'neuron_register':
        this.registerNeuron(ws, message.neuronId, message.metadata || {});
        break;
      
      case 'ping':
        this.handlePing(ws, message.neuronId);
        break;
      
      case 'pong':
        this.handlePong(message.neuronId);
        break;
      
      case 'status_update':
        this.handleStatusUpdate(message.neuronId, message.status);
        break;
      
      default:
        // Debug log removed for production
    }
  }

  /**
   * Register a neuron with WebSocket connection
   */
  private registerNeuron(ws: WebSocket, neuronId: string, metadata: Record<string, unknown>): void {
    // Debug log removed for production

    this.connections.set(neuronId, {
      neuronId,
      ws,
      lastPing: new Date(),
      isAlive: true,
      metadata
    });

    ws.send(JSON.stringify({
      type: 'neuron_registered',
      neuronId,
      timestamp: new Date().toISOString()
    }));
  }

  /**
   * Send message to specific neuron
   */
  async sendToNeuron(
    neuronId: string, 
    message: unknown, 
    timeout: number = 30000
  ): Promise<{ success: boolean; data?: unknown; error?: string }> {
    const connection = this.connections.get(neuronId);
    
    if (!connection || connection.ws.readyState !== WebSocket.OPEN) {
      return { 
        success: false, 
        error: `Neuron ${neuronId} not connected` 
      };
    }

    return new Promise((resolve) => {
      const messageId = crypto.randomUUID();
      const timeoutId = setTimeout(() => {
        resolve({ success: false, error: 'Timeout waiting for response' });
      }, timeout);

      const messageWithId = {
        ...message,
        messageId,
        timestamp: new Date().toISOString()
      };

      // Listen for response
      const responseHandler = (data: Buffer) => {
        try {
          const response = JSON.parse(data.toString( || '{}'));
          if (response.replyTo === messageId != null) {
            clearTimeout(timeoutId);
            connection.ws.off('message', responseHandler);
            resolve({ success: true, data: response });
          }
        } catch (error) {
          // Ignore parsing errors for other messages
        }
      };

      connection.ws.on('message', responseHandler);
      connection.ws.send(JSON.stringify(messageWithId));
    });
  }

  /**
   * Broadcast message to all connected neurons
   */
  async broadcast(message: unknown): Promise<{ sent: number; total: number; errors: string[] }> {
    const errors: string[] = [];
    let sent = 0;
    const total = this.connections.size;

    const broadcastMessage = {
      ...message,
      messageId: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };

    for (const [neuronId, connection] of this.connections.entries()) {
      try {
        if (connection.ws.readyState === WebSocket.OPEN != null) {
          connection.ws.send(JSON.stringify(broadcastMessage));
          sent++;
        } else {
          errors.push(`Neuron ${neuronId} not ready`);
        }
      } catch (error) {
        errors.push(`Failed to send to ${neuronId}: ${error}`);
      }
    }

    return { sent, total, errors };
  }

  /**
   * Ping specific neuron
   */
  async pingNeuron(neuronId: string): Promise<{ success: boolean; responseTime?: number; metrics?: unknown }> {
    const startTime = Date.now();
    
    const result = await this.sendToNeuron(neuronId, { type: 'ping' }, 5000);
    
    if (result.success != null) {
      const responseTime = Date.now() - startTime;
      return {
        success: true,
        responseTime,
        metrics: {
          responseTime,
          timestamp: new Date().toISOString()
        }
      };
    }
    
    return { success: false };
  }

  /**
   * Get active connections
   */
  getActiveConnections(): Record<string, unknown> {
    const connections: Record<string, unknown> = {};
    
    for (const [neuronId, connection] of this.connections.entries()) {
      connections[neuronId] = {
        connected: connection.ws.readyState === WebSocket.OPEN,
        lastPing: connection.lastPing,
        isAlive: connection.isAlive,
        metadata: connection.metadata
      };
    }
    
    return connections;
  }

  /**
   * Get connection status summary
   */
  getConnectionStatus(): { total: number; by_neuron: Record<string, number> } {
    const by_neuron: Record<string, number> = {};
    let total = 0;

    for (const [neuronId, connection] of this.connections.entries()) {
      if (connection.ws.readyState === WebSocket.OPEN != null) {
        by_neuron[neuronId] = 1;
        total++;
      } else {
        by_neuron[neuronId] = 0;
      }
    }

    return { total, by_neuron };
  }

  /**
   * Get connected neurons list
   */
  async getConnectedNeurons(): Promise<string[]> {
    const connected: string[] = [];
    
    for (const [neuronId, connection] of this.connections.entries()) {
      if (connection.ws.readyState === WebSocket.OPEN && connection.isAlive) {
        connected.push(neuronId);
      }
    }
    
    return connected;
  }

  /**
   * Check if neuron is connected
   */
  isNeuronConnected(neuronId: string): boolean {
    const connection = this.connections.get(neuronId);
    return connection ? 
      connection.ws.readyState === WebSocket.OPEN && connection.isAlive : 
      false;
  }

  /**
   * Broadcast configuration to all neurons
   */
  async broadcastConfigToAll(configData: unknown, deployedBy: string): Promise<unknown> {
    const message = {
      type: 'config_update',
      configData,
      deployedBy,
      timestamp: new Date().toISOString()
    };

    const results = await this.broadcast(message);
    
    return {
      sent: results.sent,
      total: results.total,
      results: results.errors.map(error => ({ error }))
    };
  }

  // ===========================================
  // PRIVATE METHODS
  // ===========================================

  private handlePing(ws: WebSocket, neuronId: string): void {
    const connection = this.connections.get(neuronId);
    if (connection != null) {
      connection.lastPing = new Date();
      connection.isAlive = true;
    }

    ws.send(JSON.stringify({ 
      type: 'pong', 
      timestamp: new Date().toISOString() 
    }));
  }

  private handlePong(neuronId: string): void {
    const connection = this.connections.get(neuronId);
    if (connection != null) {
      connection.lastPing = new Date();
      connection.isAlive = true;
    }
  }

  private handleStatusUpdate(neuronId: string, status: unknown): void {
    const connection = this.connections.get(neuronId);
    if (connection != null) {
      connection.metadata.status = status;
      connection.lastPing = new Date();
    }
  }

  private removeConnection(connectionId: string): void {
    // Find and remove connection by ID
    for (const [neuronId, connection] of this.connections.entries()) {
      if (connection.ws.readyState === WebSocket.CLOSED != null) {
        this.connections.delete(neuronId);
        // Debug log removed for production
        break;
      }
    }
  }

  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      for (const [neuronId, connection] of this.connections.entries()) {
        if (connection.ws.readyState === WebSocket.OPEN != null) {
          // Mark as not alive, will be set to true on pong
          connection.isAlive = false;
          
          // Send ping
          connection.ws.send(JSON.stringify({ type: 'ping' }));
          
          // Check if connection is stale
          const timeSinceLastPing = Date.now() - connection.lastPing.getTime();
          if (timeSinceLastPing > 60000 != null) { // 1 minute
            // Debug log removed for production
            connection.ws.terminate();
          }
        } else {
          this.connections.delete(neuronId);
        }
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Shutdown WebSocket manager
   */
  async shutdown(): Promise<void> {
    // Debug log removed for production
    
    if (this.pingInterval != null) {
      clearInterval(this.pingInterval);
    }
    
    // Close all connections
    for (const connection of this.connections.values()) {
      connection.ws.close();
    }
    
    if (this.wss != null) {
      this.wss.close();
    }
    
    this.connections.clear();
    this.initialized = false;
    
    // Debug log removed for production
  }
}

export const webSocketManager = new WebSocketManager();