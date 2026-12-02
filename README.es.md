<p align="center">
  <img src="docs/media/logo.png" alt="Logotipo de C3D Reader" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>Explora el movimiento. Inspecciona tus datos.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · Español · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![Vista general de C3D Reader: un espacio de trabajo local para datos de movimiento C3D con marcadores 3D, señales y eventos sincronizados y exportación CSV a frecuencia completa](docs/media/overview.en.png)

Visor local de captura de movimiento C3D inspirado en [Mokka](https://biomechanical-toolkit.github.io/mokka/), pensado para inspeccionar grabaciones de Vicon, adquisiciones de marcha y datos biomecánicos. Permite abrir adquisiciones, inspeccionar marcadores 3D y señales sincronizadas, navegar por los eventos de la marcha y exportar datos CSV a resolución completa. Está disponible como app de escritorio para macOS y como versión local para navegador. La interfaz admite chino simplificado e inglés.

[Descargar para macOS](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [Primeros pasos](#primeros-pasos) · [Desarrollo](#desarrollo-y-pruebas)

## Demostración

Grabada en la interfaz real usando únicamente el ejemplo sintético de marcha generado: reproducción 3D → vistas y estelas de marcadores → señales sintéticas de fuerza y EMG → navegación por eventos de marcha → exportación CSV → ajustes de tema / idioma → redimensionado de paneles.

El ejemplo lo genera `backend/demo.py`: una figura de cuerpo entero con proporciones corporales de adulto y una temporización de marcha habitual, con 39 marcadores de estilo Plug-in Gait, que está de pie, empieza a caminar, recorre unos 5,5 m de suelo y se detiene poco a poco, de modo que las gráficas de posición suben por escalones en lugar de repetirse como una onda periódica. Cada pie apoyado se queda donde cae, sin deslizarse. La pelvis se eleva, oscila y rota sobre cada pierna de apoyo; los pies pasan del contacto inicial del talón (heel strike) al pie plano, a la elevación del talón y a la propulsión; las rodillas se flexionan unos 60° en la fase de oscilación; los brazos se balancean en oposición a las piernas. Los dos lados no son simétricos: la longitud de paso, la altura del pie sobre el suelo, el balanceo de los brazos y la cadencia varían ligeramente en cada zancada, y la trayectoria no es perfectamente recta ni regular. En bipedestación, cada pie soporta aproximadamente la mitad del peso corporal, y la carga y la EMG varían en cada paso. Tiene 800 fotogramas a 100 Hz, con cuatro canales analógicos a 1000 Hz. El movimiento, las fuerzas, la EMG, el COM y los eventos son datos generados con fines ilustrativos, no mediciones de ninguna persona, y no tienen significado clínico. Las conexiones 3D son ayudas visuales inferidas de las etiquetas de los marcadores.

![Demostración de C3D Reader con reproducción 3D, selección de canales, navegación por eventos y exportación CSV](docs/media/demo.gif)

[Ver la versión MP4, más nítida](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4). La demostración usa la versión de navegador; la app de escritorio comparte el mismo entorno de trabajo de datos. Los medios actuales contienen solo el ejemplo sintético, sin movimiento de participantes, formas de onda medidas, video original ni archivos de adquisición.

## Funciones

- Reproducción 3D de marcadores, órbita, desplazamiento, zoom, vistas frontal / lateral / superior y cambio entre Z-up / Y-up.
- Selección, visibilidad y etiquetas de marcadores, y estelas que muestran los 1,5 segundos previos del marcador seleccionado.
- Conexiones inferidas de las etiquetas habituales de Plug-in Gait; ocultación opcional de los puntos de coordenadas de los modelos de Vicon.
- Gráficas XYZ, salidas del modelo como ángulos articulares / fuerzas / momentos / potencias, y señales analógicas, incluidos canales de EMG / IMU.
- Línea de tiempo sincronizada, números de fotograma originales, reproducción a 0.1×–2×, bucle, navegación por eventos e intervalos de observación.
- Marcado manual del contacto inicial del talón y del despegue de los dedos (toe off) izquierdo / derecho (teclas 1–4), guardado en `<trial>.events.json` junto al C3D sin modificar la grabación, con exportación de eventos a CSV.
- Videos locales y secuencias de imágenes numeradas junto a Vicon, con emparejamiento automático del movimiento en macOS, anclajes manuales, JSON de alineación COM, bases de marcas de tiempo y búsqueda por correlación sobre señales de video existentes.
- Inspector de parámetros C3D con grupos, dimensiones y valores brutos; contornos de las plataformas de fuerza en la vista 3D.
- La exportación CSV incluye por defecto todos los puntos del archivo actual, incluidas las salidas del modelo y el COM de origen. Puedes elegir el COM / sus proyecciones sobre el suelo, un canal seleccionado o todos los canales analógicos, y la grabación completa o el rango de fotogramas actual.
- Exportación CSV de una carpeta completa con todos los canales de puntos / modelo y analógicos a resolución completa, con progreso, cancelación y un manifiesto de errores.
- Ajustes de tema oscuro / claro / del sistema y de idioma chino / inglés, que se guardan automáticamente.
- Descripciones emergentes: al dejar el puntero sobre un botón u opción se muestran su nombre, su función y su atajo, y el motivo por el que un control desactivado no está disponible. También aparecen con el foco del teclado.
- **Auto trim** (recorte automático): omite los fotogramas del inicio y del final en los que faltan marcadores y reproduce solo la parte intermedia.
- Un área 3D predeterminada más grande y divisores arrastrables para ambos paneles laterales y para la división 3D / señales, con tamaños que se recuerdan.
- Parámetros divididos de Vicon para etiquetas, unidades, escala y offset en adquisiciones con más de 255 canales.
- Lectura con mapeo en memoria y bloques de transferencia de 500 fotogramas para adquisiciones de varios cientos de MB.
- Una demostración sintética de marcha reproducible, para probar la app sin necesidad de grabaciones experimentales.

## Primeros pasos

### App de escritorio para macOS (recomendada)

Descarga `C3D-Reader-0.4.6-macOS-arm64.dmg` desde [Releases](https://github.com/SourorangeChen/C3D_Reader/releases). Haz doble clic en la imagen de disco, arrastra **C3D Reader.app** al acceso directo **Applications** y ábrela desde Aplicaciones. Expulsa la imagen de disco tras la instalación. También hay disponible un archivo ZIP. La versión actual requiere **Apple Silicon (M1 / M2 / M3 / M4 y posteriores) y macOS 14+**. No hay versión para Mac con Intel.

La app de escritorio incluye Python, el motor de lectura, Chromium y los recursos del frontend. No necesitas instalar Python ni Node.js, conectarte a internet ni iniciar tú mismo un servicio web.

- Suelta un archivo `.c3d` en la ventana de la app para abrirlo. Las grabaciones se leen en su ubicación, sin subirlas ni copiarlas.
- Haz clic en **打开 C3D (Open C3D)** o pulsa **⌘O** para seleccionar un archivo con el diálogo nativo de macOS.
- Abre archivos con **Abrir con** (Open With) del Finder, suéltalos sobre el icono del Dock o abre una grabación antes de que la app esté en ejecución. Si la app aún no aparece en la lista, elige **Abrir con → Otra…** (Open With → Other…) y selecciona C3D Reader.
- Haz clic en **打开文件夹 (Open folder)** o pulsa **⌘⇧O** para explorar un directorio de grabaciones.
- Haz clic en **Settings** (Ajustes), abajo a la izquierda, o pulsa **⌘,** para elegir el tema y el idioma de la interfaz.
- Arrastra el borde derecho del panel de archivos, el borde izquierdo del inspector o el divisor entre 3D y señales. Haz doble clic en un divisor para restablecerlo. Con el foco en un divisor, usa las flechas para redimensionarlo o Enter para restablecerlo; desde Settings puedes restablecer toda la disposición.
- Haz clic en **Batch export CSV → Start export** y descarga el ZIP. Con archivos grandes se actualizan el progreso por fotogramas de la conversión de puntos / analógica, el progreso del ZIP y el tiempo transcurrido. Si cierras o recargas la interfaz, vuelve a abrir el diálogo para reconectarte a la tarea.
- Al salir de la app o cerrar su última ventana, el servicio local de lectura se detiene automáticamente.

La versión actual tiene **firma ad hoc; no está firmada con Apple Developer ID ni notarizada**. Las copias compiladas localmente se ejecutan directamente, pero Gatekeeper puede bloquear una copia descargada en otro Mac. Si confías en el proyecto, confírmalo con **Abrir igualmente** (Open Anyway) en **Privacidad y seguridad** (Privacy & Security) de macOS. No desactives las comprobaciones de seguridad del sistema.

![App de escritorio C3D Reader para macOS con el ejemplo sintético de marcha](docs/desktop.jpg)

### Ejecutar la versión de navegador desde el código fuente

Requiere **Python 3.9+** y **Node.js 22.12+ o 24+** para la compilación inicial del frontend. La instalación de dependencias requiere conexión a internet. Una vez compilado, las fuentes tipográficas, la interfaz y el procesamiento de datos funcionan en local sin CDN.

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

Primero crea el entorno Conda `c3d-reader` como se describe en la sección de desarrollo. El lanzador usa ese entorno, instala las dependencias de Python que falten, compila el frontend y abre [http://127.0.0.1:8000](http://127.0.0.1:8000). Haz clic en **打开文件夹 (Open folder)** y pega la ruta de una carpeta que contenga archivos `.c3d`. En macOS, selecciona una carpeta en el Finder y pulsa **⌥⌘C** para copiar su ruta.

Desde una copia del código fuente en macOS, también puedes hacer doble clic en `Start C3D Reader.command`. En Windows, ejecuta `start.bat` después de instalar Python y Node.js.

Opciones adicionales del lanzador:

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

Pulsa **Ctrl+C** en la terminal donde se ejecuta el programa para detener el servicio. Por defecto solo escucha en `127.0.0.1`. Mantén conectadas las unidades externas mientras se leen sus grabaciones.

## Controles

| Acción                             | Método                                                                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Orbitar / desplazar / zoom         | Arrastrar con el botón izquierdo / arrastrar con el botón derecho / rueda de desplazamiento                                            |
| Seleccionar un canal               | Usa las pestañas de marcadores, modelo o analógicos de la izquierda, o haz clic en un marcador 3D                                      |
| Reproducir / pausar                | Space                                                                                                                                  |
| Avanzar fotograma a fotograma      | ← / →; mantén Shift para saltar 10 fotogramas                                                                                          |
| Saltar a los límites del intervalo | Home / End                                                                                                                             |
| Ir a una muestra                   | Haz clic en una gráfica o en un marcador de evento, o introduce un número de fotograma original                                        |
| Marcar eventos de la marcha        | 1 / 2 para el contacto inicial del talón izquierdo / derecho, 3 / 4 para el despegue de los dedos izquierdo / derecho; pulsa de nuevo para eliminar, ⌘Z para deshacer |
| Exportar el archivo actual         | Haz clic en **Export CSV**; por defecto se seleccionan todos los puntos y la grabación completa. Elige el rango de fotogramas actual si lo necesitas |

### Sincronizar videos y secuencias de imágenes (0.4.0 y posteriores)

1. Abre un archivo C3D, haz clic en **Video sync** e importa un video o imágenes numeradas de una sola grabación. También puedes arrastrar y soltar. MP4 / MOV / WebM dependen de los códecs que admita el navegador; se admiten imágenes JPG / PNG / WebP / BMP.
2. Los nombres de archivo de las imágenes deben terminar en su número de fotograma original, como `frame_000123.jpg`. Introduce los FPS de la grabación e indica si los nombres empiezan en cero o en uno. Para una frecuencia de fotogramas variable, importa un CSV `frame,video_pts_s`; su columna de fotograma siempre usa fotogramas de origen numerados desde cero. Las imágenes que faltan quedan como huecos.
3. **Desde 0.4.1, la app de macOS reconoce automáticamente el movimiento tras la importación, lo compara con el rango de observación actual de Vicon y aplica un desfase fiable** (**Automatic alignment**). Las imágenes necesitan antes FPS o PTS. El progreso aparece en **Determine lag from one trial** para los videos y en **Automatic motion alignment** para las imágenes. Las coincidencias débiles o ambiguas no se aplican; la app no da por alineado un desfase cero por defecto. Ajusta el rango de observación o la posición del sujeto y vuelve a intentarlo, o cambia a **Manual alignment**: busca el fotograma C3D en la línea de tiempo, localiza el mismo instante en el video o las imágenes y haz clic en **Apply manual alignment**. Usa **Adjust alignment** para modificarla más adelante. Reproduce, ralentiza, repite en bucle y avanza fotograma a fotograma por el tramo común con la línea de tiempo existente.
4. Despliega **More alignment options** y haz clic en **Import result / time offset** para abrir **Time alignment**, que admite desfases manuales, marcas de tiempo de grabación con zona horaria, resultados de alineación COM y estimación del retardo a partir de CSV de señales de video calculadas. COM usa `overall_lag_s` más el `timestamp_only_start_s` del ensayo seleccionado; si falta el retardo compartido, solo los ensayos `accepted` aportan su corrección mediana.
5. **Save current alignment** descarga un JSON con información de la adquisición y de los medios, la temporización y la evidencia de la búsqueda de señales. Desde 0.4.5, cada importación de video en macOS determina el retardo solo a partir del ensayo de referencia seleccionado y de su intervalo de observación. Los demás ensayos comparten ese retardo directamente, sin reconocimiento ni emparejamiento individual. Al cambiar de ensayo se conservan la grabación y el retardo. Selecciona otro ensayo y usa **Recalculate lag using this trial** para sustituir el retardo compartido; una referencia poco fiable deja todos los ensayos sin alinear. Los ensayos capturados por separado reinician cada uno su numeración de fotogramas, por lo que se lee el inicio de captura del `.xcp` que acompaña a cada C3D y el desfase de cada ensayo se corrige según la diferencia. Cuando un video contiene varios movimientos similares y la coincidencia de referencia no es única, se emparejan hasta otros dos ensayos en la posición que predice cada candidato, y un candidato solo se acepta cuando todos coinciden claramente. Los ensayos sin `.xcp` se tratan como recortes de una misma captura continua; cuando solo a algunos les falta, esos no comparten el retardo. Tras reiniciar la app, selecciona el video o las imágenes originales y los ajustes de FPS / PTS de las imágenes antes de importar el JSON guardado.

La convención es `video PTS = timestamp baseline + shared offset + relative C3D time`; los desfases positivos seleccionan fotogramas de video posteriores. El tiempo de presentación del video controla Vicon sin suponer unos FPS fijos. El emparejamiento automático usa observaciones locales de Apple Vision y un ajuste de proyecciones articulares inspirado en COM para la sincronización auxiliar del visor, no para una validación formal de COM/PCT. Necesita canales de hombro/cadera/rodilla/tobillo y un rango de observación de 2–60 segundos. Las oclusiones, los movimientos repetitivos y la presencia de varias personas pueden impedir una coincidencia fiable; la revisión visual sigue siendo necesaria. No hay corrección de la deriva del reloj. El modo navegador mantiene la alineación manual, por JSON de COM y por CSV. Los medios permanecen en local. Consulta los [detalles de sincronización](docs/media-sync.md). 0.4.5 es la primera versión publicada con sincronización de video: los métodos manual, por JSON de COM y por CSV llegaron en 0.4.0, el emparejamiento automático del movimiento en macOS en 0.4.1 y, desde 0.4.5, un ensayo de referencia determina el retardo que comparten los demás. La versión 0.3.4 y anteriores no incluyen sincronización de video.

### Exportar todos los puntos y el COM de un archivo

Haz clic en **Export CSV** en el espacio de trabajo principal. Por defecto se exportan **todos los puntos y la grabación completa**, así que no hace falta exportar los marcadores uno por uno. Cada CSV de puntos tiene una fila por fotograma y columnas X / Y / Z / residual, con las etiquetas, unidades y números de fotograma originales y el tiempo relativo. La búsqueda de canales, los marcadores ocultos y el submuestreo de las gráficas no limitan la exportación.

**Export contents** también ofrece **COM and floor projections only**, **Selected channel** y **All analog channels**. **Export range** se puede cambiar al rango de fotogramas actual.

El COM se lee tal cual de los canales del C3D de origen llamados `CentreOfMass`, `CenterOfMass`, `COM` o sus variantes `Floor` correspondientes, admitiendo prefijos de sujeto, diferencias de mayúsculas y minúsculas, espacios y guiones bajos. El COM 3D y su proyección sobre el suelo se mantienen separados; consulta la [guía de referencia de Vicon Plug-in Gait](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf) para las convenciones de proyección. El lector no recalcula el COM ni lo sustituye por un promedio de marcadores. La ausencia de COM se indica explícitamente. Los canales con nombres personalizados siguen incluidos en **All points** aunque no se reconozcan como COM.

### Estructura del CSV por lotes

La exportación incluye todos los archivos `.c3d` / `.C3D` del directorio actual, independientemente de la búsqueda de archivos, el canal seleccionado o el rango de fotogramas. No recorre las subcarpetas. Cada grabación procesada correctamente tiene su propio directorio numerado dentro del ZIP:

- `points.csv`: X / Y / Z / residual de todos los marcadores y salidas del modelo, con números de fotograma originales y tiempos relativos.
- `analog.csv`: todas las muestras de todos los canales analógicos; se omite en las grabaciones sin canales analógicos.
- `manifest.json` en la raíz: nombres de archivo de origen, rangos de fotogramas, unidades de los canales, frecuencias de muestreo y archivos con errores. Las grabaciones no válidas o ilegibles no detienen el resto de archivos.

Solo se ejecuta un lote a la vez. Los CSV y ZIP temporales se guardan en el directorio temporal local. Los ZIP completados se eliminan tras 30 minutos sin descargarse, al iniciar otro lote o al cerrar la app. El empaquetado requiere espacio libre en el disco temporal. Los nombres de archivo y las etiquetas de canal exportados conservan los datos de origen; la exportación no anonimiza las grabaciones.

## Convenciones de datos y alcance

- **El tiempo es relativo al primer fotograma y empieza en 0 segundos.** Los números de fotograma conservan la numeración de origen. Los eventos se convierten del tiempo de adquisición del C3D a números de fotograma originales. Los límites de los intervalos son inclusivos tanto en la interfaz como en las exportaciones CSV.
- Las coordenadas de los puntos conservan las unidades declaradas en el archivo. Solo el renderizador 3D convierte `mm` / `cm` / `m` a metros de la escena. Las salidas del modelo usan sus respectivos parámetros `ANGLE_UNITS`, `FORCE_UNITS` y relacionados.
- Los valores analógicos usan `(raw − OFFSET) × SCALE × GEN_SCALE`. Esta conversión también se aplica a los archivos en coma flotante.
- Los marcadores ausentes se omiten en la vista 3D e interrumpen las líneas de las gráficas. En el CSV, las coordenadas quedan vacías y el residual es −1.
- Las gráficas usan un submuestreo de visualización que conserva los extremos y la marca de tiempo real de cada muestra mostrada. Las exportaciones CSV conservan todas las muestras. La información al pasar el puntero sobre una gráfica usa la muestra mostrada más cercana e indica por separado el tiempo del cursor y el tiempo real de la muestra de cada curva; las muestras ausentes siguen ausentes.
- Las conexiones entre marcadores son ayudas visuales basadas en etiquetas habituales, no un modelo esquelético ajustado. Por ahora, las plataformas de fuerza muestran su contorno; los canales brutos de fuerza y momento se pueden inspeccionar en las gráficas analógicas. **Los cálculos de COP / GRF no están implementados.**
- Admite almacenamiento en coma flotante y en entero en los formatos Intel / IEEE little endian y MIPS big endian. Los archivos DEC / VAX producen un error explícito de formato no compatible. La validación experimental local cubre archivos Intel en coma flotante; las pruebas de regresión sintéticas cubren archivos en entero. MIPS aún no se ha validado con grabaciones reales.
- No se incluyen la edición o reescritura de C3D, la importación de modelos VSK / VST, la fusión de adquisiciones, el procesamiento general de señales ni la interpretación clínica. El objetivo es una herramienta de lectura e inspección ampliable; todavía no es un sustituto completo de Mokka.

## Privacidad

No hay subida de grabaciones, telemetría ni analítica remota. La versión de navegador guarda su carpeta en `~/.config/c3d-reader/settings.json` y las preferencias de la interfaz en el almacenamiento local del navegador. En la versión de escritorio, la configuración de carpetas, las preferencias de la interfaz (`preferences.json`) y los registros de inicio se guardan en `~/Library/Application Support/c3d-reader/`; macOS gestiona el historial de archivos recientes. Define `C3D_READER_CONFIG_DIR` para cambiar el directorio de configuración. Las grabaciones experimentales no se copian en el repositorio. El `.gitignore` predeterminado excluye grabaciones C3D, archivos de calibración / modelo de Vicon, exportaciones CSV, configuración, artefactos de compilación y resultados de pruebas locales.

Las estadísticas de validación publicadas y el ejemplo integrado usan datos sintéticos generados por `backend/demo.py`. Todas las capturas de pantalla, el GIF y el MP4 actuales del README usan el ejemplo sintético; no se distribuyen las grabaciones, los videos ni los archivos de calibración de origen. Por defecto, el script de grabación de la demostración solo abre el ejemplo sintético integrado. Para mostrar una grabación real hay que indicarla explícitamente; el script la abre entonces a través de una copia renombrada sin el nombre del sujeto y, antes de cada captura, comprueba que la página no muestre ningún nombre de archivo original, nombre de sujeto ni nombre de carpeta de origen. Antes de la firma, las compilaciones de escritorio eliminan los registros de instalación de dependencias y los metadatos de origen local, y después inspeccionan los archivos, el contenido comprimido y los módulos de Python congelados en busca de rutas del código fuente o del directorio personal de quien compila, formatos habituales de credenciales y archivos no distribuibles. Este control no sustituye a una revisión manual de privacidad. Sustituir los archivos actuales no borra los medios ni las estadísticas de validación de commits anteriores de Git.

Usa el servicio local solo en tu propio dispositivo de confianza. No tiene autenticación multiusuario y no está pensado para desplegarse en internet.

## Desarrollo y pruebas

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
pip install -r requirements-dev.txt
npm ci
python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

Para desarrollar, ejecuta el backend y el frontend en terminales separadas:

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

Abre la dirección local que muestra Vite. Vite redirige `/api` al servicio de Python. Las pruebas de navegador usan una configuración aislada y el puerto 8011, sin leer la configuración personal de carpetas.

Estructura del proyecto: `backend/acquisition.py` gestiona los datos C3D y su escalado, mientras que `backend/app.py` expone la API local. `frontend/src/Viewer.tsx` implementa la escena de Three.js, `SignalPlot.tsx` dibuja las señales y `App.tsx` coordina la selección, la reproducción y los intervalos. Consulta [Arquitectura y validación](docs/architecture.md) y [Referencias y atribución](docs/references.md).

### Compilar la app de escritorio

Compila en un Mac con Apple Silicon que tenga instalados Python, Node.js y Xcode Command Line Tools:

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

La app se genera en `release/mac-arm64/C3D Reader.app`. El DMG, el ZIP y las sumas de comprobación SHA-256 también están en `release/`. El frontend obtiene las rutas nativas de los archivos a través del preload aislado de Electron, y PyInstaller empaqueta el motor de Python. El endpoint de apertura de archivos, exclusivo de la versión de escritorio, usa un token privado generado en cada inicio, y el servicio escucha en un puerto de loopback aleatorio. Consulta [Implementación y verificación de escritorio](docs/desktop.md) para conocer los límites de la compilación y los resultados de las pruebas.

Dos pruebas de aceptación de la alineación automática de la suite de escritorio se omiten por defecto porque necesitan grabaciones reales guardadas fuera del repositorio. Para ejecutarlas, define rutas locales: `C3D_SYNC_C3D` (un archivo C3D) más `C3D_SYNC_VIDEO` (un video) o `C3D_SYNC_IMAGES` (una carpeta de imágenes numeradas).

## Licencia

[MIT](LICENSE). Implementación independiente; sin afiliación con los proyectos Mokka ni Biomechanical ToolKit.
