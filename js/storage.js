/**
 * Módulo de Persistencia Local — Operaciones CRUD en localStorage (prestamosCrediFacil, pagosCrediFacil y clientesCrediFacil) con permisos por rol.
 */
// Persistencia local en localStorage: préstamos, abonos y clientes locales
const CLAVE_PRESTAMOS = "prestamosCrediFacil";
const CLAVE_CLIENTES = "clientesCrediFacil";
const CLAVE_PAGOS = "pagosCrediFacil";

// Datos iniciales de ejemplo para demostración inmediata
const PRESTAMOS_INICIALES = [
    {
        id: "PR-1001",
        cliente: "Emily Johnson",
        monto: 15000,
        semanas: 12,
        interes: 10,
        totalPagar: 16500,
        pagoSemanal: 1375,
        fecha: "2026-11-15",
        estado: "Activo"
    },
    {
        id: "PR-1002",
        cliente: "Michael Williams",
        monto: 8000,
        semanas: 8,
        interes: 10,
        totalPagar: 8800,
        pagoSemanal: 1100,
        fecha: "2026-11-28",
        estado: "Activo"
    },
    {
        id: "PR-1003",
        cliente: "Sophia Brown",
        monto: 12000,
        semanas: 10,
        interes: 10,
        totalPagar: 13200,
        pagoSemanal: 1320,
        fecha: "2026-10-20",
        estado: "Pagado"
    }
];

const PAGOS_INICIALES = [
    {
        id: "PG-2001",
        prestamoId: "PR-1001",
        cliente: "Emily Johnson",
        monto: 1375,
        fecha: "2026-11-22",
        nota: "Abono semanal #1"
    },
    {
        id: "PG-2002",
        prestamoId: "PR-1001",
        cliente: "Emily Johnson",
        monto: 1375,
        fecha: "2026-11-29",
        nota: "Abono semanal #2"
    },
    {
        id: "PG-2003",
        prestamoId: "PR-1002",
        cliente: "Michael Williams",
        monto: 1100,
        fecha: "2026-12-03",
        nota: "Abono semanal #1"
    },
    {
        id: "PG-2004",
        prestamoId: "PR-1003",
        cliente: "Sophia Brown",
        monto: 13200,
        fecha: "2026-11-30",
        nota: "Liquidación total"
    }
];

function obtenerPrestamos() {
    const raw = localStorage.getItem(CLAVE_PRESTAMOS);
    if (!raw) {
        localStorage.setItem(CLAVE_PRESTAMOS, JSON.stringify(PRESTAMOS_INICIALES));
        return [...PRESTAMOS_INICIALES];
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return [];
    }
}

function guardarPrestamos(lista) {
    localStorage.setItem(CLAVE_PRESTAMOS, JSON.stringify(lista));
}

function obtenerPagos() {
    const raw = localStorage.getItem(CLAVE_PAGOS);
    if (!raw) {
        localStorage.setItem(CLAVE_PAGOS, JSON.stringify(PAGOS_INICIALES));
        return [...PAGOS_INICIALES];
    }
    try {
        return JSON.parse(raw);
    } catch (error) {
        return [];
    }
}

function guardarPagos(lista) {
    localStorage.setItem(CLAVE_PAGOS, JSON.stringify(lista));
}

function obtenerTotalPagado(prestamoId) {
    return obtenerPagos()
        .filter((p) => p.prestamoId === prestamoId)
        .reduce((acc, p) => acc + Number(p.monto || 0), 0);
}

function obtenerSaldoPendiente(prestamo) {
    if (prestamo.estado === "Pagado") return 0;
    const pagado = obtenerTotalPagado(prestamo.id);
    return Math.max(0, +(Number(prestamo.totalPagar) - pagado).toFixed(2));
}

function obtenerClientesLocales() {
    const raw = localStorage.getItem(CLAVE_CLIENTES);
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch (error) {
        return [];
    }
}

function guardarClientesLocales(lista) {
    localStorage.setItem(CLAVE_CLIENTES, JSON.stringify(lista));
}

function formatoMoneda(valor) {
    return Number(valor || 0).toLocaleString("es-MX", {
        style: "currency",
        currency: "MXN"
    });
}

function mostrarAlerta(idElemento, mensaje, tipo = "success") {
    const caja = document.getElementById(idElemento);
    if (!caja) return;
    caja.className = `alert alert-${tipo} alert-dismissible fade show`;
    caja.innerHTML = `
        ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
    `;
}

