export default async function AdminRoutes(fastify, options) {
    fastify.get("/getAdmin", {
        handler : async (request, reply) => {
            reply.send({"data" : "Hello"});
        }
    })
}