import { useEffect, useRef, useState } from 'react';
import { ApiClient } from '../services/api.client';

export interface RealtimeEvent {
  event: string;
  payload?: any;
  timestamp: string;
}

export function useRealtime(onEvent?: (event: RealtimeEvent) => void) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);

  useEffect(() => {
    let isMounted = true;

    function connect() {
      const token = ApiClient.getToken();
      if (!token) {
        // Retry connection once token is available
        reconnectTimeoutRef.current = setTimeout(connect, 2000);
        return;
      }

      const configuredWsUrl = import.meta.env.VITE_WS_URL;
      let wsBase = configuredWsUrl;
      if (!wsBase) {
        const apiBase = import.meta.env.VITE_API_BASE_URL || 'https://sih-yz1x.onrender.com/api/v1';
        const protocol = apiBase.startsWith('https') ? 'wss' : 'ws';
        const host = apiBase.replace(/^https?:\/\//, '').replace(/\/api\/v1\/?$/, '');
        wsBase = `${protocol}://${host}/ws/v1`;
      }
      const wsUrl = `${wsBase}?token=${encodeURIComponent(token)}`;
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isMounted) setIsConnected(true);
      };

      ws.onmessage = (messageEvent) => {
        try {
          const data: RealtimeEvent = JSON.parse(messageEvent.data);
          if (onEvent) onEvent(data);
        } catch (_) {}
      };

      ws.onclose = () => {
        if (isMounted) {
          setIsConnected(false);
          // Auto reconnect after 3 seconds
          reconnectTimeoutRef.current = setTimeout(connect, 3000);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    // Heartbeat every 30s
    const heartbeatInterval = setInterval(() => {
      if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ event: 'HEARTBEAT' }));
      }
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(heartbeatInterval);
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (socketRef.current) socketRef.current.close();
    };
  }, []);

  return { isConnected };
}
