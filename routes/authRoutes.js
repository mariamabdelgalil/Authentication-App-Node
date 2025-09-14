import express from "express";
const router = express.Router();
import authController from "./../controllers/authController.js";

router.route("/register").post(authController.register);
router.route("/login").post(authController.login);
router.route("/refresh").get(authController.refresh);
router.route("/logout").post(authController.logout);
export default router;
