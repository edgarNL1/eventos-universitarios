const express = require('express')
const controlador = require('../controllers/eventos.controller')

const router = express.Router()

router.get('/', controlador.listar)
router.get('/:id', controlador.obtener)

// Cuando Oscar suba los middlewares a main, proteger estas rutas con
// verificarToken y soloOrganizador, por ejemplo:
// router.post('/', verificarToken, soloOrganizador, controlador.crear)
router.post('/', controlador.crear)
router.put('/:id', controlador.actualizar)
router.delete('/:id', controlador.eliminar)

module.exports = router