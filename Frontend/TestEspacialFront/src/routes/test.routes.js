const express = require('express');
const router = express.Router();
const controller = require('../controllers/test.controller');

// Evaluado
router.get('/evaluado/:id', controller.getEvaluado);

// Tests
router.get('/tests', controller.getTests);
router.get('/test/:testId/preguntas', controller.getPreguntas);

// Flujo del test
router.post('/aplicacion', controller.crearAplicacion);
router.post('/respuesta', controller.guardarRespuesta);
router.post('/finalizar', controller.finalizar);
router.get('/resultado/:aplicacionId', controller.getResultado);

module.exports = router;
