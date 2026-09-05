require('dotenv').config();
const fastify = require('fastify')({
  logger: false, // We use our custom structured logger below
  bodyLimit: 10485760, // 10MB limit for secure profile photograph uploads
});
const cors = require('@fastify/cors');
const fastifyCookie = require('@fastify/cookie');
const fastifyWebsocket = require('@fastify/websocket');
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

// System Health Check Endpoint
fastify.get('/api/v1/health', async () => {
  return {
    status: 'HEALTHY',
    service: 'NIRIKSHAN Backend API Gateway & Real-Time Engine',
    database: 'MongoDB Atlas Cloud',
    branding: 'Powered by Team Square',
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
    console.log(`Branding: Powered by Team Square`);
    console.log(`======================================================\n`);
  } catch (err) {
    console.error('Server failed to start:', err);
    process.exit(1);
  }
};

start();
