const crypto = require('crypto');
require('dotenv').config();
const logger = require('../config/logger');

// Must be 32 bytes for AES-256
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.scryptSync(process.env.JWT_SECRET || 'fallback-secret', 'salt', 32);
const IV_LENGTH = 16;

function encrypt(text) {
    if (!text || text === '') return text;
    try {
        let iv = crypto.randomBytes(IV_LENGTH);
        let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (err) {
        logger.error('Encryption error:', { error: err.message });
        return text;
    }
}

function decrypt(text) {
    if (!text || text === '' || !text.includes(':')) return text;
    try {
        let textParts = text.split(':');
        let iv = Buffer.from(textParts.shift(), 'hex');
        let encryptedText = Buffer.from(textParts.join(':'), 'hex');
        let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch (err) {
        logger.error('Decryption error:', { error: err.message });
        return text; // Return as is if decryption fails (e.g. it wasn't encrypted but just had a colon, though unlikely)
    }
}

module.exports = { encrypt, decrypt };
