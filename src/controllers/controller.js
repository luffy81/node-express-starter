export default class Controller {
    constructor() {}

    /**
     * Format response dasar
     */
    formatResponse(options = {}) {
        const {
            success = false,
            message = "",
            data = null,
            meta = {},
            errors = null
        } = options;

        return {
            success,
            message,
            data,
            meta,
            errors
        };
    }

    /**
     * Response sukses umum (200 OK)
     */
    success(res, data = null, message = "Permintaan berhasil.", meta = {}) {
        return res.status(200).json(
            this.formatResponse({
                success: true,
                message,
                data,
                meta: {
                    timestamp: new Date().toISOString(),
                    ...meta
                }
            })
        );
    }

    /**
     * Response sukses untuk pembuatan resource (201 Created)
     */
    successCreate(res, data = null, message = "Data berhasil dibuat.", meta = {}) {
        return res.status(201).json(
            this.formatResponse({
                success: true,
                message,
                data,
                meta: {
                    timestamp: new Date().toISOString(),
                    ...meta
                }
            })
        );
    }

    /**
     * Response sukses untuk update resource (200 OK)
     */
    successUpdate(res, data = null, message = "Data berhasil diperbarui.", meta = {}) {
        return res.status(200).json(
            this.formatResponse({
                success: true,
                message,
                data,
                meta: {
                    timestamp: new Date().toISOString(),
                    ...meta
                }
            })
        );
    }

    /**
     * Response sukses untuk delete resource (200 OK atau 204 No Content)
     */
    successDelete(res, message = "Data berhasil dihapus.", useNoContent = false, meta = {}) {
        if (useNoContent) {
            return res.status(204).send();
        }

        return res.status(200).json(
            this.formatResponse({
                success: true,
                message,
                data: null,
                meta: {
                    timestamp: new Date().toISOString(),
                    ...meta
                }
            })
        );
    }

    /**
     * Response error - untuk error custom yang tidak menggunakan exception
     */
    error(res, options = {}) {
        const {
            code = 500,
            message = "Terjadi kesalahan internal.",
            errors = null,
            meta = {}
        } = options;

        // Generate reference ID untuk error custom
        const referenceId = crypto.randomUUID();

        return res.status(code).json(
            this.formatResponse({
                success: false,
                message: code >= 500 ?
                    `Terjadi kesalahan sistem. Silakan laporkan dengan reference ID: ${referenceId}` :
                    message,
                data: null,
                meta: {
                    reference_id: referenceId,
                    timestamp: new Date().toISOString(),
                    ...(code >= 500 ? { support_url: "https://support.example.com/error-report" } : {}),
                    ...meta
                },
                errors: code < 500 ? errors : null // Hanya tampilkan errors untuk client error
            })
        );
    }
}