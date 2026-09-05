import { useEffect, useRef, useState, useCallback } from 'react';
import { ApiClient } from '../services/api.client';

export type ConnectionState = 'CONNECTING' | 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED';

export interface RealtimeEvent {
  event: string;
  payload?: any;
  timestamp: string;
}

const MAX_RECONNECT_DELAY_MS = 30000;
const BASE_RECONNECT_DELAY_MS = 3000;

export function useRealtime(onEvent?: (event: RealtimeEvent) => void) {
  const [connectionState, setConnectionState] = useState<ConnectionState>('DISCONNECTED');
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectAttemptRef = useRef<number>(0);
  const messageQueueRef = useRef<RealtimeEvent[]>([]);
  const onEventRef = useRef(onEvent);

  // Keep callback ref current without re-triggering effect
  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  const flushMessageQueue = useCallback(() => {
    const queue = messageQueueRef.current;
    if (queue.length > 0 && onEventRef.current) {
      queue.forEach((evt) => onEventRef.current?.(evt));
      messageQueueRef.current = [];
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    function connect() {
      const token = ApiClient.getToken();
      if (!token) {
        if (isMounted) setConnectionState('DISCONNECTED');
        reconnectTimeoutRef.current = setTimeout(connect, 2000);
        return;
      }

      if (isMounted) {
        setConnectionState(reconnectAttemptRef.current > 0 ? 'RECONNECTING' : 'CONNECTING');
      }

      const wsUrl = `ws://localhost:5000/ws/v1?token=${encodeURIComponent(token)}`;
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        if (isMounted) {
          setConnectionState('CONNECTED');
          reconnectAttemptRef.current = 0; // Reset backoff on successful connect
          flushMessageQueue();
        }
      };

      ws.onmessage = (messageEvent) => {
        try {
          const data: RealtimeEvent = JSON.parse(messageEvent.data);
          if (onEventRef.current) {
            onEventRef.current(data);
          } else {
            // Queue messages if no handler is attached yet
            messageQueueRef.current.push(data);
          }
        } catch {
          // Silently ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (isMounted) {
          setConnectionState('RECONNECTING');
          // Exponential backoff: 3s → 6s → 12s → 24s → cap at 30s
          const delay = Math.min(
            BASE_RECONNECT_DELAY_MS * Math.pow(2, reconnectAttemptRef.current),
            MAX_RECONNECT_DELAY_MS
          );
          reconnectAttemptRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    }

    connect();

    // Heartbeat every 30s to keep connection alive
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
  }, [flushMessageQueue]);

  // Convenience booleans derived from connectionState
  const isConnected = connectionState === 'CONNECTED';
  const isReconnecting = connectionState === 'RECONNECTING';

  return { connectionState, isConnected, isReconnecting };
}
