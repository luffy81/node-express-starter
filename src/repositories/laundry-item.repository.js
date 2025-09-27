import DB from '../models/index.js';
import Repository from './repository.js';
export class LaundryItemRepository extends Repository {
    constructor(db = DB) {
        super(db.LaundryItem);
        this.db = db;
    }
}