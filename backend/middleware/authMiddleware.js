import User from "../models/user.js";

const authenticateUser = async (req, res, next) => {
  try {

    const userId = req.session?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Please log in" })
    }

    const user = await User.findById(userId).select("_id email role firstName lastName isEmailVerified isBan");

    if (!user || !user.isEmailVerified || user.isBan) {
      return req.session.destroy(() => {
        res.clearCookie("app.sid", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
          path: "/",
        });

        return res.status(user?.isBan ? 403 : 401).json({
          message: user?.isBan ? "Account has been suspended" : "Session is invalid",
        });
      });
    }
    req.user = user;
    next();

  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: "Internal Server Error" });
  }
}

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You are not authorized to perform this action"
      });
    }
    next();
  };
};

export { authenticateUser, authorizeRoles }