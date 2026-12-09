import { io, Socket } from 'socket.io-client';

interface SocketOptions {
  tenantId: string;
  token?: string;
}

let socket: Socket | null = null;

export function initSocket({ tenantId, token }: SocketOptions): Socket {
  if (socket) return socket;
  const query: Record<string, string> = { tenantId };
  if (token) query.token = token;
  socket = io(process.env.NEXT_PUBLIC_SOCKET_URL ?? '/', {
    path: '/socket.io',
    transports: ['websocket'],
    reconnection: true,
    query,
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connect error:', err);
  });

  return socket;
}

export function getSocket(): Socket {
  if (!socket) {
    throw new Error('Socket not initialized. Call initSocket first.');
  }
  return socket;
}

export function joinTenantRoom(tenantId: string): void {
  getSocket().emit('join', { tenantId });
}

export function leaveTenantRoom(tenantId: string): void {
  getSocket().emit('leave', { tenantId });
}
