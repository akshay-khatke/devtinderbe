import bcrypt from "bcrypt";
import validator from "validator";
import User from "../../model/user.js";
import { validateSignUpData } from "../../utils/validation.js";
import { badUserInput, requireAuth } from "../auth.js";

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: true,
    sameSite: "none",
};

const setAuthCookie = (res, token, maxAgeMs) => {
    if (!res) return;
    res.cookie("token", token, {
        expires: new Date(Date.now() + maxAgeMs),
        ...COOKIE_OPTIONS,
    });
};

export const authResolvers = {
    Mutation: {
        signUp: async (_, { input }, { res }) => {
            try {
                validateSignUpData({ body: input });
            } catch (err) {
                throw badUserInput(err.message);
            }

            const { firstName, lastName, emailId, password } = input;
            const existingUser = await User.findOne({ emailId });
            if (existingUser) {
                throw badUserInput("Email is already registered");
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const user = new User({
                firstName,
                lastName,
                emailId,
                password: passwordHash,
            });

            const savedUser = await user.save();
            const token = savedUser.generateToken();
            setAuthCookie(res, token, 8 * 3600000);

            return {
                message: "User Added successfully!",
                token,
                user: savedUser,
            };
        },

        login: async (_, { emailId, password }, { res }) => {
            const user = await User.findOne({ emailId });
            if (!user) {
                throw badUserInput("user not found");
            }

            const isMatch = await user.verifyPassword(password);
            if (!isMatch) {
                throw badUserInput("invalid password");
            }

            const token = user.generateToken();
            setAuthCookie(res, token, 24 * 60 * 60 * 1000);

            return {
                message: "Login successful",
                token,
                user,
            };
        },

        logout: (_, __, { res }) => {
            if (res) {
                res.cookie("token", null, {
                    expires: new Date(Date.now()),
                    ...COOKIE_OPTIONS,
                });
            }
            return { message: "logout successfully" };
        },

        changePassword: async (_, { oldPassword, newPassword }, context) => {
            const user = requireAuth(context);

            const isMatch = await user.verifyPassword(oldPassword);
            if (!isMatch) {
                throw badUserInput("Invalid password");
            }

            if (!validator.isStrongPassword(newPassword)) {
                throw badUserInput("Please enter a strong Password!");
            }

            user.password = await bcrypt.hash(newPassword, 10);
            await user.save();

            return {
                message: "Password changed successfully",
                data: user,
            };
        },
    },
};
