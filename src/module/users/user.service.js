import bcrypt from "bcrypt";
import { User } from "../../database/model/user.model.js";
import { generateToken } from "../../middleware/auth.js";

export const register = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;
    if (!email || !password || !name || !role) {
      return res.json({
        message: "Please provide email, password, name, and role",
      });
    }

    const userExist = await User.findOne({ email });
    if (userExist) return res.json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const addedUser = await User.create({
      email,
      password: hashedPassword,
      name,
      role,
    });

    const newAddedUser = addedUser.toObject();
    delete newAddedUser.password;

    return res.json({ message: "User registered successfully", newAddedUser });
  } catch (err) {
    return res.json({ message: "Failed to register user", error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.json({ message: "Invalid email or password" });

    const token = generateToken(user);
    return res.json({ message: "Login successful", token });
  } catch (err) {
    return res.json({ message: "Failed to login", error: err.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    const profile = req.user;
    if (!profile) return res.json({ message: "Profile not found" });

    return res.json({ message: "Profile fetched successfully", profile });
  } catch (err) {
    return res.json({ message: "Failed to fetch profile", error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) return res.json({ message: "User not found" });

    return res.json({ message: "User deleted successfully", deletedUser });
  } catch (err) {
    return res.json({ message: "Failed to delete user", error: err.message });
  }
};
