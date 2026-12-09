import { SubscribeMessage, WebSocketGateway, OnGatewayConnection, OnGatewayDisconnect, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RedisAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { Injectable } from '@nestjs/common';

/**
 * Real‑time gateway using Socket.io v4 with a Redis adapter for horizontal scaling.
 * Clients join a room named after their tenant ID to receive tenant‑scoped events.
 */
@Injectable()
@WebSocketGateway({ namespace: '/realtime', cors: true })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private server: Server;

  constructor() {
    const pubClient = createClient({ url: process.env.REDIS_URL });
    const subClient = pubClient.duplicate();
    Promise.all([pubClient.connect(), subClient.connect()]).then(() => {
      this.adapter = RedisAdapter(pubClient, subClient);
    });
  }

  afterInit(server: Server) {
    this.server = server;
    // @ts-ignore – adapter is set after Redis connection resolves
    this.server.adapter = this.adapter;
  }

  handleConnection(client: Socket, ...args: any[]) {
    const tenantId = client.handshake.query.tenantId as string;
    if (tenantId) {
      client.join(`tenant_${tenantId}`);
    }
  }

  handleDisconnect(client: Socket) {
    client.leaveAll();
  }

  // Example event to broadcast to tenant room
  @SubscribeMessage('notify')
  async handleNotify(@MessageBody() data: any, @ConnectedSocket() client: Socket) {
    const tenantId = client.handshake.query.tenantId as string;
    this.server.to(`tenant_${tenantId}`).emit('notification', data);
  }

  private adapter: any;
}
