
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../data/usuarios');

const router = express.Router();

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

        // 2. Validar tipos de datos
        if (
            typeof nombre !== 'string' ||
            typeof correo !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                mensaje: 'Los datos enviados no son válidos'
            });
        }

        // 3. Validar nombre y correo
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

        // 5. Validar rol
        // Por defecto, el usuario será estudiante.
        // No se permite registrarse directamente como organizador.
        if (rol && rol !== 'estudiante') {
            return res.status(403).json({
                mensaje: 'El rol organizador debe ser asignado por un administrador'
            });
        }

        const rolUsuario = 'estudiante';

        // 6. Comprobar si el correo ya existe
        const usuarioExistente = db.usuarios.find(
            usuario => usuario.correo === correoNormalizado
        );

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: 'El correo ya está registrado'
            });
        }

        // 7. Cifrar contraseña con bcrypt
        const passwordCifrada = await bcrypt.hash(password, 10);

        // 8. Crear usuario
        const nuevoUsuario = {
            id: db.siguienteId++,
            nombre: nombreLimpio,
            correo: correoNormalizado,
            password: passwordCifrada,
            rol: rolUsuario
        };

        // 9. Guardar usuario
        db.usuarios.push(nuevoUsuario);

        // 10. Responder sin mostrar contraseña
        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: {
                id: nuevoUsuario.id,
                nombre: nuevoUsuario.nombre,
                correo: nuevoUsuario.correo,
                rol: nuevoUsuario.rol
            }
        });

    } catch (error) {
        console.error('Error en el registro:', error);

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

        // 3. Buscar usuario
        const usuario = db.usuarios.find(
            u => u.correo === correoNormalizado
        );

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // 4. Comparar contraseña con bcrypt
        const passwordCorrecta = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        // 5. Comprobar clave secreta JWT
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                mensaje: 'La clave JWT_SECRET no está configurada'
            });
        }

        // 6. Generar token JWT
        const token = jwt.sign(
            {
                id: usuario.id,
                correo: usuario.correo,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '2h'
            }
        );

        // 7. Responder con token y datos del usuario
        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso',
            token: token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en el login:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
});


// ==========================================
// EXPORTAR RUTAS
// ==========================================

module.exports = router;
