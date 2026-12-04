"""Gera src/lib/totem/logo-escpos.ts: a logo do totem em preto e branco para a
impressora térmica (comando ESC/POS GS v 0). Uso: python3 scripts/gerar-logo-escpos.py
Rode de novo se trocar public/totem/logo-injoy.png."""
import base64
from PIL import Image

ORIGEM = "public/totem/logo-injoy.png"
DESTINO = "src/lib/totem/logo-escpos.ts"
LARGURA = 240  # pontos (papel de 80 mm tem 576)

im = Image.open(ORIGEM).convert("RGBA")
alt = round(im.height * LARGURA / im.width)
im = im.resize((LARGURA, alt), Image.LANCZOS)
fundo = Image.new("RGBA", im.size, (255, 255, 255, 255))
cinza = Image.alpha_composite(fundo, im).convert("L")
# Cinza e azul da logo viram preto; o branco fica branco.
pb = cinza.point(lambda v: 0 if v < 215 else 255, "1")

bytes_linha = (LARGURA + 7) // 8
dados = bytearray()
for y in range(alt):
    for bx in range(bytes_linha):
        b = 0
        for bit in range(8):
            x = bx * 8 + bit
            if x < LARGURA and pb.getpixel((x, y)) == 0:
                b |= 0x80 >> bit
        dados.append(b)

cab = bytes([0x1D, 0x76, 0x30, 0, bytes_linha & 0xFF, bytes_linha >> 8, alt & 0xFF, alt >> 8])
b64 = base64.b64encode(cab + dados).decode()
with open(DESTINO, "w") as f:
    f.write("// Gerado por scripts/gerar-logo-escpos.py a partir de public/totem/logo-injoy.png. Não editar à mão.\n")
    f.write(f"// Logo {LARGURA}x{alt} pontos, comando ESC/POS GS v 0 (imagem em preto e branco).\n")
    f.write(f'export const LOGO_ESCPOS_B64 =\n  "{b64}";\n')
pb.save("/tmp/claude-0/logo-previa.png")
print(LARGURA, alt, len(cab + dados), "bytes")
