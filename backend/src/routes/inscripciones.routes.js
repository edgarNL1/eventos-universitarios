const express = require('express');

const controlador = require('../controllers/inscripciones.controller');

const {
    verificarToken,
    soloOrganizador
} = require('../middlewares/auth');

const router = express.Router();

// Inscripción protegida: requiere iniciar sesión
router.post(
    '/:id/inscripcion',
    verificarToken,
    controlador.inscribir
);

// Cancelar mi inscripción (libera el cupo)
router.delete('/:id/inscripcion', verificarToken, controlador.cancelar);

// Solo organizador: ver inscritos y marcar asistencia
router.get('/:id/inscritos', verificarToken, soloOrganizador, controlador.listarInscritos);
router.patch('/:id/inscritos/:usuarioId/asistencia', verificarToken, soloOrganizador, controlador.marcarAsistencia);

module.exports = router;