const prisma = require("./prisma");

const MAX_ADMINS = 1;

const countAdmins = () => prisma.user.count({ where: { role: "admin" } });

/** True if a new admin account can be created */
const canAssignAdmin = async () => {
  const count = await countAdmins();
  return count < MAX_ADMINS;
};

module.exports = { MAX_ADMINS, countAdmins, canAssignAdmin };
