const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const ArticuloControlador = require("../controladores/articulo");

// Configuración de Multer
const almacenamiento = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "imagenes", "articulos"));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, "articulo_" + Date.now() + ext);
  },
});

const subidas = multer({ storage: almacenamiento });

// Rutas de prueba
router.get("/ruta-de-prueba", ArticuloControlador.prueba);
router.get("/curso", ArticuloControlador.curso);

// CRUD
router.post("/crear", ArticuloControlador.crear);           // Crear
router.get("/listar", ArticuloControlador.listar);          // Listar
router.get("/articulo/:id", ArticuloControlador.uno);       // Leer uno
router.delete("/borrar/:id", ArticuloControlador.borrar);   // Eliminar
router.put("/actualizar/:id", ArticuloControlador.editar);  // Editar

// Upload de imagen + servir imagen
router.post("/subir-imagen/:id", subidas.single("file0"), ArticuloControlador.subir);
router.get("/imagen/:fichero", ArticuloControlador.imagen);

// Búsqueda
router.get("/buscar/:busqueda", ArticuloControlador.buscar);

module.exports = router;
