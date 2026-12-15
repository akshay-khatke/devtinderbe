import { requireAuth } from "../auth.js";

export const profileResolvers = {
    Query: {
        profile: (_, __, context) => {
            return requireAuth(context);
        },
        profileDetails: (_, __, context) => {
            return requireAuth(context);
        },
    },

    Mutation: {
        editProfile: async (_, { input }, context) => {
            const user = requireAuth(context);

            Object.entries(input).forEach(([key, value]) => {
                if (value !== undefined) {
                    user[key] = value;
                }
            });

            await user.save();

            return {
                message: "profile updated successfully",
                data: user,
            };
        },
    },
};
