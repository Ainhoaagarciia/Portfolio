// --- Animaciones al hacer scroll ---
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.animate-on-scroll').forEach(el => {
    observer.observe(el);
});

// --- Desplegables fluidos (Accordeons) ---
document.querySelectorAll('details.animated-details').forEach((details) => {
    const summary = details.querySelector('summary');
    const content = details.querySelector('.accordion-content-inner');

    summary.addEventListener('click', (e) => {
        e.preventDefault();
        if (details.open) {
            content.style.maxHeight = content.scrollHeight + 'px';
            requestAnimationFrame(() => {
                content.style.maxHeight = '0px';
                content.style.opacity = '0';
            });
            setTimeout(() => {
                details.open = false;
            }, 300);
        } else {
            details.open = true;
            content.style.maxHeight = '0px';
            content.style.opacity = '0';
            requestAnimationFrame(() => {
                content.style.maxHeight = content.scrollHeight + 'px';
                content.style.opacity = '1';
            });
            setTimeout(() => {
                content.style.maxHeight = 'none';
            }, 300);
        }
    });
});

// --- Carrusel Suave con Indicadores (Dots) ---
function moveCarousel(carouselId, direction) {
    const carousel = document.getElementById(carouselId);
    const slides = carousel.querySelectorAll('.carousel-slide');
    let activeIndex = Array.from(slides).findIndex(slide => slide.classList.contains('active'));

    let newIndex = (activeIndex + direction + slides.length) % slides.length;
    updateCarousel(carouselId, newIndex);
}

function currentSlide(carouselId, index) {
    updateCarousel(carouselId, index);
}

function updateCarousel(carouselId, index) {
    const carousel = document.getElementById(carouselId);
    const track = carousel.querySelector('.carousel-track');
    const slides = carousel.querySelectorAll('.carousel-slide');
    const dots = carousel.querySelectorAll('.dot');

    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    slides[index].classList.add('active');
    dots[index].classList.add('active');

    track.style.transform = `translateX(-${index * 100}%)`;
}

// --- Menú Hamburguesa ---
(function () {
    function initMenu() {
        const menuToggle = document.getElementById('menuToggle');
        const navLinks = document.getElementById('navLinks');

        if (!menuToggle || !navLinks) return;

        // Abrir / Cerrar al hacer clic en el botón de la hamburguesa
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            menuToggle.classList.toggle('active');
            navLinks.classList.toggle('open');
        });

        // Cerrar al hacer clic en cualquier enlace del menú
        const links = navLinks.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });

        // Cerrar si se hace clic fuera del menú lateral
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('open') &&
                !navLinks.contains(e.target) &&
                !menuToggle.contains(e.target)) {
                menuToggle.classList.remove('active');
                navLinks.classList.remove('open');
            }
        });
    }

    // Ejecutar cuando el DOM esté listo o de forma inmediata si ya cargó
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initMenu);
    } else {
        initMenu();
    }
})();


// --- Cards de logros: fotos alineadas por fila, sin huecos de más ---
// En pantallas con dos columnas, los textos de las cards de una misma fila
// (y solo las abiertas) toman la altura del más largo. Así las fotos quedan
// alineadas y el hueco entre texto y foto es el mínimo necesario.
(function () {
    function alignAchievementCards() {
        document.querySelectorAll('.lqmm-accordion-stack').forEach((stack) => {
            const items = Array.from(stack.querySelectorAll('details.lqmm-pill-details'))
                .map((d) => ({
                    d,
                    s: d.querySelector('.lqmm-sum-left'),   // etiqueta + título
                    p: d.querySelector('.achievement-row p')
                }))
                .filter((it) => it.p);

            // 1) Quitar ajustes anteriores (idioma distinto, otro ancho, etc.)
            items.forEach((it) => {
                it.p.style.minHeight = '';
                if (it.s) it.s.style.minHeight = '';
            });

            // 2) Agrupar por fila las cards abiertas
            const rows = new Map();
            items.forEach((it) => {
                if (!it.d.open) return;
                const top = Math.round(it.d.offsetTop);
                if (!rows.has(top)) rows.set(top, []);
                rows.get(top).push(it);
            });

            // 3) En cada fila, títulos y textos miden como el más alto
            //    (así las fotos quedan a la misma altura aunque una etiqueta o un título ocupe más líneas)
            rows.forEach((row) => {
                if (row.length < 2) return;
                const tallestTitle = Math.max(...row.map((it) => it.s ? it.s.getBoundingClientRect().height : 0));
                const tallestText = Math.max(...row.map((it) => it.p.getBoundingClientRect().height));
                row.forEach((it) => {
                    if (it.s) it.s.style.minHeight = Math.ceil(tallestTitle) + 'px';
                    it.p.style.minHeight = Math.ceil(tallestText) + 'px';
                });
            });
        });

        // Si alguna card se está abriendo, ajustar la altura final de su animación
        document.querySelectorAll('.lqmm-pill-details[open] .accordion-content-inner').forEach((c) => {
            const mh = c.style.maxHeight;
            if (mh && mh !== 'none' && mh !== '0px') c.style.maxHeight = c.scrollHeight + 'px';
        });
    }

    let queued = false;
    function scheduleAlign() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
            queued = false;
            alignAchievementCards();
        });
    }

    window.addEventListener('resize', scheduleAlign);
    window.addEventListener('load', scheduleAlign);
    document.addEventListener('toggle', scheduleAlign, true);        // abrir / cerrar una card
    document.addEventListener('portfolio:language', scheduleAlign);  // cambio de idioma (i18n.js)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleAlign);
    scheduleAlign();
})();


