import Fastify from 'fastify';
import 'dotenv/config';
import mongoose from 'mongoose';
import ProblemRoutes from './routes/problemRoutes.js';
import AuthRoutes from './routes/authRoute.js';
import SubmissionRoutes from './routes/submissionRoute.js';
import fastifySensible from '@fastify/sensible';

const fastify = Fastify({ logger: true });
const PORT = process.env.PORT || 3001;

let isDbConnected = false;

await fastify.register(fastifySensible);

fastify.setErrorHandler((error, request, reply) => {
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    success: false,
    error: error.message,
    statusCode
  });
});

fastify.addHook('onRequest', async (request, reply) => {
  if (!isDbConnected && request.url !== '/api/health') {
    throw fastify.httpErrors.serviceUnavailable('Custom: Database not connected');
  }
});

fastify.get("/", (req, res) => {
  res.send("Database services are running...");
});

fastify.get("/api/health", (req, res) => {
  res.send({
    service: "db-service",
    dbConnected: isDbConnected,
    status: isDbConnected ? "ok" : "error",
  });
});

async function connectWithRetry() {
  const MAX_RETRIES = 5;
  let retries = 0;

  console.log("Starting db connection....");
  
  while (retries < MAX_RETRIES) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      isDbConnected = true;
      console.log("✅ Connected to MongoDB");
      return;
    } catch (err) {
      retries++;
      console.log(`❌ MongoDB connection failed (attempt ${retries}). Retrying in 2s...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.error("❌ Could not connect to MongoDB after several attempts");
}

(async () => {
  try {
    await connectWithRetry(); // FIXED: Await this

    // Register DB-dependent routes only if connected
    if (isDbConnected) {
      fastify.register(ProblemRoutes, { prefix: '/api' });
      fastify.register(AuthRoutes, { prefix: '/api/auth' });
      fastify.register(SubmissionRoutes, { prefix: '/api' });
      await fastify.listen({ port: PORT });
      console.log(`🚀 Server listening on port ${PORT}`);
    }


  } catch (err) {
    console.error("❌ Error starting server:", err.message);
    process.exit(1);
  }
})();
