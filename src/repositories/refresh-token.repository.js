import DB from '../models/index.js';
import Repository from './repository.js';
export class RefreshTokenRepository extends Repository {
    constructor(db = DB) {
        super(db.RefreshToken);
        this.db = db;
    }

    joinUser({
         attributes,
         where,
         required = false
    } = {}) {
        const include = {
            model: this.db.User,
            as: 'user',
            required: required,
        }

        if (attributes) include.attributes = attributes;
        if (where) include.where = include.where ? {...include.where, ...where} : where;

        this.config.include = this.config?.include ? [ ...this.config.include, ...[include] ] : [include];
        return this;
    }
}