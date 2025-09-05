(() => {
  // Usa UNA de estas dos líneas:
  // const API_BASE = "/api";                         // si sirves el front desde el mismo Express (puerto 3900)
  const API_BASE = "http://localhost:3900/api";      // si sirves el front desde otro origen/puerto o file://

  // ---------- Helpers DOM ----------
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const fmtFecha = iso => new Date(iso).toLocaleString();

  // ---------- Elementos ----------
  const elLista      = $("#lista");
  const elEmpty      = $("#empty");
  const selUltimos   = $("#selUltimos");
  const txtBuscar    = $("#txtBuscar");
  const btnBuscar    = $("#btnBuscar");
  const btnRefrescar = $("#btnRefrescar");

  const formCrear   = $("#formCrear");
  const crearMsg    = $("#crearMsg");
  const fileCrear   = $("#fileCrear");

  const dlgEditar      = $("#dlgEditar");
  const formEditar     = $("#formEditar");
  const editId         = $("#editId");
  const editTitulo     = $("#editTitulo");
  const editContenido  = $("#editContenido");
  const fileEditar     = $("#fileEditar");
  const editarMsg      = $("#editarMsg");

  const tplCard = $("#tplCard");

  // ---------- API ----------
  async function apiCrear(payload) {
    const res = await fetch(`${API_BASE}/crear`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // con front en otro origen, el preflight OPTIONS pasa por CORS
    });
    if (!res.ok) throw new Error(`Error crear: ${res.status}`);
    return res.json();
  }

  async function apiListar(ultimos = 0, q = "") {
    if (q && q.trim()) {
      const res = await fetch(`${API_BASE}/buscar/${encodeURIComponent(q.trim())}`);
      if (!res.ok) throw new Error(`Error buscar: ${res.status}`);
      return res.json();
    } else {
      const qs = Number(ultimos) > 0 ? `?ultimos=${ultimos}` : "";
      const res = await fetch(`${API_BASE}/listar${qs}`);
      if (!res.ok) throw new Error(`Error listar: ${res.status}`);
      return res.json();
    }
  }

  async function apiUno(id) {
    const res = await fetch(`${API_BASE}/articulo/${id}`);
    if (!res.ok) throw new Error(`Error uno: ${res.status}`);
    return res.json();
  }

  async function apiEditar(id, payload) {
    const res = await fetch(`${API_BASE}/actualizar/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Error editar: ${res.status}`);
    return res.json();
  }

  async function apiBorrar(id) {
    const res = await fetch(`${API_BASE}/borrar/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error(`Error borrar: ${res.status}`);
    return res.json();
  }

  async function apiSubirImagen({ id, file }) {
    const fd = new FormData();
    fd.append("file0", file);
    const url = id ? `${API_BASE}/subir-imagen/${id}` : `${API_BASE}/subir-imagen`;
    const res = await fetch(url, { method: "POST", body: fd });
    if (!res.ok) throw new Error(`Error subir: ${res.status}`);
    return res.json();
  }

  // ---------- Render ----------
  function imagenUrl(a) {
    return a.imgUrl && a.imgUrl !== "default.png" ? `${API_BASE}/imagen/${a.imgUrl}` : "";
  }

  function cardArticulo(a) {
    const node = tplCard.content.firstElementChild.cloneNode(true);
    const img  = $(".thumb", node);
    const h3   = $(".title", node);
    const p    = $(".text", node);
    const s    = $(".date", node);
    const btnEdit = $(".btn-edit", node);
    const btnDel  = $(".btn-del", node);
    const btnInlineUpload = $(".btn-inline-upload", node);
    const inputInlineFile = $(".file-inline", node);

    h3.textContent = a.titulo;
    p.textContent  = a.contenido;
    s.textContent  = fmtFecha(a.fecha);
    img.alt        = `Imagen de ${a.titulo}`;
    const url = imagenUrl(a);
    if (url) img.src = url; else img.removeAttribute("src");

    btnEdit.classList.add("success");
    btnDel.classList.add("danger");
    btnInlineUpload.classList.add("warn");

    // Editar
    btnEdit.addEventListener("click", async () => {
      editId.value = a._id;
      editTitulo.value = a.titulo;
      editContenido.value = a.contenido;
      editarMsg.textContent = "";
      dlgEditar.showModal();
    });

    // Eliminar
    btnDel.addEventListener("click", async () => {
      if (!confirm("¿Eliminar este artículo?")) return;
      try {
        await apiBorrar(a._id);
        await refrescar();
      } catch (e) {
        alert(e.message || "Error al eliminar");
      }
    });

    // Subir imagen inline
    btnInlineUpload.addEventListener("click", () => inputInlineFile.click());
    inputInlineFile.addEventListener("change", async () => {
      const file = inputInlineFile.files?.[0];
      if (!file) return;
      try {
        await apiSubirImagen({ id: a._id, file });
        await refrescar();
      } catch (e) {
        alert(e.message || "Error al subir imagen");
      }
    });

    return node;
  }

  function pintarLista(articulos) {
    elLista.innerHTML = "";
    if (!articulos || articulos.length === 0) {
      elEmpty.classList.remove("hidden");
      return;
    }
    elEmpty.classList.add("hidden");
    const frag = document.createDocumentFragment();
    articulos.forEach(a => frag.appendChild(cardArticulo(a)));
    elLista.appendChild(frag);
  }

  // ---------- Acciones ----------
  async function refrescar() {
    const ult = selUltimos.value;
    const q   = txtBuscar.value;
    const data = await apiListar(ult, q);
    const articulos = data.articulos || [];
    pintarLista(articulos);
  }

  // Crear
  formCrear.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    crearMsg.textContent = "Creando…";
    try {
      const titulo = $("#titulo").value.trim();
      const contenido = $("#contenido").value.trim();
      if (!titulo || !contenido) throw new Error("Completa título y contenido");

      // 1) Crear artículo
      const { articulo } = await apiCrear({ titulo, contenido });

      // 2) Si hay imagen, subirla
      const f = fileCrear.files?.[0];
      if (f) await apiSubirImagen({ id: articulo._id, file: f });

      crearMsg.textContent = "¡Creado!";
      formCrear.reset();
      await refrescar();
      setTimeout(() => (crearMsg.textContent = ""), 1500);
    } catch (e) {
      crearMsg.textContent = e.message || "Error al crear";
    }
  });

  // Buscar y Refrescar
  btnBuscar.addEventListener("click", refrescar);
  btnRefrescar.addEventListener("click", () => { txtBuscar.value=""; refrescar(); });
  selUltimos.addEventListener("change", refrescar);

  // Guardar edición (dialog)
  formEditar.addEventListener("submit", async (ev) => {
    ev.preventDefault(); // el <dialog> envía value="ok" pero prevenimos recarga
    editarMsg.textContent = "Guardando…";
    try {
      const id = editId.value;
      const titulo = editTitulo.value.trim();
      const contenido = editContenido.value.trim();
      await apiEditar(id, { titulo, contenido });

      const f = fileEditar.files?.[0];
      if (f) await apiSubirImagen({ id, file: f });

      editarMsg.textContent = "¡Actualizado!";
      await refrescar();
      setTimeout(() => dlgEditar.close(), 600);
    } catch (e) {
      editarMsg.textContent = e.message || "Error al actualizar";
    }
  });

  // Init
  refrescar().catch(err => console.error(err));
})();