// --- Banda de especialidades: se clona el grupo para que el bucle sea continuo ---
// (edita solo el primer grupo en el HTML; las copias se generan aquí)
(function () {
    const track = document.querySelector('.ticker-track');
    const group = track && track.querySelector('.ticker-group');
    if (!group) return;

    for (let i = 0; i < 3; i++) {
        const copy = group.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');   // los lectores de pantalla leen una sola vez
        track.appendChild(copy);
    }
})();


// --- Aparición de títulos y de grupos (píldoras, cards, stack) ---
// Marca los elementos y les añade la clase "rv-in" cuando entran en pantalla;
// las animaciones están al final de style.css.
(function () {
    if (!('IntersectionObserver' in window)) return;

    const titles = document.querySelectorAll('section h2, .tools-title-burgundy');
    const groups = document.querySelectorAll([
        '.about-tags-row-centered',   // píldoras de Sobre mí
        '.about-tags-row',            // tecnologías de la experiencia
        '.education-list',            // estudios
        '.certs-cards-grid',          // certificaciones
        '.lqmm-accordion-stack',      // cards de logros
        '.tools-creative-grid'        // stack
    ].join(','));

    const reveal = (threshold) => new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('rv-in');
            obs.unobserve(entry.target);
        });
    }, { threshold, rootMargin: '0px 0px -8% 0px' });

    const titleObserver = reveal(0.4);
    titles.forEach((el) => {
        el.classList.add('rv-title');
        titleObserver.observe(el);
    });

    const groupObserver = reveal(0.12);
    groups.forEach((group) => {
        Array.from(group.children).forEach((child, i) => {
            child.classList.add('rv-item');
            child.style.setProperty('--i', i);   // orden dentro del grupo → retardo
        });
        group.classList.add('rv-group');
        groupObserver.observe(group);
    });
})();


