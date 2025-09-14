import User from "../models/userModel.js";

const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  if (!users.length) {
    return res.status(400).json({ status: "fail", message: "no users found" });
  }

  res.status(200).json({
    status: "success",
    data: users,
  });
};

export default { getAllUsers };
