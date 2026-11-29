import User from "../models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface SignupInterface {
  name: string;
  email: string;
  password: string;
  role: "user" | "owner";
}

interface LoginInterface {
  email: string;
  password: string;
}

export const signup = async (body: SignupInterface) => {
  try {
    const { name, email, password, role } = body;
    if (!name || !email || !password || !role) {
      throw new Error("All Fields are Required");
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error("User already exists, Try with different email");
    }
    await User.create({ name, email, password, role });
    return {
      message: "User Signup Success",
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const login = async (body: LoginInterface) => {
  try {
    const { email, password } = body;
    if (!email || !password) {
      throw new Error("Email and password required");
    }
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("Invalid Credentials");
    }
    const isMatched = await bcrypt.compare(password, user.password);
    if (!isMatched) {
      throw new Error("Invalid Credentials");
    }
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" },
    );

    const updatedUser = { name: user.name, email: user.email, role: user.role };

    return {
      token,
      updatedUser,
      message: "Login Successfull",
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};

export const isAuth = async (id: string) => {
  try {
    const user = await User.findById(id).select("-password");
    return user;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw error;
  }
};
