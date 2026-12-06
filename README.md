# Practica2_BOCATERÍA

# Ejemplo: cargar modelos 3D con model-viewer

**Maquetación Web con Hojas de Estilo · 3D en el navegador**

[model-viewer](https://modelviewer.dev/) es una etiqueta HTML de Google para enseñar modelos 3D (`.glb`) en la web sin escribir código 3D. Se gira con el ratón o el dedo, hace zoom y tiene sombra, todo con atributos.

## Archivos

```
Ejemplo_model_viewer/
├── index.html
├── css/styles.css
├── js/main.js          ← la pantalla de carga
└── models/
    ├── macdonald.glb
    └── macdonald_mouse.glb
```

## Importante: ábrelo con Live Server

Si abres `index.html` con doble clic (`file://...`), **los modelos no cargan**: el navegador no deja que una página lea archivos del disco por su cuenta. Ábrelo con la extensión **Live Server** de VS Code (botón *Go Live*) o publícalo en GitHub Pages.

---

## 1 · Cargar model-viewer desde el CDN

En el `<head>`. Fíjate en el `type="module"`: sin él no funciona.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
```

## 2 · Poner un modelo en el HTML

```html
<model-viewer
    src="models/macdonald.glb"
    alt="Gato metido en una bolsa de patatas fritas"
    camera-controls
    auto-rotate
    shadow-intensity="1"
    touch-action="pan-y">
</model-viewer>
```

| Atributo | Qué hace |
|---|---|
| `src` | la ruta al modelo `.glb` |
| `alt` | descripción para lectores de pantalla (obligatorio, como en `<img>`) |
| `camera-controls` | permite girar y hacer zoom con el ratón o el dedo |
| `auto-rotate` | gira solo mientras no lo tocas |
| `shadow-intensity` | sombra en el suelo (de 0 a 1) |
| `touch-action="pan-y"` | en el móvil, deslizar en vertical sigue haciendo scroll en la página |

Y en el CSS, **dale tamaño**: `<model-viewer>` es una etiqueta más y, sin alto, apenas se ve.

```css
model-viewer {
    display: block;
    width: 100%;
    height: 28rem;
}
```

## 3 · La pantalla de carga

Va **dentro** de `<model-viewer>`, en el hueco (`slot`) que se llama `progress-bar`:

```html
<model-viewer src="models/macdonald.glb" ...>
    <div slot="progress-bar" class="carga">
        <div class="carga-icono"></div>
        <p class="carga-texto">Cargando modelo… <span class="carga-porcentaje">0</span> %</p>
        <div class="carga-barra"><div class="carga-relleno"></div></div>
    </div>
</model-viewer>
```

Y en `js/main.js` escuchamos los eventos de model-viewer:

| Evento | Cuándo |
|---|---|
| `progress` | mientras descarga: `evento.detail.totalProgress` va de 0 a 1 |
| `load` | el modelo ya se ve: ocultamos la pantalla de carga |
| `error` | no se ha podido cargar (ruta mal escrita, archivo roto...) |

## Para seguir probando

- Cambia `shadow-intensity`, quita `auto-rotate` o añade `exposure="1.5"`.
- Mete otro modelo: copia el `<figure>` entero y cambia solo `src` y `alt`.
- Prueba el editor oficial para ajustar cámara, luz y fondo y copiar el código: [modelviewer.dev/editor](https://modelviewer.dev/editor/)
- Ejemplos y todos los atributos: [modelviewer.dev/examples](https://modelviewer.dev/examples/loading/)