// ==========================================
// MÓDULO DE PRÉSTAMOS Y ABONOS (prestamos.html)
// ==========================================
function iniciarModuloPrestamos() {
    const cuerpoTabla = document.getElementById("cuerpoTablaPrestamos");
    if (!cuerpoTabla) return;

    const formPrestamo = document.getElementById("formPrestamo");
    const formPago = document.getElementById("formRegistrarPago");
    const buscador = document.getElementById("buscadorPrestamos");
    const filtroEstado = document.getElementById("filtroEstado");
    const avisoRol = document.getElementById("avisoRolPrestamos");

    if (avisoRol) {
        if (esAdmin()) {
            avisoRol.className = "alert alert-primary py-2 small mb-4";
            avisoRol.textContent = "Modo Administrador: puedes registrar préstamos, cobrar abonos semanales, liquidar adeudos y eliminar registros.";
        } else {
            avisoRol.className = "alert alert-info py-2 small mb-4";
            avisoRol.textContent = "Modo Promotor: puedes consultar, crear préstamos y registrar abonos semanales. La eliminación y liquidación forzada son exclusivas del Administrador.";
        }
    }

    cargarSugerenciasClientes();
    renderizarPrestamos();

    if (formPrestamo) {
        formPrestamo.addEventListener("submit", (event) => {
            event.preventDefault();

            const cliente = document.getElementById("clientePrestamo").value.trim();
            const monto = Number(document.getElementById("montoPrestamo").value);
            const semanas = Number(document.getElementById("semanasPrestamo").value);
            const interes = Number(document.getElementById("interesPrestamo").value);

            if (!cliente || monto <= 0 || semanas <= 0 || interes < 0) {
                mostrarAlerta("alertaPrestamos", "Verifica que todos los campos tengan valores válidos.", "danger");
                return;
            }

            const totalPagar = +(monto * (1 + interes / 100)).toFixed(2);
            const pagoSemanal = +(totalPagar / semanas).toFixed(2);
            const lista = obtenerPrestamos();

            const nuevoPrestamo = {
                id: "PR-" + Math.floor(1000 + Math.random() * 9000),
                cliente,
                monto,
                semanas,
                interes,
                totalPagar,
                pagoSemanal,
                fecha: new Date().toISOString().slice(0, 10),
                estado: "Activo"
            };

            lista.unshift(nuevoPrestamo);
            guardarPrestamos(lista);
            formPrestamo.reset();
            document.getElementById("interesPrestamo").value = 10;

            renderizarPrestamos();
            mostrarAlerta(
                "alertaPrestamos",
                `Préstamo <strong>${nuevoPrestamo.id}</strong> para <strong>${cliente}</strong> guardado correctamente en localStorage.`,
                "success"
            );
        });
    }

    if (formPago) {
        formPago.addEventListener("submit", (event) => {
            event.preventDefault();
            const prestamoId = document.getElementById("pagoPrestamoId").value;
            const montoAbono = Number(document.getElementById("montoAbono").value);
            const notaAbono = document.getElementById("notaAbono").value.trim() || "Abono semanal";

            const prestamos = obtenerPrestamos();
            const prestamo = prestamos.find((p) => p.id === prestamoId);
            if (!prestamo) return;

            const saldoActual = obtenerSaldoPendiente(prestamo);
            if (montoAbono <= 0 || montoAbono > saldoActual + 0.01) {
                alert(`El monto del abono debe ser mayor a $0 y no superar el saldo pendiente (${formatoMoneda(saldoActual)}).`);
                return;
            }

            const pagos = obtenerPagos();
            pagos.unshift({
                id: "PG-" + Math.floor(1000 + Math.random() * 9000),
                prestamoId: prestamo.id,
                cliente: prestamo.cliente,
                monto: montoAbono,
                fecha: new Date().toISOString().slice(0, 10),
                nota: notaAbono
            });
            guardarPagos(pagos);

            // Si el abono liquida el saldo, cambia estado automáticamente a Pagado
            const nuevoSaldo = obtenerSaldoPendiente(prestamo);
            if (nuevoSaldo <= 0.01) {
                const actualizados = prestamos.map((item) =>
                    item.id === prestamo.id ? { ...item, estado: "Pagado" } : item
                );
                guardarPrestamos(actualizados);
            }

            const modalEl = document.getElementById("modalRegistrarPago");
            bootstrap.Modal.getInstance(modalEl)?.hide();
            formPago.reset();

            renderizarPrestamos();
            mostrarAlerta(
                "alertaPrestamos",
                `Abono de <strong>${formatoMoneda(montoAbono)}</strong> registrado para el préstamo <strong>${prestamo.id}</strong>.`,
                "success"
            );
        });
    }

    if (buscador) buscador.addEventListener("input", renderizarPrestamos);
    if (filtroEstado) filtroEstado.addEventListener("change", renderizarPrestamos);
}

