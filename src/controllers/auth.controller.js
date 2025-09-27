import { AuthService } from "../services/auth.service.js";
import Controller from "./controller.js";
class AuthController extends Controller {
    constructor({
        authService = new AuthService()
    } = {}) {
        super();
        this.authService = authService;
    }

    async login(req, res) {
        const params = { body: req.body };
        const result = await this.authService.login(params);
        return this.success(res, result);
    }

    async logout(req, res) {
        const params = { body: req.body };
        const result = await this.authService.logout(params);
        return this.success(res, result);
    }

    async refresh_token(req, res) {
        const params = { payload: req.payload };
        const result = await this.authService.refreshAccessToken(params);
        return this.success(res, result);
    }
}

export default new AuthController();