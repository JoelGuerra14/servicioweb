const express = require('express');
const cors = require('cors');
const fs = require('fs/promises'); 
const path = require('path');

const app = express();
const PORT = 1530;

const ARCHIVO_CONTACTOS = path.join(__dirname, 'data', 'contactos.json');

app.use(express.json());
app.use(cors());


//Funciones para manejar el archivo de datos 
async function leerContactos() {
    try {
        const data = await fs.readFile(ARCHIVO_CONTACTOS, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.error("Error al leer contactos:", error.message);
        return [];
    }
}

async function guardarContactos(contactos) {
    await fs.writeFile(ARCHIVO_CONTACTOS, JSON.stringify(contactos, null, 2), 'utf-8');
}

// Funcion para el get del servicio
app.get('/agenda', async (req, res) => {
    try {
        const contactos = await leerContactos();
        res.json(contactos);
    } catch (error) {

        console.error("Error al procesar GET /agenda:", error);
        res.status(500).json({ mensaje: 'Error del servidor al obtener la agenda.' });
    }
});

// Funcion para el post del servicio
app.post('/agenda', async (req, res) => {
    const nuevoContacto = req.body;

    if (!nuevoContacto.nombre || !nuevoContacto.apellido || !nuevoContacto.telefono){
        return res.status(400).json({mensaje: 'Error: Faltan campos'});
    }

    try {
        const contactos = await leerContactos();
        contactos.push(nuevoContacto);
        await guardarContactos(contactos) 

        console.log('POST /agenda - Contacto almacenado:', nuevoContacto);

        res.status(201).json({
            mensaje: 'Contacto almacenado con éxito',
            contacto: nuevoContacto
        });
    } catch (error) {
        console.error("Error al procesar POST /agenda:", error);
        res.status(500).json({ mensaje: 'Error del servidor al guardar el contacto.' });
    }
});

// Iniciamos el servidor
app.listen(PORT, () => {
    console.log(`Servidor Express funcionando en: http://localhost:${PORT}/agenda`);
})