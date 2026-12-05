
const jwt = require('jsonwebtoken');

// Middleware para verificar el token JWT
function verificarToken(req, res, next) {
    try {
        // Obtener el token del encabezado Authorization
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Acceso denegado. Debes iniciar sesión.'
            });
        }

        // Extraer el token
        const token = authorization.split(' ')[1];

        // Verificar que exista la clave secreta
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                mensaje: 'Error de configuración del servidor.'
            });
        }

        // Verificar y decodificar el token
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        // Guardar los datos del usuario en la solicitud
        req.usuario = usuario;

        // Continuar con la siguiente función
        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: 'Token inválido o expirado.'
        });
    }
}

// Middleware para permitir únicamente organizadores
function soloOrganizador(req, res, next) {

    if (!req.usuario) {
        return res.status(401).json({
            mensaje: 'Debes iniciar sesión.'
        });
    }

    if (req.usuario.rol !== 'organizador') {
        return res.status(403).json({
            mensaje: 'No tienes permisos. Se requiere el rol organizador.'
        });
    }

    next();
}

module.exports = {
    verificarToken,
    soloOrganizador
};
