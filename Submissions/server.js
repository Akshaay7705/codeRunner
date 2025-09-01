import Fastify from "fastify";
import 'dotenv/config';
import AdminRoutes from "./routes/adminRoute.js";
import ClientRoutes from "./routes/clientRoute.js";


const fastify = Fastify({ logger: true });
const PORT = process.env.PORT;

fastify.get("/", (request, reply) => {
    reply.send("Hii");
})

//register
fastify.register(AdminRoutes, {prefix : '/api'});
fastify.register(ClientRoutes, { prefix : '/api'});

//Listen to port
fastify.listen({port : PORT}, ()=>{
    console.log(`Listening to port ${PORT}`);
    
})