import Validation from './validation.js';
class AuthValidation extends Validation {
    constructor() {
        super();
    }

    static login(req, res, next) {
        const schema = this.JoiSchema.object({
            email: this.JoiSchema.string().email().required().trim(),
            password: this.JoiSchema.string().required().trim(),
        });

        this.validate(schema, req.body);
        next();
    }

    static update(req, res, next) {
        const schema = this.JoiSchema.object({
            username: this.JoiSchema.string().min(3).required(),
            password: this.JoiSchema.string().min(6).allow(''),
            confirm_password: this.JoiSchema.string()
                .valid(this.JoiSchema.ref('password'))
                .messages({
                    'any.only': 'Passwords do not match',
                }),
            nama_admin: this.JoiSchema.string().min(3).required(),
            email: this.JoiSchema.string().email().required()
                .messages({
                    'string.email': 'Please enter a valid email address',
                    'string.empty': 'Email is required',
                }),
            status_aktif: this.JoiSchema.boolean().required()
                .messages({
                    'boolean.base': 'Status Aktif must be a boolean value',
                }),
            no_hp: this.JoiSchema.string()
                .pattern(/^[0-9]+$/)
                .messages({
                    'string.pattern.base': 'Phone number can only contain digits',
                }),
            role: this.JoiSchema.string().length(6),
        });

        this.validate(schema, req.body);
        next();
    }
}

export default AuthValidation;