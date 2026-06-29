const API = 'http://localhost:3000/api';

window.addEventListener('DOMContentLoaded', async () => {
    const params = new URLSearchParams(window.location.search);
    const aplicacionId = params.get('aplicacionId');

    if (!aplicacionId) {
        alert('No se encontró la aplicación. Regresa al inicio.');
        window.location.href = 'index.html';
        return;
    }

    try {
        const res = await fetch(`${API}/resultado/${aplicacionId}`);
        if (!res.ok) {
            alert('No se encontró el resultado. Intenta de nuevo.');
            return;
        }

        const r = await res.json();

        // Datos del evaluado y test
        document.getElementById('nombreEvaluado').textContent =
            `${r.primernombre} ${r.primerapellido}`;
        document.getElementById('nombreTest').textContent = r.testnombre;
        document.getElementById('tipoTest').textContent =
            r.tiposubtest?.replace('_', ' ') || '—';

        // Puntaje
        document.getElementById('puntajeDirecto').textContent = r.puntajedirecto;
        document.getElementById('aciertos').textContent  = r.aciertos;
        document.getElementById('errores').textContent   = r.errores;
        document.getElementById('omitidas').textContent  = r.omitidas;

        // Nivel textual
        document.getElementById('nivelTexto').textContent = clasificarNivel(r.puntajedirecto);

    } catch (err) {
        console.error('Error al obtener resultado:', err);
        alert('Error de conexión al cargar el resultado.');
    }
});

/**
 * Clasifica el nivel según el puntaje directo.
 * Ajusta los rangos según la escala que indique tu profesor.
 */
/**
 * Clasifica el nivel según el puntaje directo (Escala para 5 preguntas).
 */
function clasificarNivel(puntaje) {
    if (puntaje === 5) return '⭐ Nivel Muy Alto';
    if (puntaje === 4) return '🔵 Nivel Alto';
    if (puntaje === 3) return '🟡 Nivel Medio';
    if (puntaje >= 1)  return '🟠 Nivel Bajo';
    return '🔴 Nivel Muy Bajo';
}
