import ConnectionRequestModel from "../../model/connectionRequest.js";
import User from "../../model/user.js";
import {
    USER_SAFE_DATA,
    badUserInput,
    notFoundError,
    requireAuth,
} from "../auth.js";

const populateConnectionRequest = (doc) =>
    doc.populate([
        { path: "fromUserId", select: USER_SAFE_DATA },
        { path: "toUserId", select: USER_SAFE_DATA },
    ]);

export const requestResolvers = {
    Mutation: {
        sendConnectionRequest: async (_, { status, toUserId }, context) => {
            const loggedUser = requireAuth(context);
            const fromUserId = loggedUser._id;

            const toUser = await User.findById(toUserId);
            if (!toUser) {
                throw notFoundError("User not found");
            }

            const existingRequest = await ConnectionRequestModel.findOne({
                $or: [
                    { fromUserId, toUserId },
                    { fromUserId: toUserId, toUserId: fromUserId },
                ],
            });

            if (existingRequest) {
                throw badUserInput("request already sent");
            }

            const connectionRequest = new ConnectionRequestModel({
                fromUserId,
                toUserId,
                status,
            });

            let savedRequest;
            try {
                savedRequest = await connectionRequest.save();
            } catch (err) {
                throw badUserInput(err.message);
            }

            await populateConnectionRequest(savedRequest);

            return {
                message: `${loggedUser.firstName} is ${status} in ${toUser.firstName}`,
                data: savedRequest,
            };
        },

        reviewConnectionRequest: async (_, { status, requestId }, context) => {
            const loggedUser = requireAuth(context);

            const connectionRequest = await ConnectionRequestModel.findOne({
                _id: requestId,
                toUserId: loggedUser._id,
                status: "interested",
            });

            if (!connectionRequest) {
                throw notFoundError("request not found");
            }

            connectionRequest.status = status;
            await connectionRequest.save();
            await populateConnectionRequest(connectionRequest);

            return {
                message: "Request updated successfully",
                data: connectionRequest,
            };
        },
    },
};
