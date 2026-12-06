
const express = require('express');

const controlador = require('../controllers/inscripciones.controller');

const {
    verificarToken
} = require('../middlewares/auth');

const router = express.Router();

// Inscripción protegida: requiere iniciar sesión
router.post(
    '/:id/inscripcion',
    verificarToken,
    controlador.inscribir
);

module.exports = router;
