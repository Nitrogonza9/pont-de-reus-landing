# Pont de Reus — Landing Page · Design Doc

**Fecha:** 2026-06-09
**Producto:** Pont de Reus — Malbec Espumante Dulce Natural (rosado dulce)
**Objetivo:** Branding premium + venta directa ("enamora y vende")
**Público:** Elegante / alta gama (festejo, regalo)
**Stack:** HTML + CSS + JavaScript vanilla (sin frameworks ni build)

---

## Dirección estética

- **Clima:** oscuro dramático premium. Fondo borgoña profundo casi negro que hace
  resaltar el rosado del vino y el dorado.
- **Paleta:**
  - Fondo profundo: `#160A11` / `#220E18`
  - Borgoña medio: `#3A1623` / `#4A1C2E`
  - Dorado champagne: `#D7B26B` (highlight `#E6C988`)
  - Rosado vino / glow: `#E06B83`, `#EA8298`, `#F4B7BE`
  - Crema texto: `#F6ECDC` / `#F3E2C9`
  - Rosa apagado texto secundario: `#C2A9A0` / `#C99FA6`
- **Tipografías (Google Fonts):**
  - `Playfair Display` — titulares serif de lujo
  - `Cormorant Garamond` — textos largos elegantes, acentos en cursiva
  - `Jost` — labels, botones, menú (sans moderno, uppercase + letter-spacing)
- **Botones:** píldora redondeada (`border-radius` alto). Primario dorado lleno
  con texto oscuro; secundario con borde dorado.
- **Sello visual:** "glow" rosado radial detrás de la botella + burbujas flotantes
  sutiles animadas (espumante).

## Estructura (7 secciones, top → bottom)

1. **Hero** — nav fija con logo + menú; titular serif grande con palabra en cursiva
   rosada; lede; CTA primario "Comprar ahora" + secundario "Conocer el vino";
   botella con glow + burbujas.
2. **Franja de valores** — tira con 3-4 ítems: 100% Natural · Dulce suave ·
   Artesanal · Ideal para regalar (íconos minimal).
3. **El Vino / Producto** — botella grande + descripción + notas de cata
   (dulzor, aroma frutal, temperatura de servicio) con barras/medidores elegantes.
4. **Maridaje** — cards con imágenes (postres, frutas, quesos, brunch). Stock
   Unsplash como placeholder.
5. **Momentos / Galería** — grilla de imágenes de ambiente/celebración (stock).
6. **Comprar** — card de producto: precio (placeholder editable), selector de
   cantidad, botón "Comprar por WhatsApp" (link `wa.me` con mensaje pre-armado,
   número placeholder).
7. **Footer** — logo, contacto, redes, campo de newsletter (no funcional, captura
   visual), créditos.

## Interactividad (JS vanilla)

- Nav que cambia (fondo/sombra) al hacer scroll.
- Menú hamburguesa en mobile.
- Reveal on scroll (IntersectionObserver) para fade-in suave de secciones.
- Selector de cantidad (+/−) que actualiza el total y el link de WhatsApp.
- Smooth scroll a anclas del menú.
- Burbujas animadas en el hero (CSS keyframes).

## Assets

- `assets/botella.png` — foto del usuario con **fondo recortado** (transparente)
  para flotar sobre fondo oscuro.
- `assets/logo.png` — logo Pont de Reus.
- Imágenes de maridaje/galería: Unsplash (URLs remotas) como placeholder premium.

## Responsive

- Desktop-first con breakpoints en ~900px y ~600px.
- Grid → columna única en mobile; menú colapsa a hamburguesa.

## Cosas a personalizar luego (marcadas en código)

- Precio real (una sola variable / un solo lugar).
- Número de WhatsApp.
- Textos de cata / descripción reales.
- Reemplazar imágenes de stock por fotos propias.

## Fuera de alcance (YAGNI)

- Carrito real / pasarela de pago (se delega a WhatsApp por ahora).
- Backend / newsletter funcional.
- Multi-idioma.
- CMS.
