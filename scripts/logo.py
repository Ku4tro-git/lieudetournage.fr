"""Redessine en vectoriel le logo fourni par JC (repère de carte et diaphragme)."""
import math, pathlib
R, r, n = 11.2, 4.6, 8
lignes = ''
for i in range(n):
    a = 2 * math.pi * i / n
    b = a + 2 * math.pi / n * 1.75
    x1, y1 = 14 + r * math.cos(a), 14 + r * math.sin(a)
    x2, y2 = 14 + R * math.cos(b), 14 + R * math.sin(b)
    lignes += f'M{x1:.2f} {y1:.2f}L{x2:.2f} {y2:.2f}'
hexa = 'M' + 'L'.join(f'{14 + r * math.cos(2 * math.pi * i / n):.2f} {14 + r * math.sin(2 * math.pi * i / n):.2f}' for i in range(n)) + 'z'
def svg(encre, fond, taille='width="28" height="36"'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" {taille} viewBox="0 0 28 36"><path d="M14 0a14 14 0 0 1 14 14c0 9-9 15-14 22C9 29 0 23 0 14A14 14 0 0 1 14 0z" fill="{encre}"/>'
            f'<path d="{hexa}" fill="{fond}"/><path d="{lignes}" stroke="{fond}" stroke-width="1.3" stroke-linecap="round"/></svg>')
racine = pathlib.Path(__file__).resolve().parents[1]
(racine / 'src/components/Logo.astro').write_text('<!-- Produit par scripts/logo.py -->\n' + svg('currentColor', 'var(--fond)').replace('<svg ', '<svg aria-hidden="true" ') + '\n')
(racine / 'public/icone.svg').write_text(svg('#1c2521', '#f2cb45', ''))
