const { conexion } = require("./basededatos/conexion.js");
const express = require("express");
const cors = require("cors");
const path = require("path");

// Conectar BD
conexion();

// Servidor
const app = express();
const puerto = process.env.PORT || 3900;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "imagenes", "articulos")));

// Rutas
const rutas_articulo = require("./rutas/articulo");
app.use("/api", rutas_articulo);

// Raíz
app.get("/", (req, res) => {
  return res.status(200).send("<h1>API Mi Blog funcionando</h1>");
});

// Arranque
app.listen(puerto, () => {
  console.log("Servidor corriendo en el puerto", puerto);
});
