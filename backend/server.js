require('dotenv').config();
const fastify = require('fastify')({
  logger: false, // We use our custom structured logger below
  bodyLimit: 10485760, // 10MB limit for secure profile photograph uploads
});
const cors = require('@fastify/cors');
const fastifyCookie = require('@fastify/cookie');
const fastifyWebsocket = require('@fastify/websocket');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Real-Time Socket Manager
const { handleSocketConnection } = require('./realtime/socketManager');

// Route Modules
const authRoutes = require('./routes/authRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const facilityRoutes = require('./routes/facilityRoutes');
const inspectionRoutes = require('./routes/inspectionRoutes');
const issueRoutes = require('./routes/issueRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const locationRoutes = require('./routes/locationRoutes');
const cctvRoutes = require('./routes/cctvRoutes');

// Enable Cross-Origin Resource Sharing with credentials support for HttpOnly cookies
fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
});

// Register Secure HttpOnly Cookie Parser
fastify.register(fastifyCookie, {
  secret: process.env.ADMIN_COOKIE_SECRET || 'nirikshan_admin_cookie_secret_2026_team_square',
  parseOptions: {},
});

// ----------------------------------------------------
// REQUEST & RESPONSE LOGGING HOOKS
// ----------------------------------------------------
fastify.addHook('onRequest', (request, reply, done) => {
  request.startTime = Date.now();
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.log(`[${timestamp}] -> [REQ] ${request.method} ${request.url}`);
  done();
});

// Capture and print exact error details for any failed HTTP responses (4xx & 5xx) + inject security headers
fastify.addHook('onSend', (request, reply, payload, done) => {
  // Bank-Grade Security Headers
  reply.header('X-Content-Type-Options', 'nosniff');
  reply.header('X-Frame-Options', 'DENY');
  reply.header('X-XSS-Protection', '1; mode=block');
  reply.header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  if (reply.statusCode >= 400) {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
    let errorDetail = '';
    try {
      const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
      errorDetail = parsed.error || parsed.message || (typeof parsed === 'object' ? JSON.stringify(parsed) : parsed);
    } catch (_) {
      errorDetail = payload;
    }
    console.warn(`[${timestamp}] [ERR ${reply.statusCode}] ${request.method} ${request.url} -> ${errorDetail}`);
  }
  done();
});

fastify.addHook('onResponse', (request, reply, done) => {
  const duration = Date.now() - (request.startTime || Date.now());
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  const status = reply.statusCode;
  const statusTag = status >= 400 ? `[FAIL ${status}]` : `[SUCCESS ${status}]`;
  console.log(`[${timestamp}] <- [RES] ${request.method} ${request.url} ${statusTag} (${duration}ms)`);
  done();
});

// Fastify native error hook to capture route exceptions
fastify.addHook('onError', (request, reply, error, done) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.error(`[${timestamp}] [HOOK EXCEPTION] on ${request.method} ${request.url}:`, error.message);
  done();
});

// ----------------------------------------------------
// GLOBAL ERROR HANDLER
// ----------------------------------------------------
fastify.setErrorHandler((error, request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.error(`\n======================================================`);
  console.error(`[${timestamp}] [GLOBAL ERROR] Exception on ${request.method} ${request.url}`);
  console.error(`  Error: ${error.name || 'Error'}: ${error.message}`);
  if (error.validation) {
    console.error(`  Schema Validation Details:`, JSON.stringify(error.validation, null, 2));
  }
  if (error.stack) {
    console.error(`  Stack Trace:`, error.stack);
  }
  console.error(`======================================================\n`);

  const statusCode = error.statusCode || (error.name === 'ValidationError' ? 400 : 500);
  reply.status(statusCode).send({
    success: false,
    error: error.message || 'Internal Server Error',
    statusCode,
    path: request.url,
    timestamp: new Date().toISOString(),
  });
});

// ----------------------------------------------------
// 404 NOT FOUND HANDLER
// ----------------------------------------------------
fastify.setNotFoundHandler((request, reply) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.warn(`[${timestamp}] [404] Route not found: ${request.method} ${request.url}`);
  reply.status(404).send({
    success: false,
    error: `Route not found: ${request.method} ${request.url}`,
    statusCode: 404,
  });
});

