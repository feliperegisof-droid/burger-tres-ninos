"""Diagnóstico + quita fondo blanco del logo."""
import numpy as np
from PIL import Image, ImageDraw

RUTA = r"C:\Users\ASUS\Documents\Default Project\burger-tres-ninos\assets\logo.png"
SENT = (255, 0, 255)

img = Image.open(RUTA).convert("RGB")
print("1) tamaño inicial:", img.size, "color esquina:", img.getpixel((0, 0)))

ancho, alto = img.size
semillas = [(0, 0), (ancho - 1, 0), (0, alto - 1), (ancho - 1, alto - 1),
            (ancho // 2, 0), (ancho // 2, alto - 1), (0, alto // 2), (ancho - 1, alto // 2)]
for xy in semillas:
    ImageDraw.floodfill(img, xy, SENT, thresh=48)

arr = np.array(img)
n_sent = int(np.all(arr == np.array(SENT), axis=-1).sum())
print("2) píxeles de fondo detectados:", n_sent, f"({100*n_sent/(ancho*alto):.1f}%)")

es_fondo = np.all(arr == np.array(SENT), axis=-1)
alfa = np.where(es_fondo, 0, 255).astype(np.uint8)
print("3) alfa==0:", int((alfa == 0).sum()))

rgba = np.dstack([arr, alfa])
print("4) shape rgba:", rgba.shape)
salida = Image.fromarray(rgba, "RGBA")
bbox = salida.getbbox()
print("5) getbbox:", bbox)
if bbox:
    salida = salida.crop(bbox)
salida.save(RUTA)
print("6) guardado:", salida.size)

# Verificación releyendo el archivo
chk = np.array(Image.open(RUTA))
print("7) RELECTURA alpha==0:", int((chk[:, :, 3] == 0).sum()), "/", chk.shape[0] * chk.shape[1])
