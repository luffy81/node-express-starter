import Validation from './validation.js';
export default class LaundryItemValidation extends Validation {
    // Simplified version hanya untuk draw, start, length, search dasar
    static simpleDatatable(req, res, next) {
        const schema = this.JoiSchema.object({
            draw: this.JoiSchema.number().integer().min(1).default(1),
            start: this.JoiSchema.number().integer().min(0).default(0),
            length: this.JoiSchema.number().integer().min(1).max(100).default(10),
            search: this.JoiSchema.string().allow('').default('')
        });

        this.validate(schema, req.query);
        next();
    }

    static insert(req, res, next) {
        const schema = this.JoiSchema.object({
            category_id: this.JoiSchema.string().allow(null),
            item_code: this.JoiSchema.string().required().trim().max(10),
            item_name: this.JoiSchema.string().required().trim().max(100),
            description: this.JoiSchema.string().allow(null, '').trim().max(500),
            base_price: this.JoiSchema.number().precision(2).positive().required().messages({
                'number.base': 'Harga dasar harus berupa angka',
                'number.positive': 'Harga dasar harus lebih besar dari 0',
                'any.required': 'Harga dasar wajib diisi'
            }),
            duration_days: this.JoiSchema.number().integer().min(1).max(10).default(1).messages({
                'number.base': 'Durasi harus berupa angka',
                'number.integer': 'Durasi harus berupa bilangan bulat',
                'number.min': 'Durasi minimal 1 hari',
                'number.max': 'Durasi maksimal 10 hari'
            })
        });

        this.validate(schema, req.body);
        next();
    }

    static update(req, res, next) {
        const paramsSchema = this.JoiSchema.object({
            id: this.JoiSchema.string().required(),
        });

        const bodySchema = this.JoiSchema.object({
            category_id: this.JoiSchema.string().allow(null),
            item_code: this.JoiSchema.string().required().trim().max(10),
            item_name: this.JoiSchema.string().required().trim().max(100),
            description: this.JoiSchema.string().allow(null, '').trim().max(500),
            base_price: this.JoiSchema.number().precision(2).positive().required().messages({
                'number.base': 'Harga dasar harus berupa angka',
                'number.positive': 'Harga dasar harus lebih besar dari 0',
                'any.required': 'Harga dasar wajib diisi'
            }),
            duration_days: this.JoiSchema.number().integer().min(1).max(10).default(1).messages({
                'number.base': 'Durasi harus berupa angka',
                'number.integer': 'Durasi harus berupa bilangan bulat',
                'number.min': 'Durasi minimal 1 hari',
                'number.max': 'Durasi maksimal 10 hari'
            })
        });

        // Validasi multiple sources sekaligus
        this.validateMultiple(
            [paramsSchema, bodySchema],
            [req.params, req.body]
        );
        next();
    }

    static delete(req, res, next) {
        const paramsSchema = this.JoiSchema.object({
            id: this.JoiSchema.string().required(),
        });

        this.validate(paramsSchema, req.params);
        next();
    }
}