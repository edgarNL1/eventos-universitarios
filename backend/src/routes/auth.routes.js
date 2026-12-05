
const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const supabase = require('../config/supabase');

const router = express.Router();

// Cliente que consulta el perfil usando el token del usuario.
// Esto permite respetar las políticas RLS.
function crearClienteUsuario(token) {
    return createClient(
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
}

// ==========================================
// REGISTRO DE USUARIOS
// POST /api/auth/register
// ==========================================

router.post('/register', async (req, res) => {
    try {
        const { nombre, correo, password, rol } = req.body;

        // 1. Validar campos obligatorios
        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Nombre, correo y contraseña son obligatorios'
            });
        }

        // 2. Validar tipos
        if (
            typeof nombre !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        // 3. Normalizar datos
        const nombreLimpio = nombre.trim();
        const correoNormalizado = correo.trim().toLowerCase();

        if (!nombreLimpio || !correoNormalizado) {
            return res.status(400).json({
                mensaje: 'El nombre y el correo no pueden estar vacíos'
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoNormalizado)) {
            return res.status(400).json({
                mensaje: 'El formato del correo no es válido'
            });
        }

        // 4. Validar contraseña
        if (password.length < 6) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        // 5. Impedir registro público como organizador
        if (rol && rol !== 'estudiante') {
            return res.status(403).json({
                mensaje: 'El rol organizador debe ser asignado por un administrador'
            });
        }

        // 6. Registrar en Supabase Auth
        const { data, error } = await supabase.auth.signUp({
            email: correoNormalizado,
            password: password,
            options: {
                data: {
                    nombre: nombreLimpio
                }
            }
        });

        if (error) {
            console.error('Error de Supabase en registro:', error.message);

            if (
                error.message.toLowerCase().includes('already registered') ||
                error.message.toLowerCase().includes('already exists')
            ) {
                return res.status(409).json({
                    mensaje: 'El correo ya está registrado'
                });
            }

            return res.status(400).json({
                mensaje: 'No se pudo registrar el usuario. Verifica los datos.'
            });
        }

        if (!data.user) {
            return res.status(400).json({
                mensaje: 'No se pudo crear la cuenta'
            });
        }

        // El trigger crea automáticamente el perfil como estudiante.
        return res.status(201).json({
            mensaje: data.session
                ? 'Usuario registrado correctamente'
                : 'Usuario registrado. Revisa tu correo para confirmar la cuenta.',
            usuario: {
                id: data.user.id,
                nombre: nombreLimpio,
                correo: data.user.email,
                rol: 'estudiante'
            },
            requiereConfirmacion: !data.session,
            token: data.session?.access_token || null
        });

    } catch (error) {
        console.error('Error en el registro:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al registrar el usuario'
        });
    }
});


// ==========================================
// INICIO DE SESIÓN
// POST /api/auth/login
// ==========================================

router.post('/login', async (req, res) => {
    try {
        const { correo, password } = req.body;

        // 1. Validar campos
        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Correo y contraseña son obligatorios'
            });
        }

        if (
            typeof correo !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        // 2. Normalizar correo
        const correoNormalizado = correo.trim().toLowerCase();

        // 3. Iniciar sesión con Supabase Auth
        const { data, error } = await supabase.auth.signInWithPassword({
            email: correoNormalizado,
            password: password
        });

        if (error || !data.session || !data.user) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const token = data.session.access_token;

        // 4. Consultar el perfil usando el token del usuario
        const clienteUsuario = crearClienteUsuario(token);

        const { data: perfil, error: errorPerfil } = await clienteUsuario
            .from('profiles')
            .select('id, nombre, correo, rol')
            .eq('id', data.user.id)
            .maybeSingle();

        if (errorPerfil) {
            console.error('Error al consultar perfil:', errorPerfil.message);

            return res.status(500).json({
                mensaje: 'No se pudo consultar el perfil del usuario'
            });
        }

        if (!perfil) {
            return res.status(403).json({
                mensaje: 'La cuenta no tiene un perfil registrado'
            });
        }

        // 5. Responder con el token de Supabase y el perfil
        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token: token,
            usuario: {
                id: perfil.id,
                nombre: perfil.nombre,
                correo: perfil.correo,
                rol: perfil.rol
            }
        });

    } catch (error) {
        console.error('Error en el login:', error.message);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
});

module.exports = router;
