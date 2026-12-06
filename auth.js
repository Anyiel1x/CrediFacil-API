/**
 * Módulo de Autenticación y Control de Roles — Gestión de sesionCrediFacil en sessionStorage y protección de rutas por data-roles.
 */
// Gestión de autenticación, control de acceso por roles y sessionStorage
const CLAVE_SESION = "sesionCrediFacil";

// Credenciales de demostración con los 3 roles de CrediFácil
const USUARIOS_DEMO = [
    {
        username: "admin",
        password: "123",
        usuario: "Angel López",
        rol: "admin"
    },
    {
        username: "promotor",
        password: "123",
        usuario: "Leonardo Villalobos",
        rol: "promotor"
    },
    {
        username: "cliente",
        password: "123",
        usuario: "Emily Johnson",
        rol: "cliente"
    }
];

function obtenerSesion() {
    const raw = sessionStorage.getItem(CLAVE_SESION);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (error) {
        sessionStorage.removeItem(CLAVE_SESION);
        return null;
    }
}

function esAdmin() {
    const sesion = obtenerSesion();
    return Boolean(sesion && sesion.rol === "admin");
}

function esCliente() {
    const sesion = obtenerSesion();
    return Boolean(sesion && sesion.rol === "cliente");
}

function destinoPorRol(rol) {
    return rol === "cliente" ? "portal-cliente.html" : "dashboard.html";
}

function verificarSesion(rolesPermitidos = null) {
    const sesion = obtenerSesion();
    if (!sesion) {
        window.location.replace("index.html");
        return null;
    }

    // Bloqueo por manipulación directa de URL según el rol autorizado en la página
    const rolesPagina = rolesPermitidos || obtenerRolesPermitidosPagina();
    if (rolesPagina.length > 0 && !rolesPagina.includes(sesion.rol)) {
        window.location.replace(destinoPorRol(sesion.rol));
        return null;
    }

    return sesion;
}

function obtenerRolesPermitidosPagina() {
    const attr = document.body?.dataset?.roles;
    if (!attr) return [];
    return attr.split(",").map((r) => r.trim()).filter(Boolean);
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    window.location.replace("index.html");
}

function iniciarNavbarSesion() {
    const sesion = obtenerSesion();
    if (!sesion) return;

    const etiquetaUsuario = document.getElementById("nombreUsuario");
    if (etiquetaUsuario) {
        etiquetaUsuario.textContent = sesion.usuario;
    }

    const badgeRol = document.getElementById("rolUsuario");
    if (badgeRol) {
        const etiquetas = {
            admin: { texto: "Admin", clase: "badge badge-rol-admin" },
            promotor: { texto: "Promotor", clase: "badge badge-rol-promotor" },
            cliente: { texto: "Cliente", clase: "badge badge-rol-cliente" }
        };
        const info = etiquetas[sesion.rol] || etiquetas.promotor;
        badgeRol.textContent = info.texto;
        badgeRol.className = info.clase;
    }

    const btnCerrar = document.getElementById("btnCerrarSesion");
    if (btnCerrar && !btnCerrar.dataset.authBound) {
        btnCerrar.dataset.authBound = "true";
        btnCerrar.addEventListener("click", cerrarSesion);
    }
}

// Inicialización automática al cargar el DOM
document.addEventListener("DOMContentLoaded", () => {
    const formLogin = document.getElementById("formLogin");

    if (formLogin) {
        const sesionActiva = obtenerSesion();
        if (sesionActiva) {
            window.location.replace(destinoPorRol(sesionActiva.rol));
            return;
        }

        const inputUsuario = document.getElementById("usuario");
        const inputPassword = document.getElementById("password");
        const alertaLogin = document.getElementById("alertaLogin");

        const botonesDemo = [
            { id: "btnDemoAdmin", user: "admin", pass: "123" },
            { id: "btnDemoPromotor", user: "promotor", pass: "123" },
            { id: "btnDemoCliente", user: "cliente", pass: "123" }
        ];

        botonesDemo.forEach(({ id, user, pass }) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener("click", () => {
                    inputUsuario.value = user;
                    inputPassword.value = pass;
                    alertaLogin.classList.add("d-none");
                });
            }
        });

        formLogin.addEventListener("submit", (event) => {
            event.preventDefault();
            alertaLogin.classList.add("d-none");

            const userIngresado = inputUsuario.value.trim().toLowerCase();
            const passIngresada = inputPassword.value.trim();

            if (!userIngresado || !passIngresada) {
                mostrarErrorLogin("Por favor ingresa tu usuario y contraseña.");
                return;
            }

            const encontrado = USUARIOS_DEMO.find(
                (u) => u.username === userIngresado && u.password === passIngresada
            );

            if (!encontrado) {
                mostrarErrorLogin("Credenciales incorrectas. Usa admin, promotor o cliente con contraseña 123.");
                return;
            }

            const datosSesion = {
                usuario: encontrado.usuario,
                username: encontrado.username,
                rol: encontrado.rol
            };

            sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datosSesion));
            window.location.href = destinoPorRol(encontrado.rol);
        });

        function mostrarErrorLogin(mensaje) {
            alertaLogin.textContent = mensaje;
            alertaLogin.classList.remove("d-none");
        }
    } else {
        const sesion = verificarSesion();
        if (sesion) {
            iniciarNavbarSesion();
        }
    }
});
