import jwt from "jsonwebtoken";
import { User } from "../database/model/user.model.js";

export const checkAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;
    if (!token) return res.json({ message: "Token is required" });

    const [bearer, realToken] = token.split(" ");
    if (!bearer || !realToken)
      return res.json({ message: "Invalid token format. Use '<key> <token>'" });

    const userIdObj = jwt.verify(realToken, bearer);
    const user = await User.findById(userIdObj.id);

    if (!user) return res.json({ message: "User not found" });

    req.user = user;
    next();
  } catch (err) {
    return res.json({ message: "Authentication failed", error: err.message });
  }
};

export const generateToken = (user) => {
  const token = jwt.sign({ id: user._id }, "bearer");
  return token;
};

export const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.json({ message: "Access denied" });
    }
    next();
  };
};
