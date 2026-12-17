/* ==========================================================================
   i18n.js — Selector de idioma ES / EN

   Cómo funciona:
   · El HTML se queda escrito en español (idioma de origen).
   · Este script recorre los textos de la página y, si el idioma activo es otro,
     sustituye cada texto por su traducción del diccionario de abajo.
     La clave del diccionario es el texto EXACTO en español (da igual cómo
     esté partido en líneas o con qué sangría, los espacios se normalizan).
   · También traduce los atributos alt / title / aria-label / placeholder
     y el <title> de la pestaña.
   · Un enlace con ?lang=en (o ?lang=es) abre la web directamente en ese idioma.
   · El idioma elegido se guarda en localStorage. La primera vez se usa el
     idioma del navegador (español si empieza por "es", inglés en otro caso).

   Si cambias un texto en el HTML, actualiza su clave aquí. Para ver qué textos
   no tienen traducción, abre la web con  ?i18n-debug  al final de la URL
   y mira la consola (también aparecerán nombres propios y tecnologías
   que son iguales en los dos idiomas: es normal).
   ========================================================================== */

(function () {
    'use strict';

    const SOURCE_LANG = 'es';          // idioma en el que está escrito el HTML
    const STORAGE_KEY = 'portfolio-lang';

    const translations = {
        en: {
        "Ainhoa García Sanz | Mi Portfolio": "Ainhoa García Sanz | My Portfolio",
        "Abrir menú": "Open menu",
        "Sobre mí": "About me",
        "Experiencia": "Experience",
        "Formación": "Education",
        "Certificaciones": "Certifications",
        "Proyectos": "Projects",
        "Logros": "Achievements",
        "Contacto": "Contact",
        "— MI PORTFOLIO": "— MY PORTFOLIO",
        "Desarrolladora": "Full-Stack",
        "Full-Stack.": "Developer.",
        "¡Hola! Soy Ainhoa, desarrolladora Full-Stack. Diseño, programo y doy forma a proyectos digitales cuidando cada detalle con orden y constancia en el día a día.": "Hi! I'm Ainhoa, a Full-Stack developer. I design, code and shape digital projects, caring for every detail with order and consistency in my day-to-day work.",
        "¡Siempre con ganas de aprender y afrontar nuevos retos!": "Always eager to learn and take on new challenges!",
        "Enfocada en seguir creciendo profesionalmente!": "Focused on continuing to grow professionally!",
        "Ver mi LinkedIn": "View my LinkedIn",
        "Escríbeme": "Get in touch",
        "01 — SOBRE MÍ": "01 — ABOUT ME",
        "Técnica de base,": "Technical at the core,",
        "precisa en el detalle.": "precise in the details.",
        "Desarrollo de soluciones donde técnica y estética conviven.": "Building solutions where technique and aesthetics coexist.",
        "Con una sólida base en tecnologías Frontend/Backend, SAP ABAP y Cloud (AWS), y experiencia en entornos Salesforce.": "With a solid foundation in Frontend/Backend technologies, SAP ABAP and Cloud (AWS), plus experience in Salesforce environments.",
        "Disfruto del trabajo en equipo en el día a día, cuidando cada fase del desarrollo y aportando soluciones de valor centradas en generar un impacto real en cada proyecto.": "I enjoy working as part of a team day to day, caring for every phase of development and delivering valuable solutions focused on making a real impact in every project.",
        "Trabajo en Equipo": "Teamwork",
        "Organización": "Organization",
        "Atención al Detalle": "Attention to Detail",
        "Gestión del Tiempo": "Time Management",
        "Proactividad": "Proactivity",
        "02 — EXPERIENCIA": "02 — EXPERIENCE",
        "Marzo 2026 — Junio 2026": "March 2026 — June 2026",
        "Zaragoza, España": "Zaragoza, Spain",
        "Un proyecto internacional en un entorno regulatorio.": "An international project in a regulatory environment.",
        "Participación en proyecto internacional para The Gambling Regulatory Authority of Ireland (GRAI) y Health Service Executive (HSE), vinculado al sector del juego en Irlanda.": "Participation in an international project for The Gambling Regulatory Authority of Ireland (GRAI) and the Health Service Executive (HSE), linked to the gambling sector in Ireland.",
        "Modelado de datos, automatización con Flows, backend con Apex, triggers y test classes, consultas SOQL y SOSL, y gestión de datos. Desarrollo frontend con Lightning Web Components (LWC) e integración de servicios externos mediante APIs.": "Data modeling, automation with Flows, backend with Apex, triggers and test classes, SOQL and SOSL queries, and data management. Frontend development with Lightning Web Components (LWC) and integration of external services through APIs.",
        "Soluciones con DataRaptors, Integration Procedures, OmniScripts y FlexCards para transformar datos, orquestar procesos y construir interfaces dinámicas orientadas a negocio.": "Solutions with DataRaptors, Integration Procedures, OmniScripts and FlexCards to transform data, orchestrate processes and build dynamic, business-oriented interfaces.",
        "Tecnologías": "Technologies",
        "03 — FORMACIÓN": "03 — EDUCATION",
        "Siempre aprendiendo, siempre creciendo": "Always learning, always growing",
        "Mi camino": "My tech",
        "tecnológico.": "journey.",
        "Una formación orientada a la práctica, la resolución de problemas y el aprendizaje continuo en entornos de desarrollo.": "Training focused on practice, problem solving and continuous learning in development environments.",
        "Grado Superior en DAM": "Higher Vocational Degree in DAM",
        "Desarrollo de Aplicaciones Multiplataforma con formación en arquitectura Full-Stack, lógica de programación, despliegue y diseño de software.": "Cross-Platform Application Development, with training in Full-Stack architecture, programming logic, deployment and software design.",
        "Bachillerato Científico-Tecnológico": "Science & Technology Baccalaureate",
        "Base formativa orientada al pensamiento analítico, con especial foco en Matemáticas Académicas, Física e Informática.": "A foundation geared towards analytical thinking, with a special focus on Academic Mathematics, Physics and Computer Science.",
        "04 — CERTIFICACIONES": "04 — CERTIFICATIONS",
        "Formación certificada": "Certified training",
        "Evolución continua": "Continuous evolution,",
        "respaldo oficial.": "official backing.",
        "Idiomas, cloud, Salesforce y SAP: acreditaciones que respaldan mis conocimientos y amplían mi visión técnica en diferentes entornos.": "Languages, cloud, Salesforce and SAP: credentials that back up my knowledge and broaden my technical perspective across different environments.",
        "SAP Conceptos e Iniciación": "SAP Concepts and Introduction",
        "Servicios en la Nube (Cloud y AWS)": "Cloud Services (Cloud and AWS)",
        "05 — PROYECTOS": "05 — PROJECTS",
        "Ideas, concepto y desarrollo": "Ideas, concept and development",
        "Un juego web educativo para niños de 7 a 12 años: tras una tormenta solar, tres cadetes junior quedan aislados en el búnker Ares-IV y deben gestionar recursos y tomar decisiones de ingeniería espacial para sobrevivir hasta el rescate.": "An educational web game for children aged 7 to 12: after a solar storm, three junior cadets are stranded in the Ares-IV bunker and must manage resources and make space engineering decisions to survive until rescue.",
        "Experiencia de juego": "Gameplay experience",
        "· Creación de una credencial de cadete y selección de dificultad e idioma (español o inglés).": "· Creating a cadet badge and choosing difficulty and language (Spanish or English).",
        "· Quiz espacial de preparación de 60 segundos: cada acierto envía equipamiento al búnker y cada error provoca una avería.": "· 60-second space prep quiz: every correct answer sends equipment to the bunker and every mistake causes a malfunction.",
        "· Gestión de recursos, reparación de averías con minijuegos y petición de suministros a Houston.": "· Resource management, repairing malfunctions through minigames and requesting supplies from Houston.",
        "· Conducción de un rover 3D hasta el cohete de rescate y generación de un informe espacial final.": "· Driving a 3D rover to the rescue rocket and generating a final space report.",
        "Accesibilidad e IA": "Accessibility and AI",
        "· A.R.I.A., un asistente basado en Gemini AI con síntesis de voz, lee todas las pantallas para que los niños que todavía están aprendiendo a leer puedan jugar de forma autónoma.": "· A.R.I.A., an assistant based on Gemini AI with speech synthesis, reads every screen aloud so that children who are still learning to read can play independently.",
        "· La experiencia está disponible en Español e Inglés, y se puede jugar tanto desde el ordenador como desde el móvil con una interfaz adaptada a todo tipo de pantallas.": "· The experience is available in Spanish and English, and can be played on both computer and mobile with an interface adapted to all kinds of screens.",
        "Arquitectura tecnológica": "Technical architecture",
        "React, TypeScript, Three.js y Tailwind CSS.": "React, TypeScript, Three.js and Tailwind CSS.",
        "Datos:": "Data:",
        "APIs de la NASA (DONKI, OSDR y Perseverance).": "NASA APIs (DONKI, OSDR and Perseverance).",
        "Desarrollo:": "Development:",
        "Flujo de trabajo con Ramas y Pull Requests en GitHub, con automatizaciones mediante GitHub Actions.": "Workflow with Branches and Pull Requests on GitHub, with automations through GitHub Actions.",
        "Duración:": "Duration:",
        "32 horas.": "32 hours.",
        "Equipo Ebro Bite": "Team Ebro Bite",
        "Juego en navegador": "Play in browser",
        "Repositorio GitHub": "GitHub repository",
        "TRABAJO DE FIN DE GRADO DE DAM (TFG) · 2025/26": "DAM FINAL DEGREE PROJECT (TFG) · 2025/26",
        "Una app social multiplataforma que conecta a jóvenes a través de sus afinidades musicales para combatir la soledad no deseada y el bullying.": "A cross-platform social app that connects young people through their musical interests to fight unwanted loneliness and bullying.",
        "Funcionalidades de la App": "App features",
        "· Chats individuales y grupales en tiempo real.": "· Real-time one-to-one and group chats.",
        "· Recomendaciones personalizadas de eventos, artistas y playlists.": "· Personalized recommendations for events, artists and playlists.",
        "· Exploración en mapa de eventos y usuarios cercanos con filtros por afinidad.": "· Map exploration of nearby events and users with affinity filters.",
        "· Calendario musical para guardar experiencias.": "· Music calendar to save experiences.",
        "· Retos diarios para fomentar la interacción.": "· Daily challenges to encourage interaction.",
        "· Zona VIP con plan mensual o anual, ventajas exclusivas y descuentos.": "· VIP Zone with monthly or annual plan, exclusive perks and discounts.",
        "· Modo Afterparty (oscuro) y Modo Tardeo (claro).": "· Afterparty Mode (dark) and Tardeo Mode (light).",
        "Zona Segura y Bienestar": "Safe Zone and Wellbeing",
        "La Zona Segura contiene un botón SOS que ofrece un chat de apoyo basado en IA, una comunidad segura donde los usuarios pueden apoyarse mutuamente, acceso directo a asociaciones especializadas y recursos de apoyo en bienestar y salud mental.": "The Safe Zone includes an SOS button that offers an AI-based support chat, a safe community where users can support each other, direct access to specialized associations, and resources for wellbeing and mental health support.",
        "Arquitectura Técnológica": "Technical Architecture",
        "Arquitectura Tecnológica": "Technical Architecture",
        "APIs Externas:": "External APIs:",
        "Multiplataforma:": "Cross-platform:",
        "3er Premio Ingenia XIX": "3rd Prize Ingenia XIX",
        "Vídeo por MusicMates": "Video by MusicMates",
        "TRABAJO ACADÉMICO FINAL DEL PRIMER AÑO DE DAM · 2025": "FIRST-YEAR DAM FINAL ACADEMIC PROJECT · 2025",
        "Una aplicación web centrada en una hamburguesería online con personalidad retro, inspirada en la Ruta 66 y los diners americanos de los años 50.": "A web application centered on an online burger restaurant with a retro personality, inspired by Route 66 and the American diners of the 1950s.",
        "Funcionalidades de la Web": "Website features",
        "· Carta variada con opciones de filtrado y preferencias dietéticas.": "· Varied menu with filtering options and dietary preferences.",
        "· Sección de productos destacados y promociones.": "· Featured products and promotions section.",
        "· Gestión de pedidos mediante carrito y resumen detallado del pedido.": "· Order management through a shopping cart and detailed order summary.",
        "· Selección de modalidad para entrega a domicilio, recogida o reserva.": "· Choice of home delivery, pickup or table reservation.",
        "· Gestión de usuarios para el control de cuentas y perfiles.": "· User management to control accounts and profiles.",
        "· Intranet operativa para la gestión e información útil para el staff.": "· Operational intranet for management and useful information for staff.",
        "· Diseño responsive para una navegación fluida en cualquier dispositivo.": "· Responsive design for smooth navigation on any device.",
        "Presentado en GFT Technologies": "Presented at GFT Technologies",
        "1º DAM · Centro San Valero": "1st-year DAM · Centro San Valero",
        "06 — LOGROS": "06 — ACHIEVEMENTS",
        "Aprender haciendo": "Learning by doing",
        "Trabajando en Equipo": "Working as a Team",
        "Los mejores resultados nacen de": "The best results are born from",
        "visiones diferentes.": "different perspectives.",
        "1er Puesto": "1st Place",
        "3er Puesto": "3rd Place",
        "Finalista Nacional": "National Finalist",
        "Semifinalista": "Semifinalist",
        "Participación": "Participation",
        "XIX Edición Premios Ingenia": "Ingenia Awards, 19th Edition",
        "Competición de Amazon Web Services (AWS) organizada junto a NTT Data, en la que fuimos ganadores en la fase regional de Aragón.": "Amazon Web Services (AWS) competition organized together with NTT Data, in which we won the Aragón regional stage.",
        "Concurso de innovación tecnológica orientado a resolver necesidades del entorno, en el que conseguimos el tercer puesto con nuestro proyecto de final de grado, MusicMates.": "Technology innovation contest focused on solving real needs in our surroundings, in which we took third place with our final degree project, MusicMates.",
        "Competición de Amazon Web Services (AWS) en la que logramos llegar a la final nacional celebrada en Valencia.": "Amazon Web Services (AWS) competition in which we reached the national final held in Valencia.",
        "Concurso de emprendimiento e innovación tecnológica promovido por el Instituto Tecnológico de Aragón (ITA) e Innoland.": "Entrepreneurship and technology innovation contest promoted by the Aragon Institute of Technology (ITA) and Innoland.",
        "Participación con nuestro equipo Ebro Bite en el NASA Space Apps Challenge. En 32 horas desarrollamos “60 Seconds to Mars: The Solar Storm Protocol”, un juego web educativo sobre gestión de recursos y supervivencia en Marte.": "Participation with our team Ebro Bite in the NASA Space Apps Challenge. In 32 hours we developed “60 Seconds to Mars: The Solar Storm Protocol”, an educational web game about resource management and survival on Mars.",
        "Hackatones": "Hackathons",
        "Seis retos. Un mismo impulso.": "Six challenges. One shared drive.",
        "Explora el recorrido": "Explore the journey",
        "Cerrar el recorrido": "Close the journey",
        "Saltar al contenido": "Skip to content",
        "Imagen anterior": "Previous image",
        "Imagen siguiente": "Next image",
        "Ir a la imagen 1": "Go to image 1",
        "Ir a la imagen 2": "Go to image 2",
        "Ir a la imagen 3": "Go to image 3",
        "Ir a la imagen 4": "Go to image 4",
        "Ir a la imagen 5": "Go to image 5",
        "Galería de MusicMates": "MusicMates gallery",
        "Galería de 60 Seconds to Mars": "60 Seconds to Mars gallery",
        "Galería de Redwood Grill": "Redwood Grill gallery",
        "carrusel": "carousel",
        "Hackathon The Wave Zaragoza & Otros": "The Wave Hackathon Zaragoza & Others",
        "Participación en diferentes hackatones como \"The Wave Hackaton 2026\" y otros retos tecnológicos desde 2024 con empresas del sector: Hiberus, KPMG, GFT Technologies y NTT Data.": "Participation in various hackathons such as \"The Wave Hackaton 2026\" and other tech challenges since 2024 with industry companies: Hiberus, KPMG, GFT Technologies and NTT Data.",
        "Mi stack tecnológico": "My tech stack",
        "Lenguajes que complementan mi perfil técnico": "Languages that complement my technical profile",
        "07 — CONTACTO": "07 — CONTACT",
        "Crezcamos juntos": "Let's grow together",
        "¿Cuál es": "What's",
        "el siguiente paso?": "the next step?",
        "Tú decides el rumbo.": "You set the course.",
        "Perfiles profesionales": "Professional profiles",
        "Ainhoa García Sanz · Zaragoza, España": "Ainhoa García Sanz · Zaragoza, Spain",
        "Volver arriba ↑": "Back to top ↑",
        "Pantalla de inicio de 60 Seconds to Mars": "60 Seconds to Mars start screen",
        "Arquitectura tecnológica de 60 Seconds to Mars": "Technical architecture of 60 Seconds to Mars",
        "Equipo Ebro Bite en NASA Space Apps Challenge Zaragoza": "Ebro Bite team at NASA Space Apps Challenge Zaragoza",
        "Participantes en la clausura del NASA Space Apps Challenge Zaragoza 2026": "Participants at the closing of NASA Space Apps Challenge Zaragoza 2026",
        "Premios Ingenia": "Ingenia Awards"
        }
    };

    const SUPPORTED = [SOURCE_LANG].concat(Object.keys(translations));
    const ATTRS = ['alt', 'title', 'aria-label', 'aria-roledescription', 'placeholder'];

    const normalize = (s) => s.replace(/\s+/g, ' ').trim();

    // ── Recoger todo lo traducible (una sola vez) ─────────────────────────
    const textEntries = [];   // { node, orig, lead, trail, key }
    const attrEntries = [];   // { el, attr, orig, key }
    const untranslated = new Set();
    let originalTitle = '';
    let collected = false;

    function collect() {
        if (collected) return;
        collected = true;

        // Nodos de texto del <body> (se ignoran <script>, <style>, etc.)
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const tag = node.parentNode && node.parentNode.nodeName;
                if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
                    return NodeFilter.FILTER_REJECT;
                }
                return normalize(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
        });

        while (walker.nextNode()) {
            const node = walker.currentNode;
            const orig = node.nodeValue;
            textEntries.push({
                node,
                orig,
                key: normalize(orig),
                lead: orig.match(/^\s*/)[0],     // se conservan los espacios de los extremos
                trail: orig.match(/\s*$/)[0]
            });
        }

        // Atributos
        const selector = ATTRS.map((a) => '[' + a + ']').join(',');
        document.body.querySelectorAll(selector).forEach((el) => {
            ATTRS.forEach((attr) => {
                if (!el.hasAttribute(attr)) return;
                const orig = el.getAttribute(attr);
                attrEntries.push({ el, attr, orig, key: normalize(orig) });
            });
        });

        originalTitle = document.title;
    }

    // ── Aplicar un idioma ─────────────────────────────────────────────────
    function translate(lang) {
        const dict = translations[lang] || null;   // null => idioma de origen
        const lookup = (key) => (dict && Object.prototype.hasOwnProperty.call(dict, key)) ? dict[key] : null;

        textEntries.forEach((e) => {
            const t = lookup(e.key);
            e.node.nodeValue = t === null ? e.orig : e.lead + t + e.trail;
        });

        attrEntries.forEach((e) => {
            const t = lookup(e.key);
            e.el.setAttribute(e.attr, t === null ? e.orig : t);
        });

        const titleT = lookup(normalize(originalTitle));
        document.title = titleT === null ? originalTitle : titleT;
    }

    function updateSwitch(lang) {
        document.querySelectorAll('.lang-switch').forEach((sw) => {
            sw.setAttribute('data-lang', lang);
            sw.querySelectorAll('.lang-btn').forEach((btn) => {
                btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
            });
        });
    }

    let currentLang = null;

    function setLanguage(lang, persist) {
        if (SUPPORTED.indexOf(lang) === -1) lang = SOURCE_LANG;
        currentLang = lang;
        collect();
        translate(lang);
        document.documentElement.lang = lang;
        updateSwitch(lang);
        document.dispatchEvent(new CustomEvent('portfolio:language', { detail: { lang: lang } }));

        if (persist) {
            try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* modo privado, etc. */ }
            syncUrl(lang);
        }
    }

    // Si la dirección lleva ?lang=..., se actualiza al cambiar de idioma: así al recargar
    // (o al copiar el enlace) se conserva el idioma elegido. Si no lo lleva, no se toca.
    function syncUrl(lang) {
        try {
            const url = new URL(window.location.href);
            if (!url.searchParams.has('lang')) return;
            url.searchParams.set('lang', lang);
            window.history.replaceState(null, '', url.toString());
        } catch (e) { /* p. ej. abierto como archivo local */ }
    }

    // Cambio de idioma con fundido cruzado: el navegador mezcla la pantalla anterior con la
    // nueva (sin pasar por una página en blanco). Si no lo soporta, el cambio es instantáneo.
    let targetLang = null;

    function changeLanguage(lang) {
        if (SUPPORTED.indexOf(lang) === -1 || lang === (targetLang || currentLang)) return;

        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduceMotion || typeof document.startViewTransition !== 'function') {
            setLanguage(lang, true);
            return;
        }

        targetLang = lang;
        const transition = document.startViewTransition(() => setLanguage(lang, true));
        const done = () => { if (targetLang === lang) targetLang = null; };
        transition.finished.then(done, done);
    }

    function initialLanguage() {
        // un enlace con ?lang=en (o ?lang=es) abre la web en ese idioma
        try {
            const q = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
            if (q && SUPPORTED.indexOf(q) !== -1) return q;
        } catch (e) { /* sin URLSearchParams */ }

        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved && SUPPORTED.indexOf(saved) !== -1) return saved;
        } catch (e) { /* sin localStorage */ }

        const browser = ((navigator.languages && navigator.languages[0]) || navigator.language || SOURCE_LANG).toLowerCase();
        return browser.indexOf('es') === 0 ? 'es' : 'en';
    }

    // ── Inicio ────────────────────────────────────────────────────────────
    function init() {
        document.querySelectorAll('.lang-btn').forEach((btn) => {
            btn.addEventListener('click', () => changeLanguage(btn.dataset.lang));
        });

        setLanguage(initialLanguage(), false);

        if (/[?&]i18n-debug/.test(location.search)) {
            const dict = translations.en;
            textEntries.concat(attrEntries).forEach((e) => {
                if (/[A-Za-zÀ-ÿ]/.test(e.key) && !Object.prototype.hasOwnProperty.call(dict, e.key)) untranslated.add(e.key);
            });
            console.info('[i18n] Textos sin traducción (' + untranslated.size + '):', Array.from(untranslated));
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Por si quieres cambiar el idioma desde otro script: window.setLanguage('en')
    window.setLanguage = changeLanguage;
})();