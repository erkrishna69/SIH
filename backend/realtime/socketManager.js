const jwt = require('jsonwebtoken');
const Officer = require('../models/officer.model');

/**
 * NIRIKSHAN - Real-Time WebSocket Room & Event Manager
 * File: backend/realtime/socketManager.js
 * Tracks active socket connections partitioned into admin rooms and individual officer channels.
 */

// Connection Registries
const adminSockets = new Set();
const officerSockets = new Map(); // officerId (string) -> Set of active WebSocket connections

/**
 * Verify JWT token and attach user identity to socket
 */
async function authenticateSocket(token) {
  try {
    if (!token) return null;
    const cleanToken = token.startsWith('Bearer ') ? token.slice(7) : token;
    const secret = process.env.JWT_SECRET || 'nirikshan_secure_jwt_token_key_2026_team_square_gov';
    const decoded = jwt.verify(cleanToken, secret);
    const officer = await Officer.findById(decoded.id).select('officerId name role jurisdictionZone isActive');
    if (!officer || !officer.isActive) return null;
    return officer;
  } catch (err) {
    return null;
  }
}

/**
 * Handle new WebSocket connection
 */
function handleSocketConnection(connection, request) {
  const socket = connection.socket;
  let currentOfficer = null;

  // Extract token from query params or protocols
  const url = new URL(request.url, 'http://localhost');
  const token = url.searchParams.get('token') || request.headers['sec-websocket-protocol'];

  authenticateSocket(token)
    .then(async (officer) => {
      if (!officer) {
        socket.send(JSON.stringify({ event: 'ERROR', message: 'Unauthorized WebSocket handshake.' }));
        socket.close(4001, 'Unauthorized');
        return;
      }

      currentOfficer = officer;
      const normalizedRole = officer.role === 'INSPECTOR' ? 'OFFICER' : officer.role;

      // Update presence to ONLINE
      await Officer.findByIdAndUpdate(officer._id, {
        connectionStatus: 'ONLINE',
        lastSeenAt: new Date(),
      });

      // Join relevant rooms
      if (normalizedRole === 'ADMIN' || normalizedRole === 'SUPERVISOR' || normalizedRole === 'SUPER_ADMIN') {
        adminSockets.add(socket);
      }

      // Every officer has their personal channel
      const oId = officer.officerId.toUpperCase();
      if (!officerSockets.has(oId)) {
        officerSockets.set(oId, new Set());
      }
      officerSockets.get(oId).add(socket);

      // Send connection acknowledgement
      socket.send(
        JSON.stringify({
          event: 'CONNECTED',
          message: 'Connected to NIRIKSHAN Real-Time Gateway.',
          officerId: oId,
          role: normalizedRole,
          timestamp: new Date().toISOString(),
        })
      );

      // Notify Admins about officer online status
      emitToAdmins('OFFICER_PRESENCE', {
        officerId: oId,
        name: officer.name,
        connectionStatus: 'ONLINE',
        lastSeenAt: new Date().toISOString(),
      });

      // Listen for incoming messages (Heartbeats, Ping)
      socket.on('message', async (message) => {
        try {
          const data = JSON.parse(message.toString());
          if (data.event === 'HEARTBEAT') {
            await Officer.findByIdAndUpdate(officer._id, {
              lastSeenAt: new Date(),
              connectionStatus: 'ONLINE',
            });
            socket.send(JSON.stringify({ event: 'HEARTBEAT_ACK', timestamp: new Date().toISOString() }));
          }
        } catch (_) {}
      });

      // Handle disconnection
      socket.on('close', async () => {
        if (adminSockets.has(socket)) {
          adminSockets.delete(socket);
        }
        if (officerSockets.has(oId)) {
          const set = officerSockets.get(oId);
          set.delete(socket);
          if (set.size === 0) {
            officerSockets.delete(oId);
            // Mark officer AWAY / OFFLINE
            await Officer.findByIdAndUpdate(officer._id, {
              connectionStatus: 'OFFLINE',
              lastSeenAt: new Date(),
            });
            emitToAdmins('OFFICER_PRESENCE', {
              officerId: oId,
              name: officer.name,
              connectionStatus: 'OFFLINE',
              lastSeenAt: new Date().toISOString(),
            });
          }
        }
      });
    })
    .catch(() => {
      socket.close(4000, 'Internal Authentication Failure');
    });
}

/**
 * Emit event to a specific field officer's mobile app
 */
function emitToOfficer(officerId, eventName, payload) {
  if (!officerId) return;
  const oId = officerId.toUpperCase();
  const connections = officerSockets.get(oId);
  if (connections && connections.size > 0) {
    const message = JSON.stringify({ event: eventName, payload, timestamp: new Date().toISOString() });
    for (const client of connections) {
      if (client.readyState === 1) { // 1 = OPEN
        client.send(message);
      }
    }
  }
}

/**
 * Emit event to all connected administrators and supervisors
 */
function emitToAdmins(eventName, payload) {
  const message = JSON.stringify({ event: eventName, payload, timestamp: new Date().toISOString() });
  for (const client of adminSockets) {
    if (client.readyState === 1) {
      client.send(message);
    }
  }
}

/**
 * Broadcast event to all connected sockets
 */
function broadcast(eventName, payload) {
  const message = JSON.stringify({ event: eventName, payload, timestamp: new Date().toISOString() });
  for (const client of adminSockets) {
    if (client.readyState === 1) client.send(message);
  }
  for (const set of officerSockets.values()) {
    for (const client of set) {
      if (client.readyState === 1) client.send(message);
    }
  }
}

module.exports = {
  handleSocketConnection,
  emitToOfficer,
  emitToAdmins,
  broadcast,
};
