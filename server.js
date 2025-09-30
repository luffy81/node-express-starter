/**
 * Modul ini adalah titik masuk utama untuk menjalankan server.
 * Ia mengimpor aplikasi Express dari app.js dan memulai server HTTP.
 */

// require('dotenv').config();
import app from "./app.js";
import debugLib from "debug";
import db from "./src/models/index.js";
import http from "http";

const debug = debugLib("wa-panel-api:server");

/**
 * Normalisasi port menjadi angka, string, atau false.
 */
const normalizePort = (val) => {
    const port = parseInt(val, 10);
    if (isNaN(port)) return val; // named pipe
    if (port >= 0) return port; // port number
    return false;
};

const port = normalizePort(process.env.PORT || '3000');
app.set('port', port);

/**
 * Buat server HTTP.
 */
const server = http.createServer(app);

/**
 * Fungsi untuk memulai server setelah koneksi DB berhasil.
 */
const startServer = async () => {
    try {
        // Jalankan kedua koneksi secara paralel
        await Promise.all([
            db.sequelize.authenticate(),
            // connectMongo()
        ]);
        console.log('Koneksi database berhasil.');
        // Log individual sudah ada di file config masing-masing

        // await db.sequelize.sync({ alter: true });
        // console.log('Semua model berhasil disinkronkan.');

        server.listen(port);

    } catch (error) {
        console.error('Gagal memulai server:', error);
        process.exit(1);
    }
};

/**
 * Event listener untuk server HTTP "error".
 */
const onError = (error) => {
    if (error.syscall !== 'listen') throw error;
    const bind = typeof port === 'string' ? 'Pipe ' + port : 'Port ' + port;
    switch (error.code) {
        case 'EACCES':
            console.error(bind + ' memerlukan hak akses yang lebih tinggi');
            process.exit(1);
            break;
        case 'EADDRINUSE':
            console.error(bind + ' sudah digunakan');
            process.exit(1);
            break;
        default:
            throw error;
    }
};

/**
 * Event listener untuk server HTTP "listening".
 */
const onListening = () => {
    const addr = server.address();
    const bind = typeof addr === 'string' ? 'pipe ' + addr : 'port ' + addr.port;
    debug('Listening on ' + bind);
    console.log('Server berjalan di ' + bind);
    console.log(`Untuk memulai migrasi, kirim request POST ke http://localhost:${port}/migrate`);
};

/**
 * Best Practice: Graceful Shutdown
 */
const shutdown = () => {
    console.log('Menerima sinyal shutdown, menutup koneksi...');
    server.close(() => {
        console.log('Server HTTP ditutup.');
        db.sequelize.close(false).then(() => {
            console.log('Koneksi database ditutup.');
            process.exit(0);
        });
    });
};

// Pasang listener
server.on('error', onError);
server.on('listening', onListening);
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Mulai server
startServer();