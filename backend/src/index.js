require('dotenv').config();

const express = require('express');
const cors = require('cors');

const {
    verificarToken,
    soloOrganizador
} = require('./middlewares/auth');

const app = express();

app.use(cors());
app.use(express.json());

// Ruta de salud
app.get('/api/salud', (req, res) => {
    res.json({ ok: true });
});

// Rutas principales
app.use('/api/auth', require('./routes/auth.routes'));
// Inscripciones primero, para que /cupos y /mis-inscripciones no los capture /:id
app.use('/api/eventos', require('./routes/inscripciones.routes'));
app.use('/api/eventos', require('./routes/eventos.routes'));

// Ruta protegida: cualquier usuario autenticado
app.get('/api/prueba/privada', verificarToken, (req, res) => {
    res.json({
        mensaje: 'Acceso autorizado. Token válido.',
        usuario: req.usuario
    });
});

// Ruta protegida: solamente organizadores
app.get(
    '/api/prueba/organizador',
    verificarToken,
    soloOrganizador,
    (req, res) => {
        res.json({
            mensaje: 'Acceso autorizado. Eres organizador.',
            usuario: req.usuario
        });
    }
);

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log('API en http://localhost:' + PORT);
});