// --- Cabecera: barra de progreso de lectura y enlace de la sección activa ---
(function () {
    const bar = document.querySelector('.scroll-progress');

    // cada enlace del menú con su sección (el orden del menú es el de la página)
    const targets = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'))
        .map((a) => ({ a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
        .filter((t) => t.el);

    let activeLink = null;
    let ticking = false;

    function update() {
        ticking = false;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const y = window.scrollY;

        // progreso de lectura (0 → 1)
        if (bar) bar.style.setProperty('--scroll', max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : 0);

        // sección activa: la última cuyo inicio ya ha pasado el 35 % de la pantalla
        let current = null;
        const probe = window.innerHeight * 0.35;
        targets.forEach((t) => { if (t.el.getBoundingClientRect().top <= probe) current = t; });
        if (max > 0 && y >= max - 4 && targets.length) current = targets[targets.length - 1];   // final de página

        const next = current ? current.a : null;
        if (next === activeLink) return;
        if (activeLink) { activeLink.classList.remove('is-active'); activeLink.removeAttribute('aria-current'); }
        activeLink = next;
        if (activeLink) { activeLink.classList.add('is-active'); activeLink.setAttribute('aria-current', 'true'); }
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    document.addEventListener('toggle', onScroll, true);          // al abrir/cerrar cards cambia la altura
    document.addEventListener('portfolio:language', onScroll);    // al cambiar de idioma también
    update();
})();


// --- Líneas de tiempo: se dibujan según se baja y encienden sus nodos ---
(function () {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lines = Array.from(document.querySelectorAll('.trajectory-line-col, .education-line-col')).map((col) => ({
        col,
        dots: Array.from(col.querySelectorAll('.editorial-node-dot, .editorial-node-dot-light'))
    }));
    if (!lines.length) return;

    let ticking = false;

    function update() {
        ticking = false;
        lines.forEach((l) => {
            const r = l.col.getBoundingClientRect();
            // la línea llega al final cuando su extremo inferior alcanza el 70 % de la pantalla
            const p = reduce || r.height === 0
                ? 1
                : Math.min(1, Math.max(0, (window.innerHeight * 0.7 - r.top) / r.height));
            l.col.style.setProperty('--p', p.toFixed(4));
            l.dots.forEach((d) => d.classList.toggle('is-lit', p * r.height >= d.offsetTop + d.offsetHeight / 2));
        });
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    document.addEventListener('portfolio:language', onScroll);   // al cambiar de idioma cambia la altura
    update();
})();

// --- "Explora el recorrido": abre (o cierra) las cards de logros una a una ---
(function () {
    const btn = document.getElementById('journeyToggle');
    const stack = document.querySelector('.lqmm-accordion-stack');
    if (!btn || !stack) return;

    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const feature = btn.closest('.lqmm-journey-feature');
    const cards = () => Array.from(stack.querySelectorAll('details.lqmm-pill-details'));
    let timers = [];

    function setExploring(on) {
        btn.setAttribute('aria-expanded', String(on));
        if (feature) feature.classList.toggle('is-exploring', on);
    }

    btn.addEventListener('click', () => {
        timers.forEach(clearTimeout);
        timers = [];

        const opening = btn.getAttribute('aria-expanded') !== 'true';
        setExploring(opening);

        // en pantallas de una columna las cards quedan debajo: acercarlas
        const top = stack.getBoundingClientRect().top;
        if (opening && top > window.innerHeight * 0.6) {
            window.scrollBy({ top: top - window.innerHeight * 0.3, behavior: reduce ? 'auto' : 'smooth' });
        }

        // se reutiliza el clic de cada card, así conservan su animación y la alineación de fotos
        const list = opening ? cards().filter((d) => !d.open) : cards().filter((d) => d.open).reverse();
        const step = reduce ? 0 : (opening ? 260 : 110);
        list.forEach((d, i) => {
            timers.push(setTimeout(() => d.querySelector('summary').click(), i * step));
        });
    });

    // si la persona abre o cierra todas a mano, el botón lo refleja
    document.addEventListener('toggle', () => {
        const all = cards();
        if (all.every((d) => d.open)) setExploring(true);
        else if (all.every((d) => !d.open)) setExploring(false);
    }, true);
})();


// --- Proyectos: inclinación suave y foco de luz que siguen al ratón (solo con ratón) ---
(function () {
    const fineMouse = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fineMouse || reduce) return;

    document.querySelectorAll('.proj-card-seamless .proj-media-box').forEach((box) => {
        let frame = null;

        box.addEventListener('pointermove', (e) => {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            const r = box.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;      // 0 → 1 de izquierda a derecha
            const y = (e.clientY - r.top) / r.height;      // 0 → 1 de arriba a abajo

            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                box.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
                box.style.setProperty('--my', (y * 100).toFixed(1) + '%');
                box.style.setProperty('--ry', ((x - 0.5) * 6).toFixed(2) + 'deg');   // máx. ±3°
                box.style.setProperty('--rx', ((0.5 - y) * 5).toFixed(2) + 'deg');   // máx. ±2,5°
            });
        });

        box.addEventListener('pointerleave', () => {
            cancelAnimationFrame(frame);
            box.style.setProperty('--rx', '0deg');
            box.style.setProperty('--ry', '0deg');
        });
    });
})();


// --- Proyectos: entrada de cada bloque (imagen desde la izquierda, texto desde la derecha) ---
(function () {
    if (!('IntersectionObserver' in window)) return;

    const cards = document.querySelectorAll('.proj-card-seamless');
    if (!cards.length) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('pj-in');
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });

    cards.forEach((card) => {
        const media = card.querySelector('.proj-media-box');
        const info = card.querySelector('.proj-info-box > div') || card.querySelector('.proj-info-box');
        const footer = card.querySelector('.proj-footer-row');
        let k = 0;                                   // orden de entrada del texto

        if (media) media.classList.add('pj-media');

        if (info) {
            Array.from(info.children).forEach((el) => {
                if (el.matches('.proj-accordion')) {            // cada acordeón entra por separado
                    Array.from(el.children).forEach((d) => { d.classList.add('pj-item'); d.style.setProperty('--k', k++); });
                } else {
                    el.classList.add(el.matches('h3') ? 'pj-title' : 'pj-item');
                    el.style.setProperty('--k', k++);
                }
            });
        }

        if (footer) { footer.classList.add('pj-item'); footer.style.setProperty('--k', k++); }

        card.classList.add('pj-group');
        observer.observe(card);
    });
})();


// --- Imágenes: se cargan "perezosamente", pero antes de llegar a los carruseles y a las cards ---
// Así no hay parpadeos al deslizar un carrusel ni al abrir una card de logros.
(function () {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
            obs.unobserve(entry.target);
        });
    }, { rootMargin: '900px 0px' });

    document.querySelectorAll('.proj-carousel, .lqmm-accordion-stack').forEach((el) => observer.observe(el));
})();


// --- Teclado en los carruseles: flechas ← → en la galería y Enter / espacio en los puntos ---
(function () {
    document.querySelectorAll('.proj-carousel').forEach((box) => {
        box.addEventListener('keydown', (e) => {
            if (e.target !== box) return;                 // solo con el foco en la propia galería
            if (e.key === 'ArrowLeft')  { e.preventDefault(); moveCarousel(box.id, -1); }
            if (e.key === 'ArrowRight') { e.preventDefault(); moveCarousel(box.id, 1); }
        });
    });

    document.querySelectorAll('.carousel-dots .dot[role="button"]').forEach((dot) => {
        dot.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dot.click(); }
        });
    });
})();