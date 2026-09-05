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

      const wsUrl = `ws://localhost:5000/ws/v1?token=${encodeURIComponent(token)}`;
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
