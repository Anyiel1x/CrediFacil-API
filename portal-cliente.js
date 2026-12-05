// Lógica del Portal del Cliente: consulta de saldo, historial de pagos y simulador de préstamo
document.addEventListener("DOMContentLoaded", async () => {
    const sesion = typeof obtenerSesion === "function" ? obtenerSesion() : null;
    if (!sesion || sesion.rol !== "cliente") return;

    const saludo = document.getElementById("saludoCliente");
    if (saludo) {
        saludo.textContent = `Hola, ${sesion.usuario}`;
    }

    cargarPerfilDesdeAPI(sesion.usuario);
    cargarEstadoCuentaCliente(sesion.usuario);
    iniciarSimuladorPrestamo();
});

async function cargarPerfilDesdeAPI(nombreCliente) {
    const cajaPerfil = document.getElementById("datosPerfilApi");
    if (!cajaPerfil) return;

    try {
        const resp = await fetch("https://dummyjson.com/users/1");
        if (!resp.ok) throw new Error("Error HTTP");
        const u = await resp.json();
        cajaPerfil.innerHTML = `
            <span class="me-3">📧 ${u.email}</span>
            <span class="me-3">📞 ${u.phone}</span>
            <span>📍 ${u.address.city}</span>
        `;
    } catch (error) {
        cajaPerfil.textContent = `Cliente verificado: ${nombreCliente}`;
    }
}

function cargarEstadoCuentaCliente(nombreCliente) {
    const prestamos = obtenerPrestamos().filter(
        (p) => p.cliente.toLowerCase() === nombreCliente.toLowerCase()
    );
    const idsPrestamos = prestamos.map((p) => p.id);
    const pagos = obtenerPagos().filter((pg) => idsPrestamos.includes(pg.prestamoId));

    const totalContratado = prestamos.reduce((acc, p) => acc + Number(p.totalPagar || 0), 0);
    const totalAbonado = pagos.reduce((acc, pg) => acc + Number(pg.monto || 0), 0);
    const saldoPendiente = prestamos.reduce((acc, p) => acc + obtenerSaldoPendiente(p), 0);
    const porcentaje = totalContratado > 0 ? Math.min(100, Math.round((totalAbonado / totalContratado) * 100)) : 0;

    const kpiContratado = document.getElementById("cliTotalContratado");
    const kpiAbonado = document.getElementById("cliTotalAbonado");
    const kpiSaldo = document.getElementById("cliSaldoPendiente");
    const barra = document.getElementById("barraProgresoPago");
    const textoProgreso = document.getElementById("textoProgresoPago");

    if (kpiContratado) kpiContratado.textContent = formatoMoneda(totalContratado);
    if (kpiAbonado) kpiAbonado.textContent = formatoMoneda(totalAbonado);
    if (kpiSaldo) kpiSaldo.textContent = formatoMoneda(saldoPendiente);
    if (barra) {
        barra.style.width = `${porcentaje}%`;
        barra.setAttribute("aria-valuenow", String(porcentaje));
    }
    if (textoProgreso) textoProgreso.textContent = `${porcentaje}% pagado`;

    // Tabla de mis préstamos
    const tablaPrestamos = document.getElementById("tablaMisPrestamos");
    if (tablaPrestamos) {
        tablaPrestamos.innerHTML = "";
        if (prestamos.length === 0) {
            tablaPrestamos.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No tienes préstamos activos registrados.</td></tr>';
        } else {
            prestamos.forEach((p) => {
                const saldo = obtenerSaldoPendiente(p);
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td class="fw-semibold">${p.id}</td>
                    <td>${p.fecha}</td>
                    <td>${formatoMoneda(p.totalPagar)}</td>
                    <td>${formatoMoneda(p.pagoSemanal)} (${p.semanas} sem.)</td>
                    <td class="fw-semibold ${saldo > 0 ? "text-danger" : "text-success"}">${formatoMoneda(saldo)}</td>
                    <td><span class="badge ${p.estado === "Pagado" ? "bg-success" : "bg-warning text-dark"}">${p.estado}</span></td>
                `;
                tablaPrestamos.appendChild(tr);
            });
        }
    }

    // Tabla de historial de pagos
    const tablaPagos = document.getElementById("tablaMisPagos");
    if (tablaPagos) {
        tablaPagos.innerHTML = "";
        if (pagos.length === 0) {
            tablaPagos.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Aún no se registran abonos en tu cuenta.</td></tr>';
        } else {
            pagos.forEach((pg) => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td class="fw-semibold">${pg.id}</td>
                    <td>${pg.prestamoId}</td>
                    <td>${pg.fecha}</td>
                    <td class="text-success fw-semibold">${formatoMoneda(pg.monto)}</td>
                    <td>${pg.nota}</td>
                `;
                tablaPagos.appendChild(tr);
            });
        }
    }
}

function iniciarSimuladorPrestamo() {
    const montoInput = document.getElementById("simMonto");
    const semanasSelect = document.getElementById("simSemanas");
    const resultado = document.getElementById("simResultado");
    if (!montoInput || !semanasSelect || !resultado) return;

    function calcular() {
        const monto = Number(montoInput.value || 0);
        const semanas = Number(semanasSelect.value || 12);
        const tasa = 10; // 10% fijo referencial
        if (monto < 500) {
            resultado.innerHTML = '<span class="text-muted">Ingresa un monto mínimo de $500 MXN para cotizar.</span>';
            return;
        }
        const total = monto * (1 + tasa / 100);
        const cuota = total / semanas;
        resultado.innerHTML = `
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                    <span class="d-block small text-muted">Total estimado (10% interés)</span>
                    <strong class="fs-5 text-primary">${formatoMoneda(total)}</strong>
                </div>
                <div class="text-sm-end">
                    <span class="d-block small text-muted">Pago semanal aproximado</span>
                    <strong class="fs-5 text-success">${formatoMoneda(cuota)} / sem.</strong>
                </div>
            </div>
        `;
    }

    montoInput.addEventListener("input", calcular);
    semanasSelect.addEventListener("change", calcular);
    calcular();
}
