import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from 'bcryptjs';
import AppError from "../utils/AppError.js";

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });

const authRegister = async (req, res) => {
    const { name, email, password } = req.body;

    const isUserAlreadyExist = await userModel.findOne({ email });

    if (isUserAlreadyExist) {
        throw new AppError("User already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
        name,
        email,
        password: hashedPassword
    });

    const token = signToken(newUser._id);

    res.cookie("token", token);

    return res.status(201).json({
        message: "User registered successfully",
        token,
        user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
}

const authLogin = async (req, res) => {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select('+password');

    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Invalid email or password", 401);
    }

    const token = signToken(user._id);

    res.cookie("token", token);

    return res.status(200).json({
        message: "User logged in successfully",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
}

const authLogout = async (req, res) => {
    res.clearCookie("token");
    return res.status(200).json({ message: "User logged out successfully" });
}

const authMe = async (req, res) => {
    return res.status(200).json({ user: req.user });
}

export { authRegister, authLogin, authLogout, authMe };
