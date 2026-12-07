
const { createClient } = require('@supabase/supabase-js');
const supabase = require('../config/supabase');

// ==========================================
// MIDDLEWARE: VERIFICAR TOKEN
// ==========================================

async function verificarToken(req, res, next) {
    try {
        // 1. Obtener el encabezado Authorization
        const authorization = req.headers.authorization;

        if (!authorization || !authorization.startsWith('Bearer ')) {
            return res.status(401).json({
                mensaje: 'Acceso denegado. Debes iniciar sesión.'
            });
        }

        // 2. Extraer el token
        const token = authorization.substring(7).trim();

        if (!token) {
            return res.status(401).json({
                mensaje: 'Token no proporcionado.'
            });
        }

        // 3. Verificar el token con Supabase Auth
        const { data: usuarioData, error: errorAuth } =
            await supabase.auth.getUser(token);

        if (errorAuth || !usuarioData.user) {
            return res.status(401).json({
                mensaje: 'Token inválido o expirado.'
            });
        }

        const usuarioAuth = usuarioData.user;

        // 4. Crear cliente con el token del usuario
        const clienteUsuario = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_PUBLISHABLE_KEY,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                },
                auth: {
                    persistSession: false,
                    autoRefreshToken: false,
                    detectSessionInUrl: false
                }
            }
        );

        // 5. Consultar el perfil y el rol en la base de datos
        const { data: perfil, error: errorPerfil } = await clienteUsuario
            .from('profiles')
            .select('id, nombre, correo, rol')
            .eq('id', usuarioAuth.id)
            .maybeSingle();

        if (errorPerfil) {
            console.error('Error al consultar perfil:', errorPerfil.message);

            return res.status(500).json({
                mensaje: 'No se pudo verificar el perfil del usuario.'
            });
        }

        if (!perfil) {
            return res.status(403).json({
                mensaje: 'El usuario no tiene un perfil registrado.'
            });
        }

        // 6. Guardar el usuario autenticado en la solicitud
        req.usuario = {
            id: perfil.id,
            nombre: perfil.nombre,
            correo: perfil.correo,
            rol: perfil.rol
        };

        // 7. Continuar
        next();

    } catch (error) {
        console.error('Error en verificarToken:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al verificar la autenticación.'
        });
    }
}


// ==========================================
// MIDDLEWARE: SOLO ORGANIZADOR
// ==========================================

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


// ==========================================
// EXPORTAR MIDDLEWARES
// ==========================================

module.exports = {
    verificarToken,
    soloOrganizador
};
