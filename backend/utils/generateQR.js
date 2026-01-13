const QRCode = require('qrcode');

const generateQR = async (text) => {
  try {
    return await QRCode.toDataURL(text);
  } catch (err) {
    console.error('QR Code Error:', err);
    return null;
  }
};

module.exports = generateQR;
