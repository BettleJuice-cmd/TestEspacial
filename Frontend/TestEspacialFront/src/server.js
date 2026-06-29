const express = require('express');
const cors = require('cors');
const path = require('path');
const testRoutes = require('./routes/test.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Archivos estáticos (HTML, CSS, JS, imágenes)
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api', testRoutes);

// Ruta raíz → pantalla de inicio
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Servidor Test Espacial corriendo en http://localhost:${PORT}`);
});
