import { ErrorSequelizeDbException } from "../../exceptions/error-sequelizedb.exception.js";
import logger from "../../utils/logger.js"

class BaseRepository {
    constructor(model) {
        if (!model) {
            throw new Error("Model must be provided to BaseRepository.");
        }
        this.model = model;
        this.config = {};
        this.data = {};
    }

    attributes(attributes) {
        this.config.attributes = attributes;
        return this;
    }

    where(where) {
        this.config.where = this.config?.where ? { ...this.config.where, ...where } : where;
        return this;
    }

    group(group) {
        this.config.group = group;
        return this;
    }

    offset(offset) {
        this.config.offset = offset;
        return this;
    }

    limit(limit) {
        this.config.limit = limit;
        return this;
    }

    order(order) {
        this.config.order = order;
        return this;
    }

    lock(lock) {
        this.config.lock = lock;
        return this;
    }

    transaction(transaction) {
        this.config.transaction = transaction;
        return this;
    }

    params(params) {
        this.data = params;
        return this;
    }

    async action(method, options = {}) {
        try {
            let result;
            if (["create", "update", "bulkCreate"].includes(method)) {
                result = await this.model[method](this.data, this.config);
            } else {
                result = await this.model[method](this.config);
            }

            return options.parseResult && result
                ? JSON.parse(JSON.stringify(result))
                : result;
        } catch (error) {
            logger.error('nani',error);
            throw new ErrorSequelizeDbException(error);
        } finally {
            this.reset();
        }
    }

    async getAll(parse = false) {
        return this.action("findAll", { parseResult: parse });
    }

    async getOne(parse = false) {
        return this.action("findOne", { parseResult: parse });
    }

    async create() {
        return this.action("create");
    }

    async update() {
        return this.action("update");
    }

    async destroy() {
        // Metode destroy dari Sequelize cocok dengan pola 'action' kita
        return this.action('destroy');
    }

    async findOrCreate(parse = false) {
        try {
            const options = {
                ...this.config,
                defaults: this.data,
            };

            const [instance, created] = await this.model.findOrCreate(options);

            return parse
                ? [JSON.parse(JSON.stringify(instance)), created]
                : [instance, created];
        } catch (error) {
            throw new ErrorSequelizeDbException({ error });
        } finally {
            this.reset();
        }
    }

    async bulkCreate(parse = false) {
        return this.action("bulkCreate", { parseResult: parse });
    }

    reset() {
        this.config = {};
        this.data = {};
    }
}

export default BaseRepository;
