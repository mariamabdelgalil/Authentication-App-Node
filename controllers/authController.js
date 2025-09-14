import User from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const register = async (req, res) => {
  // get data from request body
  const { first_name, last_name, email, password } = req.body;
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ message: "all field for user are required" });
  }
  const foundUser = await User.findOne({ email });
  if (foundUser) {
    return res
      .status(401)
      .json({ status: "fail", message: "user already exists" });
  }

  //hash password before putting in db
  const hashedPassword = await bcrypt.hash(password, 10);

  //create new user with data you got
  const user = await User.create({
    first_name,
    last_name,
    email,
    password: hashedPassword,
  });

  //generate token
  const accessToken = jwt.sign(
    { userInfo: { id: user._id } },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );

  const refreshToken = jwt.sign(
    { userInfo: { id: user._id } },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    }
  );

  const days = parseInt(process.env.REFRESH_TOKEN_EXPIRY);

  // server is responsible for storing the refresh token in a cookie
  res.cookie("jwt", refreshToken, {
    httpOnly: true, // cookie inaccessible from JavaScript for security
    secure: true, // https
    sameSite: "None", // cross-site for different front back domains
    maxAge: days * 24 * 60 * 60 * 1000,
  });

  res.json({
    status: "success",
    token: accessToken,
    data: {
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
    },
  });
};

const login = async (req, res) => {
  // get data from request body
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "enter email and password" });
  }
  const foundUser = await User.findOne({ email });
  if (!foundUser) {
    return res
      .status(401)
      .json({ status: "fail", message: "user doesn't exist" });
  }

  //compare entered password with hashed password in db
  const match = await bcrypt.compare(password, foundUser.password);
  if (!match) {
    return res
      .status(401)
      .json({ status: "fail", message: "wrong password or email" });
  }

  //generate token
  const accessToken = jwt.sign(
    { userInfo: { id: foundUser._id } },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
    }
  );

  const refreshToken = jwt.sign(
    { userInfo: { id: foundUser._id } },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
    }
  );

  const days = parseInt(process.env.REFRESH_TOKEN_EXPIRY);

  // server is responsible for storing the refresh token in a cookie
  res.cookie("jwt", refreshToken, {
    httpOnly: true, // cookie inaccessible from JavaScript for security
    secure: true, // https
    sameSite: "None", // cross-site for different front back domains
    maxAge: days * 24 * 60 * 60 * 1000,
  });

  res.json({
    status: "success",
    token: accessToken,
    data: {
      email: foundUser.email,
    },
  });
};

const refresh = (req, res) => {
  // i am in server so i can access cookies
  const cookies = req.cookies;

  //check if cookie exists
  if (!cookies?.jwt) res.status(401).json({ message: "Unauthorized" });
  const refreshToken = cookies.jwt;

  //verify refresh token
  jwt.verify(
    refreshToken,
    process.env.REFRESH_TOKEN_SECRET,
    async (err, decoded) => {
      if (err) return res.status(403).json({ message: "Forbidden" });
      const foundUser = await User.findById(decoded.userInfo.id).exec();
      if (!foundUser) return res.status(401).json({ message: "Unauthorized" });

      // if verified send new access token
      const accessToken = jwt.sign(
        {
          userInfo: {
            id: foundUser._id,
          },
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
      );
      res.json({ accessToken });
    }
  );
};

const logout = (req, res) => {
  const cookies = req.cookies;
  if (!cookies?.jwt) return res.sendStatus(204);
  res.clearCookie("jwt", {
    httpOnly: true,
    sameSite: "None",
    secure: true,
  });
  res.json({ message: "Cookie cleared" });
};

export default { register, login, refresh, logout };
