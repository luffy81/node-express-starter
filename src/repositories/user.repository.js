import DB from '../models/index.js';
import Repository from './repository.js';
export class UserRepository extends Repository {
    constructor(db = DB) {
        super(db.User);
    }
}

// export default UserRepository;
