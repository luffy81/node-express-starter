import express from 'express';

import { authenticateRefreshToken, authenticateAccessToken } from '../../middleware/token.middleware.js';

import authController from '../../src/controllers/auth.controller.js';
import authValidation from '../../src/validations/auth.validation.js';

const router = express.Router();
// const pathCore = "/admin";

router.post(`/login`,
    authValidation.login.bind(authValidation),
    authController.login.bind(authController)
);
router.post(`/logout`, authenticateAccessToken, authController.logout.bind(authController));
router.post(`/refresh-token`, authenticateRefreshToken, authController.refresh_token.bind(authController));

export default router;