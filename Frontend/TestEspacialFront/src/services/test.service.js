const pool = require('../db/pool');

// ── Evaluado ──────────────────────────────────────────────────────────────────

/**
 * Busca un evaluado por su id en la tabla "evaluado".
 * Las columnas vienen del modelo Java generado por OpenXava/Hibernate.
 */
async function buscarEvaluado(id) {
    const result = await pool.query(
        `SELECT id, primernombre, segundonombre, primerapellido, 
                segundoapellido, edad, sexo, estudios, profesion
         FROM evaluado
         WHERE id = $1`,
        [id]
    );
    return result.rows[0] || null;
}

// ── Tests disponibles ─────────────────────────────────────────────────────────

/**
 * Devuelve todos los tests espaciales activos.
 */
async function listarTests() {
    const result = await pool.query(
        `SELECT id, codigo, nombre, descripcion, tiposubtest, tiempominutos
         FROM testespacial
         WHERE activo = true
         ORDER BY nombre`
    );
    return result.rows;
}

/**
 * Devuelve un test por id.
 */
async function buscarTest(testId) {
    const result = await pool.query(
        `SELECT id, codigo, nombre, descripcion, tiposubtest, tiempominutos
         FROM testespacial
         WHERE id = $1`,
        [testId]
    );
    return result.rows[0] || null;
}

// ── Preguntas y opciones ──────────────────────────────────────────────────────

/**
 * Devuelve todas las preguntas activas de un test con sus opciones.
 */
async function obtenerPreguntasConOpciones(testId) {
    // Traer preguntas
    const preguntasRes = await pool.query(
        `SELECT id, numero, enunciado, tiposubtest, rutaimagenbase
         FROM preguntaespacial
         WHERE test_id = $1 AND activo = true
         ORDER BY numero`,
        [testId]
    );
    const preguntas = preguntasRes.rows;

    // Para cada pregunta traer sus opciones
    for (const p of preguntas) {
        const opcionesRes = await pool.query(
            `SELECT id, letra, rutaimagen, correcta
             FROM opcionespacial
             WHERE pregunta_id = $1
             ORDER BY letra`,
            [p.id]
        );
        p.opciones = opcionesRes.rows;
    }

    return preguntas;
}

// ── Aplicación del test ───────────────────────────────────────────────────────

/**
 * Crea una nueva aplicación del test para el evaluado.
 * Devuelve el id de la aplicación creada.
 */
async function crearAplicacion(evaluadoId, testId) {
    const result = await pool.query(
        `INSERT INTO aplicaciontest (evaluado_id, test_id, fechainicio, estado)
         VALUES ($1, $2, NOW(), 'EN_PROCESO')
         RETURNING id`,
        [evaluadoId, testId]
    );
    return result.rows[0].id;
}

/**
 * Guarda la respuesta de una pregunta.
 * Si la opción seleccionada es correcta, marca correcta = true.
 */
/**
 * Guarda la respuesta de una pregunta.
 * Elimina la respuesta anterior si existe para evitar conflictos de base de datos.
 */
async function guardarRespuesta(aplicacionId, preguntaId, opcionId) {
    // 1. Verificar si la opción es correcta
    const opcionRes = await pool.query(
        `SELECT correcta FROM opcionespacial WHERE id = $1`,
        [opcionId]
    );
    const esCorrecta = opcionRes.rows[0]?.correcta || false;

    // 2. Borrar la respuesta anterior de esta pregunta (si el paciente cambió de opinión)
    await pool.query(
        `DELETE FROM respuestaespacial WHERE aplicacion_id = $1 AND pregunta_id = $2`,
        [aplicacionId, preguntaId]
    );

    // 3. Insertar la nueva respuesta
    await pool.query(
        `INSERT INTO respuestaespacial (aplicacion_id, pregunta_id, opcionseleccionada_id, correcta)
         VALUES ($1, $2, $3, $4)`,
        [aplicacionId, preguntaId, opcionId, esCorrecta]
    );

    return esCorrecta;
}
// ── Resultado final ───────────────────────────────────────────────────────────

/**
 * Finaliza la aplicación, calcula el resultado y lo guarda.
 * Devuelve el objeto resultado con aciertos, errores, omitidas y puntaje.
 */
async function finalizarYCalcular(aplicacionId, totalPreguntas) {
    // Contar aciertos
    const aciertosRes = await pool.query(
        `SELECT COUNT(*) AS total
         FROM respuestaespacial
         WHERE aplicacion_id = $1 AND correcta = true`,
        [aplicacionId]
    );
    const aciertos = parseInt(aciertosRes.rows[0].total);

    // Contar respuestas dadas
    const respuestasRes = await pool.query(
        `SELECT COUNT(*) AS total
         FROM respuestaespacial
         WHERE aplicacion_id = $1`,
        [aplicacionId]
    );
    const respondidas = parseInt(respuestasRes.rows[0].total);

    const errores   = respondidas - aciertos;
    const omitidas  = totalPreguntas - respondidas;
    const puntaje   = aciertos;

    // Guardar resultado
    await pool.query(
        `INSERT INTO resultadotest (aplicacion_id, aciertos, errores, omitidas, puntajedirecto)
         VALUES ($1, $2, $3, $4, $5)`,
        [aplicacionId, aciertos, errores, omitidas, puntaje]
    );

    // Marcar aplicación como finalizada
    await pool.query(
        `UPDATE aplicaciontest
         SET estado = 'FINALIZADA', fechafinal = NOW()
         WHERE id = $1`,
        [aplicacionId]
    );

    return { aciertos, errores, omitidas, puntajeDirecto: puntaje };
}

/**
 * Obtiene el resultado guardado de una aplicación.
 */
async function obtenerResultado(aplicacionId) {
    const result = await pool.query(
        `SELECT r.aciertos, r.errores, r.omitidas, r.puntajedirecto,
                e.primernombre, e.primerapellido,
                t.nombre AS testnombre, t.tiposubtest
         FROM resultadotest r
         JOIN aplicaciontest a ON a.id = r.aplicacion_id
         JOIN evaluado e       ON e.id = a.evaluado_id
         JOIN testespacial t   ON t.id = a.test_id
         WHERE r.aplicacion_id = $1`,
        [aplicacionId]
    );
    return result.rows[0] || null;
}

module.exports = {
    buscarEvaluado,
    listarTests,
    buscarTest,
    obtenerPreguntasConOpciones,
    crearAplicacion,
    guardarRespuesta,
    finalizarYCalcular,
    obtenerResultado
};
