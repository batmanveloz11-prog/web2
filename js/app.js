// Katanas de Forgadores
// CRUD con fetch + await y alertas de SweetAlert2

// ---------- Configuración ----------
// Cuando tengas el backend en AwardSpace, pon tu dirección y cambia USAR_DEMO a false
let URL_API;
if (location.hostname.endsWith("netlify.app")) {
    URL_API = "/api/";
} else if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    URL_API = "http://localhost/web/api/php/"; // tu XAMPP
} else {
    URL_API = "http://katanas.atwebpages.com/api/";
}
const USAR_DEMO = false;
// ---------- Elementos del HTML ----------
const inputBuscar = document.getElementById("Buscar");
const btnBuscar = document.getElementById("Busquedas");
const filtroUso = document.getElementById("filtroCategoria");
const tabla = document.getElementById("productos");

const dialogo = document.getElementById("addProducto");
const tituloDialogo = dialogo.querySelector(".dialog-title");
const btnAgregar = document.querySelector('[data-bs-target="#addProducto"]');
const btnGuardar = document.getElementById("btnSave");

const inputNombre = document.getElementById("nombre");
const inputForgador = document.getElementById("precio"); // en el HTML se llama "precio" pero es el Forgador
const inputAcero = document.getElementById("Acero");
const selectFilo = document.getElementById("Filo");
const selectUso = document.getElementById("Uso");

// ---------- Opciones de los select ----------
const filos = ["Suguha (recto)", "Midare (ondulado)", "Notare (suave)", "Gunome (dientes)"];
const usos = ["Combate", "Iaido", "Tameshigiri (corte)", "Coleccion", "Ceremonial"];

// ---------- Variables ----------
let katanas = [];
let idEditando = null; // null = agregando, con valor = editando

// Datos de prueba (solo se usan si USAR_DEMO es true)
let datosDemo = [
    { id: 1, nombre: "Kuro Tsuki", forgador: "Masamune", acero: "Tamahagane", filo: "Midare (ondulado)", uso: "Coleccion" },
    { id: 2, nombre: "Shiro Kaze", forgador: "Muramasa", acero: "1095", filo: "Suguha (recto)", uso: "Iaido" },
    { id: 3, nombre: "Ibuki", forgador: "Kotetsu", acero: "T10", filo: "Gunome (dientes)", uso: "Tameshigiri (corte)" }
];
let siguienteId = 4;

// ---------- Funciones ----------

function llenarSelects() {
    selectFilo.innerHTML = '<option value="">Selecciona el filo</option>';
    for (const f of filos) {
        selectFilo.innerHTML += `<option value="${f}">${f}</option>`;
    }

    selectUso.innerHTML = '<option value="">Selecciona el uso</option>';
    filtroUso.innerHTML = '<option value="">Usos de la katana</option>';
    for (const u of usos) {
        selectUso.innerHTML += `<option value="${u}">${u}</option>`;
        filtroUso.innerHTML += `<option value="${u}">${u}</option>`;
    }
}

