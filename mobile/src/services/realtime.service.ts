import { getAuthToken, API_CONFIG } from '../config/api.config';

type EventCallback = (event: any) => void;

class MobileRealtimeService {
  private socket: WebSocket | null = null;
  private listeners: Map<string, Set<EventCallback>> = new Map();
  private reconnectTimer: any = null;
  private heartbeatTimer: any = null;

  connect() {
    const token = getAuthToken();
    if (!token) return;

    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const isSecure = API_CONFIG.BASE_URL.startsWith('https');
    const protocol = isSecure ? 'wss' : 'ws';
    const host = API_CONFIG.BASE_URL.replace(/^https?:\/\//, '').replace(/\/api\/v1\/?$/, '');
    const wsUrl = `${protocol}://${host}/ws/v1?token=${encodeURIComponent(token)}`;

    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.startHeartbeat();
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.event && this.listeners.has(data.event)) {
            this.listeners.get(data.event)!.forEach((cb) => cb(data.payload));
          }
        } catch (_) {}
      };

      this.socket.onclose = () => {
        this.stopHeartbeat();
        this.reconnectTimer = setTimeout(() => this.connect(), 4000);
      };

      this.socket.onerror = () => {
        if (this.socket) this.socket.close();
      };
    } catch (_) {}
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send(JSON.stringify({ event: 'HEARTBEAT' }));
      }
    }, 30000);
  }

  private stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
  }

  on(eventName: string, callback: EventCallback) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(callback);

    return () => {
      if (this.listeners.has(eventName)) {
        this.listeners.get(eventName)!.delete(callback);
      }
    };
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const realtimeService = new MobileRealtimeService();
