const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

const client = jwksClient({
  jwksUri: 'https://sscqrvgfszvahkexzfeh.supabase.co/auth/v1/.well-known/jwks.json'
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, function(err, key) {
    var signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Token missing' });

    // Deteksi jika request dari aplikasi mobile (Flutter/Dart)
    const userAgent = req.headers['user-agent'] || '';
    const isMobile = userAgent.includes('Dart');

    // Verifikasi otomatis pakai kunci dari URL Supabase
    jwt.verify(token, getKey, { 
        algorithms: ['ES256'],
        ignoreExpiration: isMobile // Abaikan kedaluwarsa JWT jika dari mobile
    }, (err, user) => {
        if (err) {
            console.error("JWT Error:", err.message);
            return res.status(403).json({ message: 'Token tidak valid' });
        }
        req.user = { id: user.sub };
        next();
    });
};

module.exports = authenticateToken;
