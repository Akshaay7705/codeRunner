import axios from "axios";
import fs from "fs";
import path from "path";
export default async function ClientRoutes(fastify, options) {
    fastify.post("/getCodeSubmission", {
        handler : async (request, reply) => {
            try {
                const { problemID, language, code } = request.body;
                if(!problemID || !language || !code){
                    return reply.code(404).send({
                        error : "not found",
                        statusCode : 404,
                        success : false,
                        message : "All the fields should be filled",
                        errorAt : new Date(),
                    });
                }

                
                const AdminRES = await axios.post(process.env.admin_api + '/get-formatted-code', { problemID, language, code });
               
                return reply.code(200).send({
                    data : AdminRES.data.output,
                    statusCode : 200,
                    success : true
                });
                
            } catch (error) {
                return reply.code(400).send({
                    error : "Could not get the submitted code",
                    msg : error,
                    statusCode : 400,
                    success : false
                })
            }
            
        }
    })
}