async function cargarSugerenciasClientes() {
    const datalist = document.getElementById("listaSugerenciasClientes");
    if (!datalist) return;

    const nombres = new Set();
    obtenerClientesLocales().forEach((c) => nombres.add(`${c.nombre} ${c.apellido}`.trim()));

    try {
        const resp = await fetch("https://dummyjson.com/users?limit=15");
        if (resp.ok) {
            const data = await resp.json();
            data.users.forEach((u) => nombres.add(`${u.firstName} ${u.lastName}`));
        }
    } catch (error) {
        // Mantiene clientes locales si falla la red
    }

    datalist.innerHTML = "";
    nombres.forEach((nombre) => {
        const opt = document.createElement("option");
        opt.value = nombre;
        datalist.appendChild(opt);
    });
}

function renderizarPrestamos() {
    const cuerpoTabla = document.getElementById("cuerpoTablaPrestamos");
    if (!cuerpoTabla) return;

    const texto = (document.getElementById("buscadorPrestamos")?.value || "").toLowerCase().trim();
    const estadoFiltro = document.getElementById("filtroEstado")?.value || "Todos";
    const prestamos = obtenerPrestamos();

    const filtrados = prestamos.filter((p) => {
        const coincideTexto = p.cliente.toLowerCase().includes(texto) || p.id.toLowerCase().includes(texto);
        const coincideEstado = estadoFiltro === "Todos" || p.estado === estadoFiltro;
        return coincideTexto && coincideEstado;
    });

    const resumenTotal = document.getElementById("totalPrestamosMostrados");
    if (resumenTotal) {
        resumenTotal.textContent = filtrados.length;
    }

    cuerpoTabla.innerHTML = "";

    if (filtrados.length === 0) {
        cuerpoTabla.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-muted py-4">
                    No se encontraron préstamos registrados con esos criterios.
                </td>
            </tr>
        `;
        return;
    }

    const admin = esAdmin();

    filtrados.forEach((p) => {
        const saldo = obtenerSaldoPendiente(p);
        const badgeEstado = p.estado === "Pagado"
            ? '<span class="badge bg-success">Pagado</span>'
            : '<span class="badge bg-warning text-dark">Activo</span>';

        const btnAbonar = p.estado === "Activo"
            ? `<button type="button" class="btn btn-sm btn-outline-primary me-1" data-accion="abonar" data-id="${p.id}" title="Registrar abono">💵 Abonar</button>`
            : "";

        let botonesAdmin = "";
        if (admin) {
            const btnLiquidar = p.estado === "Activo"
                ? `<button type="button" class="btn btn-sm btn-outline-success me-1" data-accion="pagar" data-id="${p.id}" title="Marcar como pagado">✓ Liquidar</button>`
                : "";
            botonesAdmin = `
                ${btnLiquidar}
                <button type="button" class="btn btn-sm btn-outline-danger" data-accion="eliminar" data-id="${p.id}" title="Eliminar préstamo">🗑️</button>
            `;
        }

        const accionesHtml = (btnAbonar + botonesAdmin).trim() || '<span class="badge bg-light text-muted border">Liquidado</span>';

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td class="fw-semibold">${p.id}</td>
            <td>${p.cliente}</td>
            <td>${formatoMoneda(p.monto)}</td>
            <td>${p.semanas} sem.</td>
            <td class="fw-semibold text-primary">${formatoMoneda(p.totalPagar)}</td>
            <td class="fw-semibold ${saldo > 0 ? "text-danger" : "text-success"}">${formatoMoneda(saldo)}</td>
            <td>${formatoMoneda(p.pagoSemanal)}</td>
            <td>${badgeEstado}</td>
            <td class="text-nowrap">${accionesHtml}</td>
        `;
        cuerpoTabla.appendChild(fila);
    });

    cuerpoTabla.onclick = (event) => {
        const boton = event.target.closest("button[data-accion]");
        if (!boton) return;

        const id = boton.dataset.id;
        const accion = boton.dataset.accion;
        let lista = obtenerPrestamos();
        const prestamo = lista.find((item) => item.id === id);
        if (!prestamo) return;

        if (accion === "abonar") {
            abrirModalPago(prestamo);
            return;
        }

        if (!esAdmin()) return;

        if (accion === "pagar") {
            const saldo = obtenerSaldoPendiente(prestamo);
            if (saldo > 0) {
                const pagos = obtenerPagos();
                pagos.unshift({
                    id: "PG-" + Math.floor(1000 + Math.random() * 9000),
                    prestamoId: prestamo.id,
                    cliente: prestamo.cliente,
                    monto: saldo,
                    fecha: new Date().toISOString().slice(0, 10),
                    nota: "Liquidación directa (Admin)"
                });
                guardarPagos(pagos);
            }
            lista = lista.map((item) => item.id === id ? { ...item, estado: "Pagado" } : item);
            guardarPrestamos(lista);
            renderizarPrestamos();
            mostrarAlerta("alertaPrestamos", `El préstamo <strong>${id}</strong> fue liquidado completamente.`, "info");
        }

        if (accion === "eliminar") {
            if (!confirm(`¿Seguro que deseas eliminar el préstamo ${id} y sus pagos asociados?`)) return;
            lista = lista.filter((item) => item.id !== id);
            guardarPrestamos(lista);
            guardarPagos(obtenerPagos().filter((pg) => pg.prestamoId !== id));
            renderizarPrestamos();
            mostrarAlerta("alertaPrestamos", `El préstamo <strong>${id}</strong> fue eliminado del registro local.`, "warning");
        }
    };
}

