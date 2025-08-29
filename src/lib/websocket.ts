type MessageHandler = (data: any) => void;

export const createWebSocket = (url: string) => {
  let socket: WebSocket | null = null;
  const messageHandlers = new Set<MessageHandler>();
  let reconnectAttempts = 0;
  const maxReconnectAttempts = 5;
  let reconnectTimeout: NodeJS.Timeout;

  const connect = (): Promise<WebSocket> => {
    return new Promise((resolve, reject) => {
      if (socket) {
        socket.close();
      }

      socket = new WebSocket(url);

      socket.onopen = () => {
        console.log('WebSocket connected');
        reconnectAttempts = 0;
        resolve(socket as WebSocket);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          messageHandlers.forEach(handler => handler(data));
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      socket.onerror = (error) => {
        console.error('WebSocket error:', error);
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnect();
        } else {
          reject(new Error('Max reconnection attempts reached'));
        }
      };

      socket.onclose = () => {
        console.log('WebSocket disconnected');
        if (reconnectAttempts < maxReconnectAttempts) {
          reconnect();
        }
      };
    });
  };

  const reconnect = () => {
    reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, reconnectAttempts), 30000);
    
    clearTimeout(reconnectTimeout);
    reconnectTimeout = setTimeout(() => {
      console.log(`Attempting to reconnect (${reconnectAttempts}/${maxReconnectAttempts})...`);
      connect().catch(console.error);
    }, delay);
  };

  const send = (data: any) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data));
      return true;
    }
    return false;
  };

  const onMessage = (handler: MessageHandler) => {
    messageHandlers.add(handler);
    return () => messageHandlers.delete(handler);
  };

  const close = () => {
    if (socket) {
      socket.close();
      socket = null;
    }
    clearTimeout(reconnectTimeout);
    messageHandlers.clear();
  };

  return {
    connect,
    send,
    onMessage,
    close,
    get isConnected() {
      return socket?.readyState === WebSocket.OPEN;
    },
  };
};

export type WebSocketClient = ReturnType<typeof createWebSocket>;