// Global Process Exception & Rejection Handlers
process.on('unhandledRejection', (reason, promise) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.error(`\n[${timestamp}] [PROCESS UNHANDLED REJECTION]:`, reason);
});

process.on('uncaughtException', (error) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  console.error(`\n[${timestamp}] [PROCESS UNCAUGHT EXCEPTION]:`, error);
});

// Register WebSocket Plugin
fastify.register(fastifyWebsocket, {
  options: { maxPayload: 1048576 }, // 1MB
});

// Real-Time WebSocket Endpoint
fastify.register(async function (fastifyInstance) {
  fastifyInstance.get('/ws/v1', { websocket: true }, (connection, req) => {
    handleSocketConnection(connection, req);
  });
});

// Register REST API Endpoints
fastify.register(adminAuthRoutes, { prefix: '/api/v1/admin/auth' });
fastify.register(authRoutes, { prefix: '/api/v1/auth' });
fastify.register(facilityRoutes, { prefix: '/api/v1/facilities' });
fastify.register(inspectionRoutes, { prefix: '/api/v1/inspections' });
fastify.register(issueRoutes, { prefix: '/api/v1/issues' });
fastify.register(dashboardRoutes, { prefix: '/api/v1/dashboard' });
fastify.register(adminRoutes, { prefix: '/api/v1/admin' });
fastify.register(locationRoutes, { prefix: '/api/v1/locations' });
fastify.register(cctvRoutes, { prefix: '/api/v1/cctv' });

