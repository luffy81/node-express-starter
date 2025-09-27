import 'dotenv/config';
import express from "express";
import logger from "morgan";
import cors from "cors";
import helmet from 'helmet';

import authRoutes from "./routes/auth/index.js";
import adminRoutes from "./routes/admin/index.js";
import { urlValidation, handleErrors } from "./exceptions/index.js";

const app = express();

// CORS configuration
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:8080',
    credentials: false,
    maxAge: 86400,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

// Middleware Helmet dengan konfigurasi
// Helmet Basic Configuration untuk API
app.use(helmet({
    // Nonaktifkan CSP untuk API karena biasanya tidak perlu
    contentSecurityPolicy: false,

    // Nonaktifkan COEP karena biasanya tidak diperlukan untuk API
    crossOriginEmbedderPolicy: false,

    // HSTS - hanya aktif di production
    hsts: process.env.NODE_ENV === 'production' ? {
        maxAge: 31536000, // 1 tahun
        includeSubDomains: true,
        preload: true
    } : false,

    // Frameguard - melindungi dari clickjacking
    frameguard: {
        action: 'deny'
    },

    // Referrer Policy
    referrerPolicy: {
        policy: 'no-referrer'
    },

    // DNS Prefetch Control
    dnsPrefetchControl: {
        allow: false
    }
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/auth', authRoutes);
app.use('/admin-page', adminRoutes);

app.use(urlValidation);
app.use(handleErrors);

// ESM export
export default app;