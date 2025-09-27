import Joi from 'joi';
import { ErrorInvalidParameterException } from '../../exceptions/error-invalid-parameter.exception.js';

const indonesianMessages = {
    'any.required': '{#label} wajib diisi.',
    'string.base': '{#label} harus berupa teks.',
    'string.empty': '{#label} tidak boleh kosong.',
    'string.min': '{#label} harus memiliki minimal {#limit} karakter.',
    'string.max': '{#label} tidak boleh lebih dari {#limit} karakter.',
    'string.pattern.base': '{#label} tidak sesuai dengan format yang diminta.',
    'string.email': '{#label} harus berupa email yang valid.',
    'number.base': '{#label} harus berupa angka.',
    'number.min': '{#label} harus lebih besar atau sama dengan {#limit}.',
    'number.max': '{#label} harus lebih kecil atau sama dengan {#limit}.',
    'array.base': '{#label} harus berupa array.',
    'array.min': '{#label} harus memiliki setidaknya {#limit} item.',
    'date.base': '{#label} harus berupa tanggal yang valid.',
    'date.format': '{#label} harus sesuai format {#format}.',
    'boolean.base': '{#label} harus berupa nilai boolean (true atau false).',
    'object.unknown': '{#label} tidak diperbolehkan.',
};

class Validation {
    #formattedErrors(error) {
        return error.details.map((err) => ({
            field: err.path[0],
            message: err.message
        }));
    }

    static JoiSchema = Joi.defaults((schema) =>
        schema.messages(indonesianMessages)
    );

    static validate(schema, data, options = { abortEarly: false }) {
        const { error } = schema.validate(data, options);
        if (error) {
            throw new ErrorInvalidParameterException({
                data: this.#formattedErrors(error)
            });
        }
    }

    // Method untuk validasi multiple sources (params, body, query)
    static validateMultiple(schemas, dataObjects, options = { abortEarly: false }) {
        let allErrors = [];

        schemas.forEach((schema, index) => {
            const { error } = schema.validate(dataObjects[index], options);
            if (error) {
                allErrors = allErrors.concat(error.details);
            }
        });

        if (allErrors.length > 0) {
            throw new ErrorInvalidParameterException({
                data: this.#formattedErrors({ details: allErrors })
            });
        }
    }
}

// Ekspor yang benar
export default Validation;
// export const JoiSchema = Validation.JoiSchema;
// export const formattedErrors = Validation.formattedErrors;