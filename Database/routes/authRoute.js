import { v4 as uuidv4 } from 'uuid';
import  User  from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from "jsonwebtoken";


export default async function AuthRoutes(fastify, options) {
      fastify.post("/signup", {
         handler : async (request, reply) => {
            const uuid = uuidv4().replace(/-/g, '').slice(0, 8); 
            const { email, password, role = 'user' } = request.body;
            const username = email.split('@')[0] + uuid;
            if (!email || !password) {
                return reply.code(400).send({ error: "All fields are required" });
            }

            try {
                const existing = await User.findOne({ email });
                if (existing) {
                return reply.code(409).send({ error: "Email already registered" });
                }

                const salt = await bcrypt.genSalt(10);
                const passwordHash = await bcrypt.hash(password, salt);

                const user = new User({ username, email, passwordHash, role });
                await user.save();

                const token = role == "user" ? jwt.sign({ id: user._id, email: user.email }, process.env.JWT_USER_SECRET) : jwt.sign({ id: user._id, email: user.email }, process.env.JWT_ADMIN_SECRET);;


                return reply.code(201).send({ message: `${role} created`, token });
            } catch (err) {
                console.error(err);
                return reply.code(500).send({ error: "Internal Server Error" });
            }
                    }
      });

      fastify.post("/signin", {
        handler: async (request, reply) => {
            const { email, password } = request.body;

            if (!email || !password) {
            return reply.code(400).send({ error: "Email and password are required" });
            }

            try {
            const user = await User.findOne({ email });
            if (!user) {
                return reply.code(401).send({ error: "Invalid email or password" });
            }

            const isMatch = await bcrypt.compare(password, user.passwordHash);
            if (!isMatch) {
                return reply.code(401).send({ error: "Invalid email or password" });
            }

            // Generate the correct token based on role
            const token =
                user.role === "user"
                ? jwt.sign({ id: user._id, email: user.email }, process.env.JWT_USER_SECRET)
                : jwt.sign({ id: user._id, email: user.email }, process.env.JWT_ADMIN_SECRET);

            return reply.send({
                message: `${user.role} signed in successfully`,
                token,
            });
            } catch (err) {
            console.error(err);
            return reply.code(500).send({ error: "Internal Server Error" });
            }
        },
});
}