const path = require("path");
const fs = require("fs");
const Articulo = require("../modelos/articulo");

// Acciones de prueba
const prueba = (req, res) => {
  return res.status(200).json({ mensaje: "Soy una accion de prueba de mi controlador de articulos" });
};

const curso = (req, res) => {
  return res
    .status(200)
    .send(
      "<h1>Bienvenido al curso de Node.js</h1><p>Probando endpoint de controlador</p>"
    );
};

// Crear
const crear = async (req, res) => {
  try {
    const { titulo, contenido, imgUrl } = req.body;

    if (!titulo || !contenido) {
      return res.status(400).json({ status: "error", mensaje: "titulo y contenido son obligatorios" });
    }

    const articulo = new Articulo({ titulo, contenido, imgUrl });
    const guardado = await articulo.save();
    return res.status(201).json({ status: "success", articulo: guardado });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ status: "error", mensaje: "No se pudo crear el articulo" });
  }
};

// Listar
const listar = async (req, res) => {
  try {
    const ultimos = parseInt(req.query.ultimos || "0", 10);
    let consulta = Articulo.find().sort({ fecha: -1 });
    if (ultimos > 0) consulta = consulta.limit(ultimos);
    const articulos = await consulta.exec();
    return res.status(200).json({ status: "success", articulos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ status: "error", mensaje: "No se pudo listar" });
  }
};

// Obtener uno
const uno = async (req, res) => {
  try {
    const id = req.params.id;
    const articulo = await Articulo.findById(id);
    if (!articulo) return res.status(404).json({ status: "error", mensaje: "No encontrado" });
    return res.status(200).json({ status: "success", articulo });
  } catch (e) {
    return res.status(400).json({ status: "error", mensaje: "ID invalido" });
  }
};

// Borrar
const borrar = async (req, res) => {
  try {
    const id = req.params.id;
    const eliminado = await Articulo.findByIdAndDelete(id);
    if (!eliminado) return res.status(404).json({ status: "error", mensaje: "No encontrado" });
    return res.status(200).json({ status: "success", articulo: eliminado });
  } catch (e) {
    return res.status(400).json({ status: "error", mensaje: "ID invalido" });
  }
};

// Editar
const editar = async (req, res) => {
  try {
    const id = req.params.id;
    const { titulo, contenido, imgUrl } = req.body;
    const actualizado = await Articulo.findByIdAndUpdate(
      id,
      { $set: { ...(titulo && { titulo }), ...(contenido && { contenido }), ...(imgUrl && { imgUrl }) } },
      { new: true, runValidators: true }
    );
    if (!actualizado) return res.status(404).json({ status: "error", mensaje: "No encontrado" });
    return res.status(200).json({ status: "success", articulo: actualizado });
  } catch (e) {
    console.error(e);
    return res.status(400).json({ status: "error", mensaje: "ID invalido o datos incorrectos" });
  }
};

// Subir imagen
const subir = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: "error", mensaje: "No se envió archivo" });
    }

    // Validar extensión
    const file = req.file;
    const fileExt = path.extname(file.originalname).toLowerCase();
    const validExt = [".png", ".jpg", ".jpeg", ".gif", ".webp"];
    if (!validExt.includes(fileExt)) {
      fs.unlinkSync(file.path);
      return res.status(400).json({ status: "error", mensaje: "Extensión no permitida" });
    }

    // Si viene id, actualizar registro con el nombre del archivo
    const id = req.params.id;
    let articulo = null;
    if (id) {
      articulo = await Articulo.findByIdAndUpdate(
        id,
        { imgUrl: file.filename },
        { new: true }
      );
    }

    return res.status(200).json({ status: "success", archivo: file.filename, articulo });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ status: "error", mensaje: "No se pudo subir la imagen" });
  }
};

// Devolver imagen estática
const imagen = (req, res) => {
  const fichero = req.params.fichero;
  const ruta = path.join(__dirname, "..", "imagenes", "articulos", fichero);
  fs.access(ruta, fs.constants.F_OK, err => {
    if (err) return res.status(404).send("La imagen no existe");
    return res.sendFile(ruta);
  });
};

// Buscar por cadena en titulo o contenido
const buscar = async (req, res) => {
  try {
    const q = req.params.busqueda;
    const articulos = await Articulo.find({
      $or: [
        { titulo: { $regex: q, $options: "i" } },
        { contenido: { $regex: q, $options: "i" } }
      ]
    }).sort({ fecha: -1 });

    return res.status(200).json({ status: "success", articulos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ status: "error", mensaje: "No se pudo buscar" });
  }
};

module.exports = {
  prueba,
  curso,
  crear,
  listar,
  uno,
  borrar,
  editar,
  subir,
  imagen,
  buscar
};
