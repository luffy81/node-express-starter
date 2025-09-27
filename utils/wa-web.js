const makeWASocket = require('@whiskeysockets/baileys').default;
const { useMultiFileAuthState } = require('@whiskeysockets/baileys');

const startWhatsApp = async({deviceId, io}) => {
    const { state, saveCreds } = await useMultiFileAuthState(`./auth/${deviceId}`);

    const sock = makeWASocket({
        auth: state,
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', async (update) => {
        const { connection, qr } = update;
        if (qr) {
            console.log('QR Received');
            io.emit(`qr:${deviceId}`, qr);
        }
        if (connection === 'close') {
            console.log('Connection closed, reconnecting...');
            await startWhatsApp({deviceId, io});
        }
    });

    sock.ev.on('messages.upsert', (m) => {
        console.log('Message received:', m);
    });
}

module.exports = {
    startWhatsApp
}
