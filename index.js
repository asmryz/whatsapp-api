const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: 'main',
        dataPath: './sessions'
    }),

    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage'
        ]
    }
});

client.on('qr', qr => {
    console.log('\nScan this QR code with WhatsApp:\n');

    qrcode.generate(qr, {
        small: true
    });
});

client.on('authenticated', () => {
    console.log('✅ WhatsApp authenticated');
});

client.on('ready', () => {
    console.log('✅ WhatsApp client ready');
});

client.on('auth_failure', error => {
    console.error('❌ Authentication failed:', error);
});

client.on('disconnected', reason => {
    console.log('⚠️ WhatsApp disconnected:', reason);
});

client.on('message', async (msg) => {
    console.log('Incoming ID:', msg.from);

    let sender = msg.from;

    if (msg.from.endsWith('@lid')) {
        try {
            const result = await client.getContactLidAndPhone([
                msg.from
            ]);

            console.log('LID conversion:', result);

            if (result && result.length > 0) {
                sender = result[0].pn;
            }

        } catch (error) {
            console.error('LID conversion failed:', error);
        }
    }

    console.log('Sender:', sender);
    console.log('Message:', msg.body);
});

console.log('Starting WhatsApp...');
client.initialize().catch(error => {
    console.error('Failed to initialize WhatsApp client:', error);
    process.exit(1);
});