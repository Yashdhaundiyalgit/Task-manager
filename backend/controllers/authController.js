const bcrypt = require("bcryptjs");
const prisma = require("../utils/prisma");
const { signToken } = require("../utils/jwt");
const { userSelect } = require("../utils/userSelect");
const { canAssignAdmin, countAdmins, MAX_ADMINS } = require("../utils/adminLimit");
const { validateSignupPassword } = require("../utils/passwordPolicy");

/** POST /api/auth/signup */
const signup = async (req, res) => {
  try {
    const { name, password } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const pwdCheck = validateSignupPassword(password);
    if (!pwdCheck.ok) {
      return res.status(400).json({ message: pwdCheck.message });
    }

    // First account becomes the only admin; all later signups are members (never trust client role field)
    const userRole = (await canAssignAdmin()) ? "admin" : "member";

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: userRole,
      },
      select: userSelect,
    });

    const token = signToken(user);

    res.status(201).json({
      message: "User created successfully",
      user,
      token,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** POST /api/auth/login */
const login = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    const token = signToken(safeUser);

    res.json({
      message: "Login successful",
      user: safeUser,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/** GET /api/auth/me */
const getMe = async (req, res) => {
  res.json({ user: req.user });
};

/** GET /api/auth/admin-slot — can a new admin still be registered? */
const getAdminSlot = async (req, res) => {
  const adminCount = await countAdmins();
  res.json({
    adminExists: adminCount >= MAX_ADMINS,
    adminCount,
    maxAdmins: MAX_ADMINS,
  });
};

module.exports = { signup, login, getMe, getAdminSlot };
