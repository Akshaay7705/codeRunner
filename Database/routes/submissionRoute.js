import { validateAdmin, validateAnyUser, validateUser } from "../middleware/authValidator.js";
import { v4 as uuidv4 } from 'uuid';
import Problem from "../models/Problem.js";
import Submission from "../models/Submisson.js";

export default async function SubmissionRoutes(fastify, options){

    fastify.post('/addSubmission', {
        preHandler : validateUser,
        handler : async (request, reply) => {

            try {
                const { problemID, language, code, } = request.body;
                const user = request.user;
                const userId = user.id;
                const problem = await Problem.findOne({problemID});
                
                if (!problem) {
                    return reply.code(404).send({
                        error: "Not found",
                        message : "Invalid problem id",
                        statusCode: 404,
                        success: false,
                        errorAt : new Date()
                });
                }
                const submissionId = uuidv4().replace(/-/g, '').slice(0, 16);
                const submissions = new Submission({
                    userId,
                    problemID,
                    submissionId,
                    language,
                    code
                });

                submissions.save();

                const subObj = submissions.toObject();
                delete subObj.createdAt;
                delete subObj._id;

                return reply.code(200).send({
                    message: "Submission added successfully",
                    data: subObj,
                    success: true,
                    statusCode: 200,
                    updatedAt: new Date()
      });

                
            } catch (error) {
                return reply.code(500).send({
                    error: "Internal server error",
                    message : error.message,
                    statusCode: 500,
                    success: false,
                    errorAt : new Date()
                });
            }
        }
    });

    fastify.get('/getAllSubmissions', {
  preHandler: validateUser,
  handler: async (request, reply) => {
        try {
        const userId = request.user.id;
        const submissions = await Submission.find({ userId }, '-_id -__v -createdAt');

        return reply.code(200).send({
            message: "Submissions fetched successfully",
            data: submissions,
            success: true,
            statusCode: 200,
            fetchedAt: new Date()
        });
        } catch (error) {
        return reply.code(500).send({
            error: "Internal server error",
            message: error.message,
            success: false,
            statusCode: 500
        });
        }
    }
    });

    fastify.get('/getSubmission', {
        preHandler: validateUser,
        handler: async (request, reply) => {
            try {
            const { submissionId } = request.body;
            const userId = request.user.id;

            const submission = await Submission.findOne({ submissionId, userId }, '-_id -__v -createdAt');
            if (!submission) {
                return reply.code(404).send({
                message: "Submission not found",
                success: false,
                statusCode: 404
                });
            }

            return reply.code(200).send({
                message: "Submission fetched successfully",
                data: submission,
                success: true,
                statusCode: 200
            });
            } catch (error) {
            return reply.code(500).send({
                error: "Internal server error",
                message: error.message,
                success: false,
                statusCode: 500
            });
            }
        }
        });


        fastify.patch('/updateSubmission', {
            preHandler: validateUser,
            handler: async (request, reply) => {
                try {
                const {submissionId, status,testResults, executionTime, memoryUsed } = request.body;
                const userId = request.user.id;

                const submission = await Submission.findOneAndUpdate(
                    { submissionId, userId },
                    { $set: { status,testResults, executionTime, memoryUsed } },
                    { new: true, projection: { _id: 0, __v: 0, createdAt: 0 } }
                );

                if (!submission) {
                    return reply.code(404).send({
                    message: "Submission not found or unauthorized",
                    success: false,
                    statusCode: 404
                    });
                }

                return reply.code(200).send({
                    message: "Submission updated successfully",
                    data: submission,
                    success: true,
                    statusCode: 200,
                    updatedAt: new Date()
                });
                } catch (error) {
                return reply.code(500).send({
                    error: "Internal server error",
                    message: error.message,
                    success: false,
                    statusCode: 500
                });
                }
            }
            });


}