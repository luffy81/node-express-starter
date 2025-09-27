import { Op, Sequelize } from "sequelize";
import logger from "../../utils/logger.js"
import DTZ from "../../utils/date-time-zone.js"

import { ErrorNotFoundException } from "../../exceptions/error-not-found.exception.js";

import { LaundryItemRepository } from "../repositories/laundry-item.repository.js"

export class LaundryItemService {
    constructor({
        laundryItemRepository = () => new LaundryItemRepository(),
    } = {}) {
        this.laundryItemRepository = laundryItemRepository;
    }
    
    async getAll({ payload, query }) {
        const { id_user, tenant_id} = payload;
        let
            draw = query.draw ? parseInt(query.draw) : 1,
            start = query.start ? parseInt(query.start) : 0,
            length = query.length ? parseInt(query.length) : 10,
            search = query.search ?? '';

        const [
            recordsTotal,
            recordsFiltered,
            data
        ] = await Promise.all([
            this.laundryItemRepository()
                .attributes([[Sequelize.fn('COUNT', Sequelize.col('*')), 'total_data']])
                .where({ tenant_id, deleted_at: {[Op.is]: null}})
                .getOne(true),
            search ? this.laundryItemRepository()
                .attributes([[Sequelize.fn('COUNT', Sequelize.col('*')), 'filter_data']])
                .where({ tenant_id, deleted_at: {[Op.is]: null}})
                .getOne(true) : null,
            this.laundryItemRepository()
                // .attributes([[Sequelize.fn('COUNT', Sequelize.col('*')), 'total_data']])
                .where({ tenant_id, deleted_at: {[Op.is]: null}})
                .offset(start)
                .limit(length)
                .order([['is_active', 'DESC'], ['item_name', 'ASC']])
                .getAll(true)
        ])

        return {
            draw,
            recordsTotal: recordsTotal?.total_data ?? 0,
            recordsFiltered: recordsFiltered ? recordsFiltered.filter_data : recordsTotal.total_data,
            data: data ?? []
        };
    }

    async getByid({ payload, params }) {
        const { tenant_id } = payload;
        const { id } = params;
        const res = await this.laundryItemRepository().where({ id, tenant_id, deleted_at: {[Op.is]: null}}).getOne(true);
        if (!res)
            throw new ErrorNotFoundException();

        return res;
    }

    async create({ payload, body }) {
        const { tenant_id } = payload;

        const data = {
            tenant_id,
            category_id: body.category_id || null,
            item_code: body.item_code ?? null,
            item_name: body.item_name,
            description: body.description ?? null,
            base_price: body.base_price || 0,
            duration_days: body.duration_days,
            created_at: new DTZ().get(),
            updated_at: new DTZ().get(),
        }
        logger.info('create', data);
        const insert = await this.laundryItemRepository().params(data).create();
        return insert;
    }

    async update({ payload, params, body }) {
        const { tenant_id } = payload;
        const { id } = params;

        const res = await this.laundryItemRepository().where({ id, tenant_id, deleted_at: {[Op.is]: null}}).getOne(true);
        if (!res)
            throw new ErrorNotFoundException();

        const data = {
            category_id: body.category_id || null,
            item_code: body.item_code ?? null,
            item_name: body.item_name,
            description: body.description ?? null,
            base_price: body.base_price ?? 0,
            duration: body.duration ?? null,
            updated_at: new DTZ().get(),
        }
        const update = await this.laundryItemRepository().params(data).where({ id }).update();
        return update;
    }

    async delete({ payload, params }) {
        const { tenant_id } = payload;
        const { id } = params;

        const res = await this.laundryItemRepository().where({ id, tenant_id, deleted_at: {[Op.is]: null}}).getOne(true);
        if (!res)
            throw new ErrorNotFoundException();

        const data = {
            deleted_at: new DTZ().get(),
        }
        const update = await this.laundryItemRepository().params(data).where({ id }).update();
        return update;
    }
}