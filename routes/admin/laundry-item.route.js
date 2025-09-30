import express from 'express';

import { authenticateAccessToken } from '../../middleware/token.middleware.js';
import laundryItemController from '../../src/controllers/laundry-item.controller.js';
import laundryItemValidation from '../../src/validations/laundry-item.validation.js';

const router = express.Router();
const pathCore = "/laundry-items";

router.use(authenticateAccessToken);
router.get(`${pathCore}`,
    laundryItemValidation.simpleDatatable.bind(laundryItemValidation),
    laundryItemController.getAll.bind(laundryItemController)
);
router.get(`${pathCore}/:id`, laundryItemController.getByid.bind(laundryItemController));
router.post(`${pathCore}`, laundryItemController.create.bind(laundryItemController));
router.put(`${pathCore}/:id`, laundryItemController.update.bind(laundryItemController));
router.delete(`${pathCore}/:id`, laundryItemController.delete.bind(laundryItemController));

export default router;