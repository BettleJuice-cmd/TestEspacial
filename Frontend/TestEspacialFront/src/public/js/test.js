const API = 'http://localhost:3000/api';

let preguntas       = [];
let indiceActual    = 0;
let respuestas      = {};   // { preguntaId: opcionId }
let aplicacionId    = null;
let testId          = null;
let tiempoLimite    = 0;    // minutos
let segundosTranscurridos = 0;
let intervaloCrono  = null;

// ── Inicialización ────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', async () => {
    aplicacionId = sessionStorage.getItem('aplicacionId');
    testId       = sessionStorage.getItem('testId');

    if (!aplicacionId || !testId) {
        alert('Sesión no válida. Regresa al inicio.');
        window.location.href = 'index.html';
        return;
    }

    await cargarPreguntas();
    iniciarCronometro();
});

async function cargarPreguntas() {
    try {
        const res = await fetch(`${API}/test/${testId}/preguntas`);
        preguntas = await res.json();

        if (preguntas.length === 0) {
            alert('Este test no tiene preguntas cargadas todavía.');
            window.location.href = 'index.html';
            return;
        }

        // Título del test
        const testRes = await fetch(`${API}/tests`);
        const tests = await testRes.json();
        const test = tests.find(t => t.id == testId);
        if (test) {
            document.getElementById('tituloTest').textContent = test.nombre;
            tiempoLimite = test.tiempominutos || 0;
        }

        mostrarPregunta(0);

    } catch (err) {
        console.error('Error al cargar preguntas:', err);
        alert('Error al cargar las preguntas. Verifica el servidor.');
    }
}

// ── Mostrar pregunta actual ───────────────────────────────────────────────────

function mostrarPregunta(idx) {
    const p = preguntas[idx];
    const total = preguntas.length;

    // Progreso
    document.getElementById('progreso').textContent = `Pregunta ${idx + 1} de ${total}`;
    document.getElementById('numeroPregunta').textContent = `Pregunta ${p.numero}`;
    document.getElementById('tipoPregunta').textContent =
        p.tiposubtest === 'FIGURAS_IDENTICAS' ? 'Figuras Idénticas' : 'Desplazamiento';

    // Barra de progreso
    const pct = ((idx + 1) / total) * 100;
    document.getElementById('barraFill').style.width = `${pct}%`;

    // Enunciado
    document.getElementById('enunciado').textContent = p.enunciado || '';

    // Figura base
    const img = document.getElementById('figuraBase');
    const placeholder = document.getElementById('figuraBasePlaceholder');
    if (p.rutaimagenbase) {
        img.src = p.rutaimagenbase;
        img.style.display = 'block';
        placeholder.style.display = 'none';
    } else {
        img.style.display = 'none';
        placeholder.style.display = 'flex';
    }

    // Opciones
    const contenedor = document.getElementById('opciones');
    contenedor.innerHTML = '';
    p.opciones.forEach(op => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'opcion-card';
        tarjeta.dataset.opcionId = op.id;

        // Marcar si ya fue seleccionada antes
        if (respuestas[p.id] == op.id) {
            tarjeta.classList.add('seleccionada');
        }

        // Letra de la opción
        const letra = document.createElement('span');
        letra.className = 'opcion-letra';
        letra.textContent = op.letra;
        tarjeta.appendChild(letra);

        // Imagen de la opción
        if (op.rutaimagen) {
            const imgOp = document.createElement('img');
            imgOp.src = op.rutaimagen;
            imgOp.alt = `Opción ${op.letra}`;
            imgOp.className = 'opcion-imagen';
            imgOp.onerror = () => {
                imgOp.style.display = 'none';
                const ph = document.createElement('div');
                ph.className = 'opcion-placeholder';
                ph.textContent = `[ Opción ${op.letra} ]`;
                tarjeta.appendChild(ph);
            };
            tarjeta.appendChild(imgOp);
        } else {
            const ph = document.createElement('div');
            ph.className = 'opcion-placeholder';
            ph.textContent = `[ Opción ${op.letra} ]`;
            tarjeta.appendChild(ph);
        }

        tarjeta.addEventListener('click', () => seleccionarOpcion(p.id, op.id, tarjeta));
        contenedor.appendChild(tarjeta);
    });

    // Botones de navegación
    document.getElementById('btnAnterior').style.visibility = idx === 0 ? 'hidden' : 'visible';

    const esUltima = idx === total - 1;
    document.getElementById('btnSiguiente').classList.toggle('oculto', esUltima);
    document.getElementById('btnFinalizar').classList.toggle('oculto', !esUltima);
}

// ── Selección de opción ───────────────────────────────────────────────────────

async function seleccionarOpcion(preguntaId, opcionId, tarjetaElem) {
    // Deseleccionar todas las tarjetas de esta pregunta
    document.querySelectorAll('.opcion-card').forEach(t => t.classList.remove('seleccionada'));
    tarjetaElem.classList.add('seleccionada');

    // Guardar en memoria
    respuestas[preguntaId] = opcionId;

    // Enviar al servidor
    try {
        await fetch(`${API}/respuesta`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ aplicacionId, preguntaId, opcionId })
        });
    } catch (err) {
        console.error('Error al guardar respuesta:', err);
    }
}

// ── Navegación ────────────────────────────────────────────────────────────────

function siguiente() {
    if (indiceActual < preguntas.length - 1) {
        indiceActual++;
        mostrarPregunta(indiceActual);
    }
}

function anterior() {
    if (indiceActual > 0) {
        indiceActual--;
        mostrarPregunta(indiceActual);
    }
}

async function finalizar() {
    const sinResponder = preguntas.filter(p => !respuestas[p.id]).length;

    if (sinResponder > 0) {
        const confirmar = confirm(
            `Tienes ${sinResponder} pregunta(s) sin responder. ¿Deseas finalizar de todas formas?`
        );
        if (!confirmar) return;
    }

    clearInterval(intervaloCrono);

    try {
        await fetch(`${API}/finalizar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                aplicacionId,
                totalPreguntas: preguntas.length
            })
        });

        window.location.href = `resumen.html?aplicacionId=${aplicacionId}`;

    } catch (err) {
        alert('Error al finalizar el test. Intenta de nuevo.');
        console.error(err);
    }
}

// ── Cronómetro ────────────────────────────────────────────────────────────────

function iniciarCronometro() {
    intervaloCrono = setInterval(() => {
        segundosTranscurridos++;
        const min = String(Math.floor(segundosTranscurridos / 60)).padStart(2, '0');
        const seg = String(segundosTranscurridos % 60).padStart(2, '0');
        document.getElementById('cronometro').textContent = `⏱ ${min}:${seg}`;

        // Si hay tiempo límite, finalizar automáticamente al agotarse
        if (tiempoLimite > 0 && segundosTranscurridos >= tiempoLimite * 60) {
            clearInterval(intervaloCrono);
            alert('¡Se agotó el tiempo! El test se finalizará automáticamente.');
            finalizar();
        }
    }, 1000);
}
