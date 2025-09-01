import { errorCodes } from "fastify";
import jwt from "jsonwebtoken";

//validate if the user is an admin
export async function validateAdmin(request, reply) {
  const authHeader = request.headers['authorization'];
  if (!authHeader) {
    return reply.code(401).send({
                error : "Access Denied",
                message: "Missing headers in authorization",
                success: false,
                statusCode: 401,
                errorAt : new Date()
      });
  }

  const token = authHeader.split(' ')[1];
  try {
    const verified = jwt.verify(token, process.env.JWT_ADMIN_SECRET);
    request.user = verified;
  } catch (error) {
    return reply.code(403).send({
                error : 'User has no admin access',
                message: error.message,
                success: false,
                statusCode: 403,
                errorAt : new Date()
      });
  }
}


//validate if a valid user
export async function validateUser(request, reply) {
  const authHeader = request.headers['authorization'];
  if (!authHeader) {
    return reply.code(401).send({
                error : "Access Denied",
                message: "Missing headers in authorization",
                success: false,
                statusCode: 401,
                errorAt : new Date()
      });
  }

  const token = authHeader.split(' ')[1];
  try {
    const verified = jwt.verify(token, process.env.JWT_USER_SECRET);
    request.user = verified;
  } catch (error) {
    return reply.code(403).send({
                error : 'User has no access',
                message: error.message,
                success: false,
                statusCode: 403,
                errorAt : new Date()
      });
  }
}

//both admins and users can access
export const validateAnyUser = async (request, reply) => {
  try {
    const authHeader = request.headers['authorization'];
    if (!authHeader) {
      return reply.code(401).send({
                error : "Access Denied",
                message: "Missing headers in authorization",
                success: false,
                statusCode: 401,
                errorAt : new Date()
      });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return reply.code(401).send({ error: 'Token missing' });
    }

    let decoded;
    try {
      // Try verifying with admin secret
      decoded = jwt.verify(token, process.env.JWT_ADMIN_SECRET);
      request.user = { ...decoded, role: 'admin' };
    } catch (adminErr) {
      try {
        // Try verifying with user secret
        decoded = jwt.verify(token, process.env.JWT_USER_SECRET);
        request.user = { ...decoded, role: 'user' };
      } catch (userErr) {
       return reply.code(403).send({
                error : 'Invalid or expired token',
                message: userErr.message,
                success: false,
                statusCode: 403,
                errorAt : new Date()
      });
      }
    }

  } catch (error) {
    return reply.code(500).send({
                error : 'Authentication error',
                message: error.message,
                success: false,
                statusCode: 500,
                errorAt : new Date()
      });
  }
};