// Evita que un texto con < o > rompa la tabla
function limpiarTexto(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

// Dibuja la tabla aplicando la búsqueda y el filtro de uso
function mostrar() {
    const texto = inputBuscar.value.trim().toLowerCase();
    const uso = filtroUso.value;

    const lista = katanas.filter(function (k) {
        const coincideNombre = String(k.nombre).toLowerCase().includes(texto);
        const coincideUso = uso === "" || k.uso === uso;
        return coincideNombre && coincideUso;
    });

    if (lista.length === 0) {
        tabla.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No hay katanas para mostrar</td></tr>';
        return;
    }

    let filas = "";
    for (const k of lista) {
        filas += `
            <tr class="text-center">
                <td>${limpiarTexto(k.nombre)}</td>
                <td>${limpiarTexto(k.forgador)}</td>
                <td>${limpiarTexto(k.acero)}</td>
                <td>${limpiarTexto(k.filo)}</td>
                <td>${limpiarTexto(k.uso)}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1" data-accion="editar" data-id="${k.id}">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn btn-sm btn-danger" data-accion="eliminar" data-id="${k.id}">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }
    tabla.innerHTML = filas;
}

// GET: trae todas las katanas
async function cargarKatanas() {
    try {
        if (USAR_DEMO) {
            katanas = datosDemo;
        } else {
            const respuesta = await fetch(URL_API + "seleccionarTodos.php");
            if (!respuesta.ok) {
                throw new Error("Error del servidor: " + respuesta.status);
            }
            katanas = await respuesta.json();
        }
        mostrar();
    } catch (error) {
        console.log(error);
        Swal.fire("Error", "No se pudieron cargar las katanas", "error");
    }
}

function limpiarFormulario() {
    inputNombre.value = "";
    inputForgador.value = "";
    inputAcero.value = "";
    selectFilo.value = "";
    selectUso.value = "";
}

function abrirDialogo() {
    if (!dialogo.open) {
        dialogo.showModal();
    }
}

function abrirAgregar() {
    idEditando = null;
    limpiarFormulario();
    tituloDialogo.textContent = "Agregar Katana";
    abrirDialogo();
}

function abrirEditar(id) {
    const katana = katanas.find(function (k) {
        return String(k.id) === String(id);
    });
    if (!katana) return;

    idEditando = katana.id;
    inputNombre.value = katana.nombre;
    inputForgador.value = katana.forgador;
    inputAcero.value = katana.acero;
    selectFilo.value = katana.filo;
    selectUso.value = katana.uso;
    tituloDialogo.textContent = "Editar Katana";
    abrirDialogo();
}

// POST (agregar) o PUT (actualizar)
async function guardarKatana() {
    const katana = {
        nombre: inputNombre.value.trim(),
        forgador: inputForgador.value.trim(),
        acero: inputAcero.value.trim(),
        filo: selectFilo.value,
        uso: selectUso.value
    };

    // Las alertas de SweetAlert se ven detrás del dialog, por eso lo cierro antes
    if (Object.values(katana).includes("")) {
        dialogo.close();
        await Swal.fire("Faltan datos", "Llena todos los campos", "warning");
        dialogo.showModal();
        return;
    }

    dialogo.close();

    try {
        if (idEditando === null) {
            // Agregar
            if (USAR_DEMO) {
                katana.id = siguienteId;
                siguienteId++;
                datosDemo.push(katana);
            } else {
                const respuesta = await fetch(URL_API + "agregar.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(katana)
                });
                if (!respuesta.ok) {
                    throw new Error("Error del servidor: " + respuesta.status);
                }
            }
        } else {
            // Actualizar
            katana.id = idEditando;
            if (USAR_DEMO) {
                const posicion = datosDemo.findIndex(function (k) {
                    return String(k.id) === String(idEditando);
                });
                datosDemo[posicion] = katana;
            } else {
                const respuesta = await fetch(URL_API + "actualizar.php", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(katana)
                });
                if (!respuesta.ok) {
                    throw new Error("Error del servidor: " + respuesta.status);
                }
            }
        }

        const mensaje = idEditando === null ? "Katana agregada" : "Katana actualizada";
        await cargarKatanas();
        Swal.fire({ icon: "success", title: mensaje, timer: 1800, showConfirmButton: false });
    } catch (error) {
        console.log(error);
        Swal.fire("Error", "No se pudo guardar la katana", "error");
    }
}

// DELETE
async function eliminarKatana(id) {
    const resultado = await Swal.fire({
        title: "¿Eliminar katana?",
        text: "Esta acción no se puede deshacer",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar"
    });

    if (!resultado.isConfirmed) return;

    try {
        if (USAR_DEMO) {
            datosDemo = datosDemo.filter(function (k) {
                return String(k.id) !== String(id);
            });
        } else {
            const respuesta = await fetch(URL_API + "eliminar.php?id=" + id, { method: "DELETE" });
            if (!respuesta.ok) {
                throw new Error("Error del servidor: " + respuesta.status);
            }
        }

        await cargarKatanas();
        Swal.fire({ icon: "success", title: "Katana eliminada", timer: 1800, showConfirmButton: false });
    } catch (error) {
        console.log(error);
        Swal.fire("Error", "No se pudo eliminar la katana", "error");
    }
}

// ---------- Eventos ----------

btnAgregar.addEventListener("click", abrirAgregar);
btnGuardar.addEventListener("click", guardarKatana);

// Botones de cancelar / cerrar del dialog
dialogo.querySelectorAll('[data-bs-dismiss="dialog"]').forEach(function (boton) {
    boton.addEventListener("click", function () {
        dialogo.close();
    });
});

btnBuscar.addEventListener("click", mostrar);
inputBuscar.addEventListener("keyup", mostrar);
filtroUso.addEventListener("change", mostrar);

// Botones editar y eliminar de cada fila
tabla.addEventListener("click", async function (e) {
    const boton = e.target.closest("button");
    if (!boton) return;

    const id = boton.dataset.id;
    if (boton.dataset.accion === "editar") {
        abrirEditar(id);
    } else if (boton.dataset.accion === "eliminar") {
        await eliminarKatana(id);
    }
});

// ---------- Inicio ----------
llenarSelects();
cargarKatanas();