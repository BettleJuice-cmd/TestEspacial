const service = require('../services/test.service');

// GET /api/evaluado/:id
async function getEvaluado(req, res) {
    try {
        const evaluado = await service.buscarEvaluado(req.params.id);
        if (!evaluado) return res.status(404).json({ error: 'Evaluado no encontrado' });
        res.json(evaluado);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al buscar evaluado' });
    }
}

// GET /api/tests
async function getTests(req, res) {
    try {
        const tests = await service.listarTests();
        res.json(tests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al listar tests' });
    }
}

// GET /api/test/:testId/preguntas
async function getPreguntas(req, res) {
    try {
        const preguntas = await service.obtenerPreguntasConOpciones(req.params.testId);
        res.json(preguntas);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener preguntas' });
    }
}

// POST /api/aplicacion  →  { evaluadoId, testId }
async function crearAplicacion(req, res) {
    try {
        const { evaluadoId, testId } = req.body;
        const aplicacionId = await service.crearAplicacion(evaluadoId, testId);
        res.json({ aplicacionId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al crear aplicacion' });
    }
}

// POST /api/respuesta  →  { aplicacionId, preguntaId, opcionId }
async function guardarRespuesta(req, res) {
    try {
        const { aplicacionId, preguntaId, opcionId } = req.body;
        const correcta = await service.guardarRespuesta(aplicacionId, preguntaId, opcionId);
        res.json({ correcta });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al guardar respuesta' });
    }
}

// POST /api/finalizar  →  { aplicacionId, totalPreguntas }
async function finalizar(req, res) {
    try {
        const { aplicacionId, totalPreguntas } = req.body;
        const resultado = await service.finalizarYCalcular(aplicacionId, totalPreguntas);
        res.json(resultado);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al finalizar test' });
    }
}

// GET /api/resultado/:aplicacionId
async function getResultado(req, res) {
    try {
        const resultado = await service.obtenerResultado(req.params.aplicacionId);
        if (!resultado) return res.status(404).json({ error: 'Resultado no encontrado' });
        res.json(resultado);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al obtener resultado' });
    }
}

module.exports = {
    getEvaluado,
    getTests,
    getPreguntas,
    crearAplicacion,
    guardarRespuesta,
    finalizar,
    getResultado
};
