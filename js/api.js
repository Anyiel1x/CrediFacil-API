/**
 * Módulo de Consumo de API REST JSON — Consulta fetch() a https://dummyjson.com/users, integración localStorage y filtro DOM en tiempo real.
 */
const URL_API_CLIENTES = "https://dummyjson.com/users";
let catalogoCompleto = [];

document.addEventListener("DOMContentLoaded", () => {
    validarSesionActual();
    configurarBotonCerrarSesion();
    cargarClientesDesdeAPI();
    configurarFiltroTiempoReal();
});

// 1. Validar sesión activa en sessionStorage ("sesionCrediFacil") y mostrar usuario
function validarSesionActual() {
    if (typeof verificarSesion === "function") {
        const sesion = verificarSesion();
        if (!sesion) return;
    }

    const sesionRaw = sessionStorage.getItem("sesionCrediFacil");
    if (!sesionRaw) {
        window.location.href = "index.html";
        return;
    }

    const sesion = JSON.parse(sesionRaw);
    const etiquetaUsuario = document.getElementById("nombreUsuario");
    if (etiquetaUsuario && sesion.usuario) {
        etiquetaUsuario.textContent = sesion.usuario;
    }
}

// 2. Conectar botón de cerrar sesión con js/auth.js
function configurarBotonCerrarSesion() {
    const btnCerrarSesion = document.getElementById("btnCerrarSesion");
    if (!btnCerrarSesion || btnCerrarSesion.dataset.authBound) return;

    btnCerrarSesion.dataset.authBound = "true";
    btnCerrarSesion.addEventListener("click", () => {
        if (typeof cerrarSesion === "function") {
            cerrarSesion();
        } else {
            sessionStorage.removeItem("sesionCrediFacil");
            window.location.href = "index.html";
        }
    });
}

// 3. Consumir https://dummyjson.com/users con fetch() y unir clientes locales de localStorage
async function cargarClientesDesdeAPI() {
    const cuerpoTabla = document.getElementById("cuerpoTablaClientes");

    try {
        const respuesta = await fetch(URL_API_CLIENTES);
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        const clientesLocales = JSON.parse(localStorage.getItem("clientesCrediFacil") || "[]").map((c) => ({
            id: c.id,
            nombreCompleto: `${c.nombre} ${c.apellido}`.trim(),
            email: c.correo,
            phone: c.telefono,
            ciudadEmpresa: `${c.ciudad} - ${c.empresa}`,
            origen: "Local",
            imagen: ""
        }));

        const clientesAPI = datos.users.map((cliente) => ({
            id: `API-${cliente.id}`,
            nombreCompleto: `${cliente.firstName} ${cliente.lastName}`,
            email: cliente.email,
            phone: cliente.phone,
            ciudadEmpresa: `${cliente.address.city} - ${cliente.company.name}`,
            origen: "API DummyJSON",
            imagen: cliente.image || ""
        }));

        catalogoCompleto = [...clientesLocales, ...clientesAPI];
        renderizarClientes(catalogoCompleto);
    } catch (error) {
        console.error("Error al obtener los clientes:", error);
        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    Error al cargar el catálogo de clientes desde la API. Verifica tu conexión a internet.
                </td>
            </tr>
        `;
    }
}

// 4. Inyectar filas dinámicamente en el DOM respetando el control de acceso por roles
function renderizarClientes(listaClientes) {
    const cuerpoTabla = document.getElementById("cuerpoTablaClientes");
    const contador = document.getElementById("contadorClientes");
    if (contador) contador.textContent = listaClientes.length;

    cuerpoTabla.innerHTML = "";

    const admin = typeof esAdmin === "function" ? esAdmin() : false;

    listaClientes.forEach((cliente, index) => {
        const badgeOrigen = cliente.origen === "Local"
            ? '<span class="badge bg-success">Local</span>'
            : '<span class="badge bg-primary">API JSON</span>';

        const btnEliminar = admin
            ? `<button type="button" class="btn btn-sm btn-outline-danger" data-accion="eliminar" data-id="${cliente.id}" title="Eliminar">🗑️</button>`
            : "";

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${index + 1}</td>
            <td class="nombre-cliente fw-semibold">${cliente.nombreCompleto}</td>
            <td>${cliente.email}</td>
            <td>${cliente.phone}</td>
            <td>${cliente.ciudadEmpresa}</td>
            <td>${badgeOrigen}</td>
            <td class="text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-primary me-1" data-accion="ver" data-id="${cliente.id}" title="Ver detalle">👁️ Ver</button>
                ${btnEliminar}
            </td>
        `;

        cuerpoTabla.appendChild(fila);
    });

    cuerpoTabla.onclick = (event) => {
        const boton = event.target.closest("button[data-accion]");
        if (!boton) return;

        const id = boton.dataset.id;
        const accion = boton.dataset.accion;
        const cliente = catalogoCompleto.find((c) => c.id === id);
        if (!cliente) return;

        if (accion === "ver") {
            abrirModalDetalle(cliente);
        } else if (accion === "eliminar" && admin) {
            if (!confirm(`¿Deseas quitar a ${cliente.nombreCompleto} de la lista?`)) return;

            if (cliente.origen === "Local") {
                const locales = JSON.parse(localStorage.getItem("clientesCrediFacil") || "[]")
                    .filter((c) => c.id !== id);
                localStorage.setItem("clientesCrediFacil", JSON.stringify(locales));
            }
            catalogoCompleto = catalogoCompleto.filter((c) => c.id !== id);
            renderizarClientes(catalogoCompleto);
        }
    };
}

function abrirModalDetalle(cliente) {
    const cuerpoModal = document.getElementById("detalleClienteContenido");
    const modalEl = document.getElementById("modalDetalleCliente");
    if (!cuerpoModal || !modalEl) return;

    const avatarHtml = cliente.imagen
        ? `<img src="${cliente.imagen}" alt="Foto de ${cliente.nombreCompleto}" class="rounded-circle mb-3 border avatar-cliente">`
        : `<div class="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3 fw-bold fs-4 avatar-cliente">${cliente.nombreCompleto.charAt(0)}</div>`;

    cuerpoModal.innerHTML = `
        <div class="text-center">
            ${avatarHtml}
            <h2 class="h5 mb-1">${cliente.nombreCompleto}</h2>
            <span class="badge ${cliente.origen === "Local" ? "bg-success" : "bg-primary"} mb-3">${cliente.origen}</span>
        </div>
        <ul class="list-group list-group-flush">
            <li class="list-group-item"><strong>ID:</strong> ${cliente.id}</li>
            <li class="list-group-item"><strong>Correo:</strong> ${cliente.email}</li>
            <li class="list-group-item"><strong>Teléfono:</strong> ${cliente.phone}</li>
            <li class="list-group-item"><strong>Ciudad / Empresa:</strong> ${cliente.ciudadEmpresa}</li>
        </ul>
    `;

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

// 5. Filtro en tiempo real por nombre de cliente
function configurarFiltroTiempoReal() {
    const inputBuscador = document.getElementById("buscadorClientes");
    if (!inputBuscador) return;

    inputBuscador.addEventListener("input", () => {
        const textoBusqueda = inputBuscador.value.toLowerCase().trim();
        const filas = document.querySelectorAll("#cuerpoTablaClientes tr");

        filas.forEach((fila) => {
            const celdaNombre = fila.querySelector(".nombre-cliente");
            if (!celdaNombre) return;

            const nombre = celdaNombre.textContent.toLowerCase();
            fila.style.display = nombre.includes(textoBusqueda) ? "" : "none";
        });
    });
}
