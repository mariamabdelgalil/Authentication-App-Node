import allowedOrigins from "./allowedOrigins.js";
const corsOptions = {
  origin: (origin, callback) => {
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      //!origin for postman testing
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  // to accept credentials(cookies) with request
  credentials: true,
  optionsSuccessStatus: 200,
};

export default corsOptions;
