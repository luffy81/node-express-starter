import { LaundryItemService } from "../services/laundry-item.service.js";
import Controller from "./controller.js";
class LaundryItemController extends Controller {
    constructor({
        laundryItemService = new LaundryItemService()
    } = {}) {
        super();
        this.laundryItemService = laundryItemService;
    }

    async getAll(req, res) {
        const params = {
            payload: req.payload,
            query: req.query
        };
        const result = await this.laundryItemService.getAll(params);
        return this.success(res, result);
    }

    async getByid(req, res) {
        const result = await this.laundryItemService.getByid({
            payload: req.payload,
            params: req.params
        });
        return this.success(res, result);
    }

    async create(req, res) {
        const result = await this.laundryItemService.create({
            payload: req.payload,
            body: req.body
        });
        return this.successCreate(res, result);
    }

    async update(req, res) {
        const result = await this.laundryItemService.update({
            payload: req.payload,
            params: params,
            body: req.body
        });
        return this.successUpdate(res, result);
    }

    async delete(req, res) {
        const result = await this.laundryItemService.delete({
            payload: req.payload,
            params: req.params
        });
        return this.successDelete(res, result);
    }
}

export default new LaundryItemController();