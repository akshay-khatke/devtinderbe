import { GraphQLScalarType, Kind } from "graphql";
import { authResolvers } from "./auth.js";
import { profileResolvers } from "./profile.js";
import { requestResolvers } from "./request.js";
import { userResolvers } from "./user.js";
import { chatResolvers } from "./chat.js";
import { chatbotResolvers } from "./chatbot.js";
import { resumeResolvers } from "./resume.js";

const DateTimeScalar = new GraphQLScalarType({
    name: "DateTime",
    description: "ISO-8601 DateTime scalar",
    serialize(value) {
        if (value instanceof Date) {
            return value.toISOString();
        }
        return new Date(value).toISOString();
    },
    parseValue(value) {
        return new Date(value);
    },
    parseLiteral(ast) {
        if (ast.kind === Kind.STRING) {
            return new Date(ast.value);
        }
        return null;
    },
});

export const resolvers = {
    DateTime: DateTimeScalar,

    Chat: chatResolvers.Chat,

    Query: {
        ...profileResolvers.Query,
        ...userResolvers.Query,
        ...chatResolvers.Query,
        ...chatbotResolvers.Query,
    },

    Mutation: {
        ...authResolvers.Mutation,
        ...profileResolvers.Mutation,
        ...requestResolvers.Mutation,
        ...chatResolvers.Mutation,
        ...chatbotResolvers.Mutation,
        ...resumeResolvers.Mutation,
    },
};
