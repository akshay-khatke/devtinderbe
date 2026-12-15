import Chat from "../../model/chat.js";
import ConnectionRequestModel from "../../model/connectionRequest.js";
import { badUserInput, forbiddenError, requireAuth } from "../auth.js";

const findOrCreateChat = async (userId, targetUserId) => {
    let chat = await Chat.findOne({
        participents: { $all: [userId, targetUserId] },
    }).populate({
        path: "messages.senderId",
        select: "firstName lastName photoUrl",
    });

    if (!chat) {
        chat = new Chat({
            participents: [userId, targetUserId],
            messages: [],
        });
        await chat.save();
    }

    return chat;
};

export const chatResolvers = {
    Chat: {
        participants: (chat) => chat.participents || [],
    },

    Query: {
        getChat: async (_, { targetUserId }, context) => {
            const userId = requireAuth(context)._id;
            const chat = await findOrCreateChat(userId, targetUserId);
            return { success: true, data: chat };
        },
    },

    Mutation: {
        sendMessage: async (_, { targetUserId, textMessage }, context) => {
            const userId = requireAuth(context)._id;

            if (!textMessage || textMessage.trim() === "") {
                throw badUserInput("Message cannot be empty");
            }

            const existingRequest = await ConnectionRequestModel.findOne({
                $or: [
                    { fromUserId: userId, toUserId: targetUserId, status: "accepted" },
                    { fromUserId: targetUserId, toUserId: userId, status: "accepted" },
                ],
            });

            if (!existingRequest) {
                throw forbiddenError("You can only chat with connected users");
            }

            const chat = await findOrCreateChat(userId, targetUserId);

            chat.messages.push({
                senderId: userId,
                message: textMessage.trim(),
            });

            await chat.save();

            const savedChat = await Chat.findById(chat._id).populate({
                path: "messages.senderId",
                select: "firstName lastName photoUrl",
            });

            const newMessage = savedChat.messages[savedChat.messages.length - 1];

            return { success: true, data: newMessage };
        },
    },
};
