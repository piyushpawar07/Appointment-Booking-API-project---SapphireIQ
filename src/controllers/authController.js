import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from 'bcryptjs';

const authRegister = async (req, res)=> {
    const { name, email, password } = req.body; 

    if(!name || !email || !password){
        return res.status(400).json({ message: "All fields are required" });
    }

    const isUserAlreadyExist  = await userModel.findOne({ email });

    if(isUserAlreadyExist){
        return res.status(400).json({ message: "User already exists" });
    }
   
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await  userModel.create({
        name,
        email,
        password: hashedPassword
        // role is not taken from the body: new accounts are always 'user'
    });

    const token = jwt.sign({
         id: newUser._id }, 
         process.env.JWT_SECRET, 
         { expiresIn: '1h' }
        );
    
    res.cookie("token", token);

    return res.status(201).json({
         message: "User registered successfully", 
         token,
         user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role },
    });
}

const  authLogin = async (req, res) => {
    const { email, password } = req.body;

    if(!email || !password){
        return res.status(400).json({
            message:"Email and password is required!"
        });
    }

    // password has select:false in the schema, so request it explicitly
    const user = await userModel.findOne({email}).select('+password');

    if(!user || !(await bcrypt.compare(password, user.password))){
        return res.status(401).json({
            message: "Invalid email or password"
        });
    }

    const token = jwt.sign({
        id: user._id}, 
        process.env.JWT_SECRET, 
        { expiresIn: '1D' }
    );
 
    res.cookie("token", token);

    return res.status(200).json({
        message: "User logged in successfully",
        token,
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
    })
}  

const authLogout = async (req, res) => {
    res.clearCookie("token");
    return res.status(200).json({ message: "User logged out successfully" });
}

// req.user is set by the authenticate middleware
const authMe = async (req, res) => {
    return res.status(200).json({ user: req.user });
}

export { authRegister, authLogin, authLogout, authMe };
