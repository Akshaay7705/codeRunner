import { validateAdmin, validateAnyUser } from "../middleware/authValidator.js";
import { v4 as uuidv4 } from 'uuid';
import Problem from "../models/Problem.js";


export default async function ProblemRoutes(fastify, options) {
  fastify.post('/addProblem', {
    preHandler: validateAdmin,
    handler: async (request, reply) => {
       const { title, description, difficulty, tags, languageStubs, userStubs, testCases } = request.body;

       try {

            if (!title || !description || !difficulty || tags.length == 0 || !languageStubs || !userStubs || testCases.length == 0) {
          return reply.code(400).send({
                error : "Problem cannot be adde",
                message: "Missing fields in the request body",
                success: false,
                statusCode: 400,
                errorAt : new Date()
      });
       }

            const user = request.user;
            const createdBy = user.id;
            
            const problemID = uuidv4().replace(/-/g, '').slice(0, 16);
            const problem = await new Problem({
                title, 
                problemID,
                description,
                difficulty,
                tags,
                languageStubs,
                userStubs,
                testCases,
                createdBy
            });

            problem.save();

            const problemObj = problem.toObject();
            delete problemObj._id;
            delete problemObj.createdBy;
            delete problemObj.createdAt;

            return reply.code(500).send({
                "message" : "Problem added successfully", 
                "data" : problemObj,
                "success" : true,
                "statusCode" : 200,
                "addedAT": new Date()
            });

       }catch(err){
          return reply.code(401).send({
            "error" : "Problem cannot be added", 
            "message" : err.message,
            "success" : false,
            "statusCode" : 401,
            "errorAT": new Date()
        });
       }
    }
  });

  fastify.put("/updateProblem", {
      preHandler : validateAdmin,
      handler : async (request, reply) => {
          const { problemID , updateData } = request.body;

    if (!problemID || !updateData) {
      return reply.code(400).send({
        error : "Problem cannot be updated",
        message: "Missing problemId or updateData in request body",
        success: false,
        statusCode: 400,
        errorAt : new Date()
      });
    }

    try {
      const updatedProblem = await Problem.findOneAndUpdate(
        { problemID },              // match by problemId
        { $set: updateData },       // fields to update
        { new: true }               // return updated document
      );

      if (!updatedProblem) {
        return reply.code(404).send({
          error : "Problem cannot be updated",
          message: "Problem not found or invalid problemId",
          success: false,
          statusCode: 404,
          errorAT : new Date()
        });
      }

      // Convert to plain object and strip sensitive fields
      const problemObj = updatedProblem.toObject();
      delete problemObj._id;
      delete problemObj.createdBy;
      delete problemObj.createdAt;
      delete problemObj.__v;

      return reply.code(200).send({
        message: "Problem updated successfully",
        data: problemObj,
        success: true,
        statusCode: 200,
        updatedAt: new Date()
      });

    } catch (error) {
      console.error(error);
      return reply.code(500).send({
        message: "Internal server error",
        error: error.message,
        success: false,
        statusCode: 500,
        errorAT : new Date()
      });
    }
    }
  });

      fastify.delete("/deleteProblem", {
        preHandler: validateAdmin,
        handler: async (request, reply) => {
            try {
            const { problemID } = request.body;

            if (!problemID) {
            return reply.code(400).send({
                error : "Problem cannot be deleted",
                message: "Missing problemId in request body",
                success: false,
                statusCode: 400,
                errorAt : new Date()
            });
            }
            const deletedProblem = await Problem.findOneAndDelete({ problemID });

            if (!deletedProblem) {
                return reply.code(404).send({
                error : "Problem cannot be deleted",
                message: "Problem not found",
                success: false,
                statusCode: 404,
                errorAt : new Date()
                });
            }

            return reply.code(200).send({
                message: "Problem deleted successfully",
                data: problemID ,
                success: true,
                statusCode: 200,
                deletedAt: new Date()
            });

            } catch (error) {
            return reply.code(500).send({
                message: "Internal server error",
                error: error.message,
                success: false,
                statusCode: 500,
                errorAt : new Date(),
            });
            }
        }
        });

        fastify.get("/getProblem", {
            preHandler: validateAnyUser,
            handler : async (request, reply) => {
                
                try {
                    const problem = await Problem.find().select('-_id -createdBy -createdAt -__v');
                    return reply.code(200).send({
                        message: "Problem retrived successfully",
                        data: problem ,
                        success: true,
                        statusCode: 200,
                        getAt: new Date()
                    });
                } catch (err) {
                    return reply.code(500).send({
                        message: "Internal server error",
                        error: err.message,
                        success: false,
                        statusCode: 500,
                        errorAt : new Date(),
            });
                }
            }
        });

        fastify.post("/getProblem", {
          handler: async (request, reply) => {
            try {
              const { problemID } = request.body;

              const problem = await Problem.findOne({ problemID }).select('-_id -createdBy -createdAt -__v');

              if (!problem) {
                return reply.code(404).send({
                  message: "Problem not found",
                  success: false,
                  statusCode: 404,
                  errorAt: new Date()
                });
              }

              return reply.code(200).send({
                message: "Problem retrieved successfully",
                data: problem,
                success: true,
                statusCode: 200,
                getAt: new Date()
              });
            } catch (err) {
              return reply.code(500).send({
                message: "Internal server error",
                error: err.message,
                success: false,
                statusCode: 500,
                errorAt: new Date()
              });
            }
          }
        });
}
