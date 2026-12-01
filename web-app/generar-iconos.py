# =============================================================================
# GENERADOR DE ICONOS DE LA WEB APP
# -----------------------------------------------------------------------------
# Crea los iconos que usa el iPhone (y Android) cuando añades la app a la
# pantalla de inicio: un cuadrado verde con una cartera blanca en el centro.
# La cartera se dibuja con la misma colección de iconos que usa la app
# (Ionicons), así el icono encaja con el resto del diseño.
#
# Solo hace falta ejecutarlo si quieres cambiar el diseño del icono:
#     pip install pillow
#     python3 web-app/generar-iconos.py
# Los iconos resultantes se guardan en web-app/iconos/ y en assets/favicon.png.
# =============================================================================

# json lee el archivo que relaciona cada nombre de icono con su carácter.
import json
# Path facilita trabajar con rutas de archivos.
from pathlib import Path

# Image crea imágenes, ImageDraw dibuja en ellas e ImageFont carga tipos de letra.
from PIL import Image, ImageDraw, ImageFont

# Carpeta raíz del proyecto (la carpeta que contiene a web-app/).
RAIZ = Path(__file__).resolve().parent.parent
# Carpeta donde están las fuentes de iconos de Expo.
VENDOR = RAIZ / "node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons"
# Archivo de la fuente Ionicons (cada icono es una "letra" de esta fuente).
FUENTE = VENDOR / "Fonts/Ionicons.ttf"
# Mapa "nombre del icono → número de carácter".
MAPA = json.loads((VENDOR / "glyphmaps/Ionicons.json").read_text())
# Carácter del icono "wallet" (cartera).
CARTERA = chr(MAPA["wallet"])
# Carpeta de salida de los iconos.
SALIDA = RAIZ / "web-app/iconos"

# Colores del degradado de fondo (de arriba a abajo), en tonos del verde de la app.
VERDE_ARRIBA = (19, 152, 126)  # Verde algo más claro.
VERDE_ABAJO = (11, 99, 82)  # Verde algo más oscuro.
# Tamaño grande en el que se dibuja el icono antes de reducirlo (más calidad).
GRANDE = 1024


def fondo_degradado(tamano):
    """Crea un cuadrado con un degradado vertical de verde claro a verde oscuro."""
    # Imagen nueva en color (RGB) del tamaño indicado.
    imagen = Image.new("RGB", (tamano, tamano))
    # Herramienta para dibujar sobre la imagen.
    dibujo = ImageDraw.Draw(imagen)
    # Recorremos cada fila de píxeles de arriba a abajo.
    for y in range(tamano):
        # Proporción recorrida (0 arriba, 1 abajo).
        t = y / (tamano - 1)
        # Mezclamos los dos colores según la proporción.
        color = tuple(round(a + (b - a) * t) for a, b in zip(VERDE_ARRIBA, VERDE_ABAJO))
        # Pintamos la fila completa con ese color.
        dibujo.line([(0, y), (tamano, y)], fill=color)
    # Devolvemos el fondo.
    return imagen


def icono(escala_cartera):
    """Dibuja el icono grande. escala_cartera es el tamaño de la cartera respecto al icono (0 a 1)."""
    # Empezamos por el fondo verde.
    imagen = fondo_degradado(GRANDE)
    # Herramienta para dibujar.
    dibujo = ImageDraw.Draw(imagen)
    # Cargamos la fuente de iconos con el tamaño deseado.
    fuente = ImageFont.truetype(str(FUENTE), round(GRANDE * escala_cartera))
    # Dibujamos la cartera en blanco, centrada ("mm" = centro horizontal y vertical).
    dibujo.text((GRANDE / 2, GRANDE / 2), CARTERA, font=fuente, fill="white", anchor="mm")
    # Devolvemos el icono.
    return imagen


def guardar(imagen, tamano, nombre):
    """Reduce la imagen al tamaño indicado (con buena calidad) y la guarda."""
    # LANCZOS es un método de reducción que mantiene los bordes nítidos.
    imagen.resize((tamano, tamano), Image.LANCZOS).save(SALIDA / nombre, optimize=True)


# Creamos la carpeta de salida si no existe.
SALIDA.mkdir(parents=True, exist_ok=True)
# Icono normal: cartera al 56 % del tamaño.
normal = icono(0.56)
# Icono "maskable" (Android lo recorta en círculo): cartera más pequeña para que no se corte.
recortable = icono(0.46)
# Icono para la pantalla de inicio del iPhone (180 × 180 píxeles, sin transparencias).
guardar(normal, 180, "apple-touch-icon.png")
# Iconos estándar de la web app.
guardar(normal, 192, "icono-192.png")
guardar(normal, 512, "icono-512.png")
# Icono recortable para Android.
guardar(recortable, 512, "icono-maskable-512.png")

# Favicon (icono de la pestaña del navegador): versión pequeña con esquinas redondeadas.
favicon = normal.resize((48, 48), Image.LANCZOS).convert("RGBA")
# Máscara del mismo tamaño: blanco donde se ve, negro donde es transparente.
mascara = Image.new("L", (48, 48), 0)
# Dibujamos en la máscara un cuadrado de esquinas redondeadas.
ImageDraw.Draw(mascara).rounded_rectangle([(0, 0), (47, 47)], radius=11, fill=255)
# Aplicamos la máscara como transparencia.
favicon.putalpha(mascara)
# Guardamos el favicon en la carpeta de recursos de la app.
favicon.save(RAIZ / "assets/favicon.png", optimize=True)

# Avisamos de que todo ha ido bien.
print("Iconos generados en", SALIDA)
