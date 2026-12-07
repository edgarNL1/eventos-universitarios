
const express = require('express');
const controlador = require('../controllers/eventos.controller');

const {
    verificarToken,
    soloOrganizador
} = require('../middlewares/auth');

const router = express.Router();

// Rutas públicas: cualquier persona puede consultar eventos
router.get('/', controlador.listar);
router.get('/:id', controlador.obtener);

// Rutas privadas: solamente organizadores
router.post(
    '/',
    verificarToken,
    soloOrganizador,
    controlador.crear
);

router.put(
    '/:id',
    verificarToken,
    soloOrganizador,
    controlador.actualizar
);

router.delete(
    '/:id',
    verificarToken,
    soloOrganizador,
    controlador.eliminar
);

module.exports = router;
