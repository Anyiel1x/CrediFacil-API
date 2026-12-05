// Lógica del Dashboard principal: integra sessionStorage, API DummyJSON y localStorage
document.addEventListener("DOMContentLoaded", async () => {
    const sesion = typeof obtenerSesion === "function" ? obtenerSesion() : null;
    if (!sesion || sesion.rol === "cliente") return;

    const saludo = document.getElementById("saludoUsuario");
    const descripcionRol = document.getElementById("descripcionRol");

    if (saludo) {
        saludo.textContent = `Bienvenido, ${sesion.usuario}`;
    }

    if (descripcionRol) {
        if (sesion.rol === "admin") {
            descripcionRol.textContent = "Rol Administrador: control total sobre la cartera de clientes, préstamos, cobros y depuración de registros.";
        } else {
            descripcionRol.textContent = "Rol Promotor: consulta de clientes API, registro de nuevos préstamos y cobro de abonos semanales.";
        }
    }

    const prestamos = typeof obtenerPrestamos === "function" ? obtenerPrestamos() : [];
    const pagos = typeof obtenerPagos === "function" ? obtenerPagos() : [];

    const prestamosActivos = prestamos.filter((p) => p.estado === "Activo");
    const capitalPrestado = prestamos.reduce((acc, p) => acc + Number(p.monto || 0), 0);
    const cobranzaTotal = pagos.reduce((acc, pg) => acc + Number(pg.monto || 0), 0);

    const kpiPrestamos = document.getElementById("kpiPrestamosActivos");
    const kpiCapital = document.getElementById("kpiCapitalPrestado");
    const kpiCobranza = document.getElementById("kpiCobranzaTotal");

    if (kpiPrestamos) kpiPrestamos.textContent = prestamosActivos.length;
    if (kpiCapital) kpiCapital.textContent = formatoMoneda(capitalPrestado);
    if (kpiCobranza) kpiCobranza.textContent = formatoMoneda(cobranzaTotal);

    const tablaResumen = document.getElementById("tablaUltimosPrestamos");
    if (tablaResumen) {
        tablaResumen.innerHTML = "";
        prestamos.slice(0, 5).forEach((p) => {
            const saldo = obtenerSaldoPendiente(p);
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td class="fw-semibold">${p.id}</td>
                <td>${p.cliente}</td>
                <td>${formatoMoneda(p.monto)}</td>
                <td class="fw-semibold ${saldo > 0 ? "text-danger" : "text-success"}">${formatoMoneda(saldo)}</td>
                <td><span class="badge ${p.estado === "Pagado" ? "bg-success" : "bg-warning text-dark"}">${p.estado}</span></td>
            `;
            tablaResumen.appendChild(tr);
        });
    }

    const kpiApi = document.getElementById("kpiClientesApi");
    try {
        const resp = await fetch("https://dummyjson.com/users");
        if (!resp.ok) throw new Error("Error HTTP " + resp.status);
        const data = await resp.json();
        if (kpiApi) kpiApi.textContent = data.users.length;
    } catch (error) {
        if (kpiApi) kpiApi.textContent = "Error";
    }
});
