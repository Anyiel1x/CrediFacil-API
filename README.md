# CrediFácil Financiera — Aplicación Web con API REST JSON

Proyecto final colaborativo para la materia **Aplicaciones Web** (Universidad Tecnológica de León). Evolución del sistema **CrediFácil** incorporando **Bootstrap 5.3**, manipulación del **DOM**, gestión de sesiones con **`sessionStorage`**, persistencia con **`localStorage`**, control de acceso por **3 roles** y consumo de una **API REST en formato JSON**.

## Integrantes
* **López Guzmán Angel Gabriel** — Coordinación del repositorio, integración general, Dashboard (`dashboard.html`), estilos institucionales (`css/styles.css`), portal de cliente (`portal-cliente.html`) y despliegue en GitHub Pages.
* **Villalobos Castillo Leonardo Adair** — Módulo de catálogo de clientes, filtro dinámico en el DOM y consumo de la API JSON DummyJSON (`clientes.html` y `js/api.js`).
* **De Los Santos Vivanco Abril** — Propuesta de control de acceso por roles, estructura de inicio de sesión (`index.html`, `js/auth.js`) y validación funcional.
* **Vergara Pineda Jael** — Definición de flujos para gestión de préstamos y alta de clientes (`prestamos.html`, `agregar-cliente.html`, `js/storage.js`) y pruebas de interfaz.

## API JSON Utilizada
* **Nombre:** DummyJSON Users API
* **URL:** `https://dummyjson.com/users`
* **Uso:** Consulta dinámica mediante `fetch()` para mostrar la cartera de clientes en `clientes.html`, indicadores en `dashboard.html`, perfil del cliente en `portal-cliente.html` y autocompletado en el registro de préstamos.

## Credenciales de Demostración (Control de Acceso por Roles)
| Rol | Usuario | Contraseña | Vistas permitidas y permisos |
| :--- | :--- | :--- | :--- |
| **Administrador (`admin`)** | `admin` | `123` | `dashboard.html`, `clientes.html`, `prestamos.html`, `agregar-cliente.html`. Control total: consulta API, alta de clientes/préstamos, registro de abonos, liquidación y eliminación de registros. |
| **Promotor (`promotor`)** | `promotor` | `123` | `dashboard.html`, `clientes.html`, `prestamos.html`, `agregar-cliente.html`. Operación de campo: consulta API, registro de clientes/préstamos y cobro de abonos (eliminación y liquidación forzada ocultas). |
| **Cliente (`cliente`)** | `cliente` | `123` | Exclusivamente `portal-cliente.html`. Consulta su saldo pendiente, avance de pago, historial de abonos y simulador de crédito. Cualquier intento de entrar a vistas administrativas redirige automáticamente a su portal. |

## Tecnologías
* HTML5 semántico (6 vistas independientes)
* CSS3 personalizado con variables `:root` (`css/styles.css`)
* Bootstrap 5.3.3 (vía CDN)
* JavaScript ES6 (`fetch`, manipulación del DOM, `sessionStorage`, `localStorage`)
* GitHub Pages

##Mapa de navegacion
index.html (Login - sessionStorage)
 ├── [Rol: admin / promotor] ──► dashboard.html (KPIs API + localStorage)
 │                                 ├── clientes.html (API DummyJSON + filtro + modal)
 │                                 │     └── agregar-cliente.html (Alta en localStorage)
 │                                 └── prestamos.html (CRUD préstamos + abonos por rol)
 └── [Rol: cliente] ───────────► portal-cliente.html (Saldo, historial y simulador)

## Estructura del Proyecto
```text
CrediFacil_API_Final_v2/
├── index.html             # Inicio de sesión con 3 roles (sessionStorage)
├── dashboard.html         # Panel principal con KPIs en vivo (API + localStorage)
├── clientes.html          # Catálogo de clientes desde DummyJSON API + clientes locales
├── prestamos.html         # Gestión de préstamos, registro de abonos y control por rol
├── agregar-cliente.html   # Formulario de alta de clientes en localStorage
├── portal-cliente.html    # Portal exclusivo del rol Cliente (saldo, pagos y simulador)
├── css/
│   └── styles.css         # Paleta institucional de CrediFácil y utilidades responsivas
├── js/
│   ├── auth.js            # Validación de sesión, roles y protección de rutas por URL
│   ├── api.js             # Consumo de DummyJSON API, filtro DOM y modal de detalle
│   ├── storage.js         # CRUD en localStorage (préstamos, pagos y clientes locales)
│   ├── dashboard.js       # Indicadores KPI y tabla de préstamos recientes
│   └── portal-cliente.js  # Estado de cuenta del cliente y simulador de préstamo
└── img/
    └── logo.png           # Logotipo de CrediFácil Financiera
```

## Matriz de Trazabilidad
| Requerimiento | Vista | Implementación |
| :--- | :--- | :--- |
| Acceso y control por 3 roles | `index.html` | Formulario Bootstrap + `sessionStorage` (`sesionCrediFacil`) y bloqueo por URL en `js/auth.js` |
| Panel de indicadores | `dashboard.html` | Tarjetas KPI con conteo en vivo de API y cobranza en `localStorage` (`js/dashboard.js`) |
| Consulta de API JSON | `clientes.html` | `fetch()` a `https://dummyjson.com/users`, filtro DOM y modal de detalle (`js/api.js`) |
| Gestión de préstamos y cobranza | `prestamos.html` | CRUD en `localStorage` (`prestamosCrediFacil` y `pagosCrediFacil`) + modal de abonos (`js/storage.js`) |
| Alta de clientes locales | `agregar-cliente.html` | Formulario validado persistido en `clientesCrediFacil` e integrado al catálogo |
| Portal de consulta del cliente | `portal-cliente.html` | Saldo pendiente, progreso, historial de pagos en vivo y simulador de préstamo (`js/portal-cliente.js`) |

## Declaración de Uso de Asistentes de IA
Se utilizó un asistente de inteligencia artificial como apoyo para la estructuración de componentes Bootstrap 5, integración modular en JavaScript y documentación del proyecto, validando y probando manualmente cada vista y flujo antes de su publicación.
