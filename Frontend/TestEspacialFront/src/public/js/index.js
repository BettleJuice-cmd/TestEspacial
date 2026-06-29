const API = 'http://localhost:3000/api';

let evaluadoEncontrado = null;

async function buscarEvaluado() {
    const id = document.getElementById('evaluadoId').value.trim();
    ocultarError();

    if (!id) {
        mostrarError('Por favor ingresa un ID de evaluado.');
        return;
    }

    try {
        const res = await fetch(`${API}/evaluado/${id}`);
        if (!res.ok) {
            mostrarError('Evaluado no encontrado. Verifica el ID.');
            document.getElementById('infoEvaluado').classList.add('oculto');
            document.getElementById('seccionTest').classList.add('oculto');
            return;
        }

        evaluadoEncontrado = await res.json();

        // Mostrar datos del evaluado
        document.getElementById('nombreEvaluado').textContent =
            `${evaluadoEncontrado.primernombre} ${evaluadoEncontrado.primerapellido}`;
        document.getElementById('estudiosEvaluado').textContent =
            evaluadoEncontrado.estudios || '—';
        document.getElementById('infoEvaluado').classList.remove('oculto');

        // Cargar tests disponibles
        await cargarTests();
        document.getElementById('seccionTest').classList.remove('oculto');

    } catch (err) {
        mostrarError('Error al conectar con el servidor. Verifica que esté corriendo.');
        console.error(err);
    }
}

async function cargarTests() {
    const res = await fetch(`${API}/tests`);
    const tests = await res.json();

    const select = document.getElementById('testSelect');
    select.innerHTML = '';

    if (tests.length === 0) {
        select.innerHTML = '<option value="">No hay tests disponibles</option>';
        return;
    }

    tests.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.nombre} (${t.tiposubtest?.replace('_', ' ')})`;
        select.appendChild(opt);
    });
}

async function iniciarTest() {
    if (!evaluadoEncontrado) {
        mostrarError('Primero busca un evaluado.');
        return;
    }

    const testId = document.getElementById('testSelect').value;
    if (!testId) {
        mostrarError('Selecciona un test.');
        return;
    }

    try {
        const res = await fetch(`${API}/aplicacion`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                evaluadoId: evaluadoEncontrado.id,
                testId: parseInt(testId)
            })
        });

        const data = await res.json();

        // Guardar en sessionStorage para usarlo en la pantalla del test
        sessionStorage.setItem('aplicacionId', data.aplicacionId);
        sessionStorage.setItem('testId', testId);
        sessionStorage.setItem('evaluadoNombre',
            `${evaluadoEncontrado.primernombre} ${evaluadoEncontrado.primerapellido}`);

        window.location.href = 'test.html';

    } catch (err) {
        mostrarError('Error al iniciar el test.');
        console.error(err);
    }
}

function mostrarError(msg) {
    const el = document.getElementById('error');
    el.textContent = msg;
    el.classList.remove('oculto');
}

function ocultarError() {
    document.getElementById('error').classList.add('oculto');
}
