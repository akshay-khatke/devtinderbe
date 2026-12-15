import jwt from "jsonwebtoken";
import { GraphQLError } from "graphql";
import User from "../model/user.js";

export const USER_SAFE_DATA = "firstName lastName photoUrl age gender about skills";

/**
 * Extracts and verifies the JWT from cookies or Authorization header.
 * Returns null for unauthenticated requests so public operations (login/signUp) work.
 */
export const authenticateUser = async (req) => {
    try {
        let token = req.cookies?.token;

        if (!token && req.headers?.authorization) {
            if (req.headers.authorization.startsWith("Bearer ")) {
                token = req.headers.authorization.split(" ")[1];
            } else {
                token = req.headers.authorization;
            }
        }

        if (!token) {
            return null;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRETE_KEY);
        const user = await User.findById(decoded._id);
        return user || null;
    } catch {
        return null;
    }
};

/**
 * Ensures the GraphQL operation has an authenticated user in context.
 */
export const requireAuth = (context) => {
    if (!context?.user) {
        throw new GraphQLError("Unauthorized: invalid or missing token", {
            extensions: { code: "UNAUTHENTICATED" },
        });
    }
    return context.user;
};

export const badUserInput = (message) =>
    new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });

export const forbiddenError = (message) =>
    new GraphQLError(message, { extensions: { code: "FORBIDDEN" } });

export const notFoundError = (message) =>
    new GraphQLError(message, { extensions: { code: "NOT_FOUND" } });
