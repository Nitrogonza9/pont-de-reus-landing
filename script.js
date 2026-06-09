/* ============================================================
   PONT DE REUS · Landing — interactividad
   ============================================================ */

/* ⬇⬇⬇  EDITÁ ESTAS 3 LÍNEAS  ⬇⬇⬇ ───────────────────────────
   PRECIO    : precio por botella (solo el número, sin puntos)
   WHATSAPP  : tu número con código de país, sin + ni espacios
               (Argentina: 549 + característica sin 0 + número sin 15)
   PRODUCTO  : el nombre que aparece en el mensaje de WhatsApp
*/
const PRECIO   = 12900;
const WHATSAPP = '5490000000000';          // ← poné tu número real acá
const PRODUCTO = 'Pont de Reus · Malbec Espumante Dulce Natural';
/* ⬆⬆⬆ ───────────────────────────────────────────────────── */

const fmt = (n) => '$' + n.toLocaleString('es-AR');

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- año en el footer ---------- */
  const y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- nav: estado "scrolled" ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- menú mobile ---------- */
  const burger = document.getElementById('navBurger');
  const links = document.getElementById('navLinks');
  const toggleMenu = (open) => {
    burger.classList.toggle('open', open);
    links.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => toggleMenu(!links.classList.contains('open')));
  links.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => toggleMenu(false))
  );

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- barras de cata (se llenan al verse) ---------- */
  const cata = document.querySelector('.cata');
  if (cata) {
    const cataIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); cataIO.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    cataIO.observe(cata);
  }

  /* ---------- burbujas del hero ---------- */
  const bubbles = document.getElementById('bubbles');
  if (bubbles) {
    const N = 14;
    for (let i = 0; i < N; i++) {
      const b = document.createElement('span');
      b.className = 'bubble';
      const size = 4 + Math.random() * 12;
      b.style.width = b.style.height = size + 'px';
      b.style.left = (15 + Math.random() * 70) + '%';
      b.style.animationDuration = (5 + Math.random() * 6) + 's';
      b.style.animationDelay = (Math.random() * 6) + 's';
      bubbles.appendChild(b);
    }
  }

  /* ---------- precio + cantidad + WhatsApp ---------- */
  const priceNum = document.getElementById('priceNum');
  const qtyVal   = document.getElementById('qtyVal');
  const totalTxt = document.getElementById('totalTxt');
  const buyBtn   = document.getElementById('buyBtn');
  const waFooter = document.getElementById('waFooter');
  let qty = 1;

  if (priceNum) priceNum.textContent = PRECIO.toLocaleString('es-AR');

  const buildWaLink = (n) => {
    const total = PRECIO * n;
    const msg =
      `¡Hola! Quiero comprar ${n} botella${n > 1 ? 's' : ''} de ${PRODUCTO}.\n` +
      `Total: ${fmt(total)}. ¿Cómo coordinamos pago y envío?`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  };

  const render = () => {
    if (qtyVal)   qtyVal.textContent = String(qty);
    if (totalTxt) totalTxt.textContent = fmt(PRECIO * qty);
    if (buyBtn)   buyBtn.href = buildWaLink(qty);
  };

  document.getElementById('qtyMinus')?.addEventListener('click', () => { qty = Math.max(1, qty - 1); render(); });
  document.getElementById('qtyPlus') ?.addEventListener('click', () => { qty = Math.min(99, qty + 1); render(); });
  render();

  if (waFooter) waFooter.href = buildWaLink(1);

  /* ---------- newsletter (demo, sin backend) ---------- */
  const form = document.getElementById('newsForm');
  const msg  = document.getElementById('newsMsg');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    form.reset();
    if (msg) msg.hidden = false;
  });
});