function abrirModalPago(prestamo) {
    const modalEl = document.getElementById("modalRegistrarPago");
    if (!modalEl) return;

    const saldo = obtenerSaldoPendiente(prestamo);
    document.getElementById("pagoPrestamoId").value = prestamo.id;
    document.getElementById("infoPrestamoPago").textContent = `${prestamo.id} — ${prestamo.cliente} (Saldo pendiente: ${formatoMoneda(saldo)})`;
    const inputMonto = document.getElementById("montoAbono");
    inputMonto.value = Math.min(Number(prestamo.pagoSemanal), saldo);
    inputMonto.max = saldo;

    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}

// ==========================================
// MÓDULO ALTA DE CLIENTES (agregar-cliente.html)
// ==========================================
function iniciarModuloAgregarCliente() {
    const formCliente = document.getElementById("formAgregarCliente");
    if (!formCliente) return;

    renderizarClientesLocales();

    formCliente.addEventListener("submit", (event) => {
        event.preventDefault();

        const nombre = document.getElementById("nombreCliente").value.trim();
        const apellido = document.getElementById("apellidoCliente").value.trim();
        const correo = document.getElementById("correoCliente").value.trim();
        const telefono = document.getElementById("telefonoCliente").value.trim();
        const ciudad = document.getElementById("ciudadCliente").value.trim();
        const empresa = document.getElementById("empresaCliente").value.trim();

        if (!nombre || !apellido || !correo || !telefono) {
            mostrarAlerta("alertaAgregarCliente", "Completa todos los campos obligatorios.", "danger");
            return;
        }

        const clientes = obtenerClientesLocales();
        const nuevoCliente = {
            id: "CL-" + Math.floor(1000 + Math.random() * 9000),
            nombre,
            apellido,
            correo,
            telefono,
            ciudad: ciudad || "León, Gto.",
            empresa: empresa || "Particular"
        };

        clientes.unshift(nuevoCliente);
        guardarClientesLocales(clientes);
        formCliente.reset();

        renderizarClientesLocales();
        mostrarAlerta(
            "alertaAgregarCliente",
            `Cliente <strong>${nombre} ${apellido}</strong> guardado en localStorage. Ya puedes verlo también en <a href="clientes.html" class="alert-link">Catálogo de Clientes</a>.`,
            "success"
        );
    });
}

function renderizarClientesLocales() {
    const cuerpo = document.getElementById("cuerpoClientesLocales");
    if (!cuerpo) return;

    const clientes = obtenerClientesLocales();
    cuerpo.innerHTML = "";

    if (clientes.length === 0) {
        cuerpo.innerHTML = `
            <tr>
                <td colspan="6" class="text-center text-muted py-3">
                    Aún no has registrado clientes locales. Usa el formulario de arriba para agregar el primero.
                </td>
            </tr>
        `;
        return;
    }

    const admin = esAdmin();

    clientes.forEach((c) => {
        const fila = document.createElement("tr");
        const celdaAccion = admin
            ? `<button type="button" class="btn btn-sm btn-outline-danger" data-eliminar-cliente="${c.id}">🗑️ Eliminar</button>`
            : `<span class="badge bg-light text-muted border">Solo Admin</span>`;

        fila.innerHTML = `
            <td class="fw-semibold">${c.id}</td>
            <td>${c.nombre} ${c.apellido}</td>
            <td>${c.correo}</td>
            <td>${c.telefono}</td>
            <td>${c.ciudad} - ${c.empresa}</td>
            <td>${celdaAccion}</td>
        `;
        cuerpo.appendChild(fila);
    });

    cuerpo.onclick = (event) => {
        const btn = event.target.closest("button[data-eliminar-cliente]");
        if (!btn || !esAdmin()) return;

        const id = btn.dataset.eliminarCliente;
        if (!confirm(`¿Eliminar al cliente local ${id}?`)) return;

        const actualizados = obtenerClientesLocales().filter((c) => c.id !== id);
        guardarClientesLocales(actualizados);
        renderizarClientesLocales();
        mostrarAlerta("alertaAgregarCliente", `Cliente <strong>${id}</strong> eliminado de localStorage.`, "warning");
    };
}

document.addEventListener("DOMContentLoaded", () => {
    iniciarModuloPrestamos();
    iniciarModuloAgregarCliente();
});