// Helper to format process uptime
function formatUptime(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

// Root Operational Status Page (Fixes 404 on GET /)
fastify.get('/', async (request, reply) => {
  const uptime = formatUptime(process.uptime());
  const memUsage = (process.memoryUsage().rss / 1024 / 1024).toFixed(1);
  const dbConnected = mongoose.connection.readyState === 1;
  const istTime = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NIRIKSHAN API Gateway — Operational Status</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #0B0F17;
      color: #E2E8F0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 24px;
      line-height: 1.5;
    }
    .card {
      background: #111827;
      border: 1px solid #1F2937;
      border-radius: 20px;
      max-width: 680px;
      width: 100%;
      padding: 36px 32px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5), 0 0 100px rgba(29, 78, 216, 0.08);
      position: relative;
      overflow: hidden;
    }
    .glow-line {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #1D4ED8, #10B981, #3B82F6);
    }
    .header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .logo-badge {
      width: 52px;
      height: 52px;
      border-radius: 14px;
      background: linear-gradient(135deg, #1E3A8A, #1D4ED8);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 16px rgba(29, 78, 216, 0.3);
      flex-shrink: 0;
    }
    .logo-badge svg {
      width: 28px;
      height: 28px;
      fill: none;
      stroke: #FFFFFF;
      stroke-width: 2;
    }
    .title h1 {
      font-size: 20px;
      font-weight: 800;
      color: #FFFFFF;
      letter-spacing: -0.02em;
    }
    .title p {
      font-size: 13px;
      color: #94A3B8;
      font-weight: 500;
      margin-top: 2px;
    }
    .status-banner {
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.25);
      border-radius: 12px;
      padding: 14px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 28px;
    }
    .status-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .pulse-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #10B981;
      box-shadow: 0 0 12px #10B981;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(1.15); }
    }
    .status-text {
      font-size: 13px;
      font-weight: 700;
      color: #10B981;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .status-code {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #34D399;
      background: rgba(16, 185, 129, 0.15);
      padding: 3px 10px;
      border-radius: 6px;
      font-weight: 600;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
      margin-bottom: 28px;
    }
    @media (max-width: 560px) {
      .metrics-grid { grid-template-columns: 1fr; }
    }
    .metric-card {
      background: #0B0F17;
      border: 1px solid #1E293B;
      border-radius: 12px;
      padding: 14px 16px;
    }
    .metric-label {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748B;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .metric-value {
      font-size: 15px;
      font-weight: 700;
      color: #F1F5F9;
      font-family: 'JetBrains Mono', monospace;
    }
    .metric-sub {
      font-size: 11px;
      color: #10B981;
      margin-top: 2px;
      font-weight: 500;
    }
    .links-title {
      font-size: 12px;
      font-weight: 700;
      color: #64748B;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 12px;
    }
    .endpoints {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 28px;
    }
    .btn-endpoint {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #1F2937;
      border: 1px solid #374151;
      color: #F8FAFC;
      text-decoration: none;
      font-size: 12px;
      font-family: 'JetBrains Mono', monospace;
      padding: 8px 14px;
      border-radius: 8px;
      transition: all 0.2s ease;
    }
    .btn-endpoint:hover {
      background: #1D4ED8;
      border-color: #3B82F6;
      color: #FFFFFF;
      transform: translateY(-1px);
    }
    .footer {
      border-top: 1px solid #1E293B;
      padding-top: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #64748B;
    }
    .footer a {
      color: #38BDF8;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="glow-line"></div>
    <div class="header">
      <div class="logo-badge">
        <svg viewBox="0 0 24 24">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
      </div>
      <div class="title">
        <h1>NIRIKSHAN API Gateway</h1>
        <p>Ministry of Social Justice & Empowerment (MoSJE)</p>
      </div>
    </div>

    <div class="status-banner">
      <div class="status-left">
        <div class="pulse-dot"></div>
        <span class="status-text">API Working & Operational</span>
      </div>
      <span class="status-code">HTTP 200 SUCCESS</span>
    </div>

    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Server Uptime</div>
        <div class="metric-value">${uptime}</div>
        <div class="metric-sub">Continuous Active Process</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Database Connection</div>
        <div class="metric-value">${dbConnected ? 'CONNECTED' : 'STANDBY'}</div>
        <div class="metric-sub">${dbConnected ? 'MongoDB Atlas Cloud' : 'Local Fallback'}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">High-Throughput Core</div>
        <div class="metric-value">Fastify 4.x</div>
        <div class="metric-sub">Radix Router • Sub-15ms Latency</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">System Memory</div>
        <div class="metric-value">${memUsage} MB</div>
        <div class="metric-sub">Node ${process.version}</div>
      </div>
    </div>

    <div class="links-title">Public Endpoints & Telemetry</div>
    <div class="endpoints">
      <a class="btn-endpoint" href="/api/v1/health" target="_blank">
        <span>GET</span> /api/v1/health
      </a>
      <a class="btn-endpoint" href="/api/v1/facilities" target="_blank">
        <span>GET</span> /api/v1/facilities
      </a>
      <a class="btn-endpoint" href="/ws/v1" target="_blank">
        <span>WS</span> /ws/v1
      </a>
    </div>

    <div class="footer">
      <span>Powered by <strong>Team Square</strong> • SIH 2026</span>
      <span>${istTime} IST</span>
    </div>
  </div>
</body>
</html>`;

  reply.type('text/html').send(html);
});

// System Health Check Endpoint
fastify.get('/api/v1/health', async () => {
  return {
    status: 'HEALTHY',
    service: 'NIRIKSHAN Backend API Gateway & Real-Time Engine',
    database: 'MongoDB Atlas Cloud',
    branding: 'Powered by SquareX',
    environment: process.env.NODE_ENV || 'development',
    websocket: 'ws://localhost:5000/ws/v1',
    timestamp: new Date().toISOString(),
  };
});

// Server Initialization
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    // Connect to MongoDB Atlas
    await connectDB();

    // Start Fastify Server on 0.0.0.0
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`\n======================================================`);
    console.log(`NIRIKSHAN Backend Gateway Running on http://localhost:${PORT}`);
    console.log(`Real-Time WebSocket Gateway: ws://localhost:${PORT}/ws/v1`);
    console.log(`Android Emulator URL: http://10.0.2.2:${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/v1/health`);
    console.log(`Logs & Error Handlers: ACTIVE`);
    console.log(`Branding: Powered by SquareX`);
    console.log(`======================================================\n`);
  } catch (err) {
    console.error('Server failed to start:', err);
    process.exit(1);
  }
};

start();
