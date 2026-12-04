# Práctica: ETL — Extraer, Transformar y Cargar

**Humbrahexx Studio** · Simulación visual de un pipeline ETL con HTML, CSS y JavaScript puro.

En esta práctica vas a limpiar datos de ventas que llegan de tres fuentes distintas y con errores reales:

| Fuente | Archivo | Problemas que trae |
|---|---|---|
| Tienda física | `ventas_tienda.csv` | precios con `$` y comas, fechas en 3 formatos, cantidad escrita con letra, un precio `N/A`, un registro duplicado |
| Tienda en línea | `api/pedidos.json` | nombres de campo distintos, un pedido sin id, una región que no existe, otro duplicado |
| App móvil | `app_ventas.log` | texto libre que hay que interpretar, una línea de error y una fecha `ayer` |

Todo corre en el navegador: no necesitas instalar nada.

---

## Estructura

```
ETL_Practica_Humbrahexx/
├── practica/      ← aquí trabajas tú (etl.js tiene 8 TODO)
│   ├── index.html
│   ├── style.css
│   ├── datos.js       las 3 fuentes de datos simuladas
│   ├── etl.js         ★ la lógica del ETL (lo que completas)
│   └── simulacion.js  la animación (no necesitas tocarla)
├── solucion/      ← la versión terminada, para comparar
└── README.md
```

## Cómo ejecutarla

1. Abre `practica/index.html` con doble clic (Chrome, Edge o Firefox).
2. Presiona **▶ INICIAR**.
3. Observa: casi todo se rechaza y los indicadores muestran `NaN`. Eso es lo que pasa cuando cargas datos **sin transformarlos**.
4. Abre `practica/etl.js` en tu editor (VS Code recomendado), resuelve los TODO y recarga la página.

## Los 8 retos

| # | Paso | Qué hacer |
|---|---|---|
| 1 | Validar | Rechazar registros sin `id` |
| 2 | Validar | Convertir la cantidad a número entero mayor a 0 (`"tres"` debe rechazarse) |
| 3 | Limpiar | Convertir `"$1,250.00"`, `"1250 MXN"` y `1250` al número `1250` |
| 4 | Limpiar | Dejar el nombre del cliente sin espacios extra y en formato *Nombre Apellido* |
| 5 | Normalizar | Aceptar fechas `dd/mm/aaaa` |
| 6 | Normalizar | Aceptar fechas `Mar 5 2026` usando el objeto `MESES` |
| 7 | Normalizar | Unificar regiones (`" NORTE "`, `Nte` → `Norte`) con el diccionario `REGIONES` |
| 8 | Deduplicar | Rechazar registros repetidos usando `contexto.vistos` (un `Set`) |

## ¿Cómo sé que terminé?

Al finalizar la simulación debes ver exactamente:

- **49** filas cargadas en el Data Warehouse
- **8** registros rechazados
- **86 %** de calidad de datos
- Ventas cargadas: **$334,927**

Cada rechazo debe tener su motivo correcto en el panel rojo (cantidad inválida, precio inválido, sin id, región desconocida, fecha inválida, duplicado y línea ilegible).

Con **⬇ CSV** descargas las filas limpias del almacén, listas para abrir en Excel o Power BI.

## Retos extra

- Agrega una cuarta fuente (por ejemplo, ventas por WhatsApp) en `datos.js` y léela en `extraer()`.
- Agrega un sexto paso que rechace ventas con fecha en el futuro.
- Pasa la misma lógica a Python con `pandas` y compara los resultados.

---

Hecho por **Humbrahexx Studio** · Sígueme como **@humbrahexx** en YouTube, TikTok e Instagram.
