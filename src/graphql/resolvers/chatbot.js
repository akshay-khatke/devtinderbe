import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
import ChatBotMessage from "../../model/chatbotMessage.js";
import { badUserInput, requireAuth } from "../auth.js";

export const chatbotResolvers = {
    Query: {
        chatbotHistory: async (_, __, context) => {
            const userId = requireAuth(context)._id;

            const messages = await ChatBotMessage.find({ userId }).sort({ createdAt: 1 });
            const history = messages.map((msg) => ({
                id: msg._id,
                text: msg.content,
                isBot: msg.role === "assistant",
                timestamp: msg.createdAt,
            }));

            return { history };
        },
    },

    Mutation: {
        askChatbot: async (_, { message }, context) => {
            const userId = requireAuth(context)._id;

            if (!message || message.trim() === "") {
                throw badUserInput("Message is required");
            }

            if (!process.env.GOOGLE_API_KEY) {
                throw new Error("Google API Key is not configured");
            }

            const history = await ChatBotMessage.find({ userId })
                .sort({ createdAt: -1 })
                .limit(10);

            const formattedHistory = [...history]
                .reverse()
                .map((msg) =>
                    msg.role === "user"
                        ? new HumanMessage(msg.content)
                        : new AIMessage(msg.content)
                );

            const model = new ChatGoogleGenerativeAI({
                apiKey: process.env.GOOGLE_API_KEY,
                model: "gemini-1.5-flash",
                temperature: 0.7,
                systemInstruction:
                    "You are a helpful assistant for DevTinder, a platform for developers to connect. You help users with technical questions and platform-related queries. Use the provided chat history to keep the conversation context-aware. Keep your answers concise and friendly.",
            });

            const result = await model.invoke([
                ...formattedHistory,
                new HumanMessage(message),
            ]);

            const response = result.content;

            await new ChatBotMessage({
                userId,
                role: "user",
                content: message,
            }).save();

            await new ChatBotMessage({
                userId,
                role: "assistant",
                content: response,
            }).save();

            return { reply: response };
        },
    },
};
