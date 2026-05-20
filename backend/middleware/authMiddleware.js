const prisma = require("../utils/prisma");
const { verifyToken } = require("../utils/jwt");
const { userSelect } = require("../utils/userSelect");

/**
 * Protect routes: requires valid JWT in Authorization header.
 * Attaches req.user with the authenticated user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: userSelect,
    });

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Administrator access required" });
  }
  next();
};

module.exports = { protect, requireAdmin };
