import User from "../../model/user.js";
import ConnectionRequestModel from "../../model/connectionRequest.js";
import { USER_SAFE_DATA, requireAuth } from "../auth.js";

export const userResolvers = {
    Query: {
        requestsReceived: async (_, __, context) => {
            const loggedUser = requireAuth(context);

            const connectionRequests = await ConnectionRequestModel.find({
                toUserId: loggedUser._id,
                status: "interested",
            })
                .populate("fromUserId", USER_SAFE_DATA)
                .populate("toUserId", USER_SAFE_DATA);

            return {
                message: "Data fetched successfully",
                data: connectionRequests,
            };
        },

        connections: async (_, __, context) => {
            const loggedUser = requireAuth(context);

            const connectionRequests = await ConnectionRequestModel.find({
                $or: [
                    { toUserId: loggedUser._id, status: "accepted" },
                    { fromUserId: loggedUser._id, status: "accepted" },
                ],
            })
                .populate("fromUserId", USER_SAFE_DATA)
                .populate("toUserId", USER_SAFE_DATA);

            const data = connectionRequests.map((row) =>
                row.fromUserId._id.toString() === loggedUser._id.toString()
                    ? row.toUserId
                    : row.fromUserId
            );

            return { data };
        },

        feed: async (_, { page = 1, limit = 10 }, context) => {
            const loggedUser = requireAuth(context);

            const safePage = Math.max(1, page);
            const safeLimit = Math.min(50, Math.max(1, limit));
            const skip = (safePage - 1) * safeLimit;

            const connectionRequests = await ConnectionRequestModel.find({
                $or: [
                    { toUserId: loggedUser._id },
                    { fromUserId: loggedUser._id },
                ],
            }).select("fromUserId toUserId");

            const blockUsers = new Set();
            connectionRequests.forEach((row) => {
                blockUsers.add(row.fromUserId.toString());
                blockUsers.add(row.toUserId.toString());
            });

            const users = await User.find({
                $and: [
                    { _id: { $nin: Array.from(blockUsers) } },
                    { _id: { $ne: loggedUser._id } },
                ],
            })
                .select("firstName lastName emailId photoUrl age gender about skills")
                .skip(skip)
                .limit(safeLimit);

            return { data: users };
        },
    },
};
