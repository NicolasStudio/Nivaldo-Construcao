/* =========================================================
   N. Joaquim — Portfólio
   ========================================================= */

/* ---------- Dados ----------
   Para adicionar uma obra nova: crie a pasta Image/galleryN com as fotos
   e acrescente um item aqui. "fotos" são os nomes dos arquivos, em ordem;
   "capa" é a foto mostrada no card. */
const range = (de, ate, ext = "jpeg") =>
  Array.from({ length: ate - de + 1 }, (_, i) => `${de + i}.${ext}`);

const OBRAS = [
  { pasta: "gallery8",  titulo: "Alvenaria e bloco estrutural em 9 casas", local: "São Benedito · Franco da Rocha", tag: "Alvenaria",  fotos: range(1, 23),  capa: "23.jpeg" },
  { pasta: "gallery9",  titulo: "Fundação completa",                       local: "Vila Verde · Franco da Rocha",   tag: "Estrutura",  fotos: range(1, 15),  capa: "15.jpeg" },
  { pasta: "gallery7",  titulo: "Reboco, contrapiso, encanamento e pintura", local: "Campo Limpo Paulista",         tag: "Reforma",    fotos: range(1, 35) },
  { pasta: "gallery3",  titulo: "Fundação",                                local: "Centro · Perus",                 tag: "Estrutura",  fotos: range(1, 25) },
  { pasta: "gallery4",  titulo: "Reboco e muro externo",                   local: "Lago Azul Alto · Franco da Rocha", tag: "Alvenaria", fotos: range(2, 25) },
  { pasta: "gallery1",  titulo: "Azulejo e piso",                          local: "Jardim Cruzeiro · Franco da Rocha", tag: "Acabamento", fotos: range(1, 10) },
  { pasta: "gallery10", titulo: "Azulejos",                                local: "Parque 120 · Francisco Morato",  tag: "Acabamento", fotos: ["1.png", ...range(2, 15)] },
  { pasta: "gallery6",  titulo: "Contrapiso e reboco",                     local: "Centro · Caieiras",              tag: "Reforma",    fotos: range(1, 7) },
  { pasta: "gallery5",  titulo: "Reboco e impermeabilização",              local: "Laranjeiras · Caieiras",         tag: "Reforma",    fotos: range(1, 1) },
  { pasta: "gallery2",  titulo: "Reboco",                                  local: "Vila Verde · Franco da Rocha",   tag: "Alvenaria",  fotos: range(1, 3) },
];

const ANO_NASCIMENTO = 1967;
const ANO_INICIO_OFICIO = 1982; // começou aos 15 anos

const src = (obra, foto) => `Image/${obra.pasta}/${foto}`;
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------- Números dinâmicos ---------- */
const anoAtual = new Date().getFullYear();
$$("[data-idade]").forEach(el => (el.textContent = anoAtual - ANO_NASCIMENTO));
$$("[data-anos-oficio]").forEach(el => (el.textContent = anoAtual - ANO_INICIO_OFICIO));
$$("[data-total-obras]").forEach(el => (el.textContent = OBRAS.length));
$$("[data-ano]").forEach(el => (el.textContent = anoAtual));

/* ---------- Cabeçalho e menu ---------- */
const header = $("#topo");
const nav = $("#nav");
const burger = $("#burger");

const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  header.classList.toggle("menu-open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
$$("a", nav).forEach(a => a.addEventListener("click", () => setMenu(false)));

// Destaca o link da seção visível
const navLinks = $$('.nav a[href^="#"]');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === `#${e.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

/* ---------- Cards das obras ---------- */
const works = $("#works");
works.innerHTML = OBRAS.map((obra, i) => `
  <button class="work reveal" data-obra="${i}" aria-label="Ver fotos: ${obra.titulo}, ${obra.local}">
    <img src="${src(obra, obra.capa || obra.fotos[0])}" alt="" loading="lazy">
    <span class="work__info">
      <span class="work__tag">${obra.tag}</span>
      <span class="work__title">${obra.titulo}</span>
      <span class="work__place">
        <span>${obra.local}</span>
        <span class="work__count">${obra.fotos.length} ${obra.fotos.length === 1 ? "foto" : "fotos"}</span>
      </span>
    </span>
  </button>`).join("");

/* ---------- Lightbox ---------- */
const lb = $("#lightbox");
const lbImg = $("#lb-img");
const lbTitle = $("#lb-title");
const lbMeta = $("#lb-meta");
const lbThumbs = $("#lb-thumbs");
let atual = { obra: null, idx: 0, gatilho: null };

function abrir(i, gatilho) {
  const obra = OBRAS[i];
  atual = { obra, idx: 0, gatilho };
  lbTitle.textContent = obra.titulo;
  lbThumbs.innerHTML = obra.fotos.map((f, n) =>
    `<button data-n="${n}" aria-label="Foto ${n + 1}"><img src="${src(obra, f)}" alt="" loading="lazy"></button>`
  ).join("");
  const unica = obra.fotos.length < 2;
  $("#lb-prev").hidden = unica;
  $("#lb-next").hidden = unica;
  lbThumbs.hidden = unica;
  lb.hidden = false;
  document.body.classList.add("no-scroll");
  mostrar(0);
  $("#lb-close").focus();
}

function fechar() {
  lb.hidden = true;
  document.body.classList.remove("no-scroll");
  atual.gatilho?.focus();
}

function mostrar(n) {
  const { obra } = atual;
  const total = obra.fotos.length;
  atual.idx = (n + total) % total;
  lbImg.src = src(obra, obra.fotos[atual.idx]);
  lbImg.alt = `${obra.titulo} — foto ${atual.idx + 1} de ${total}`;
  lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
  lbMeta.textContent = `${obra.local} · ${atual.idx + 1} / ${total}`;
  $$("button", lbThumbs).forEach((b, k) => b.classList.toggle("is-active", k === atual.idx));
  $(".is-active", lbThumbs)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
}

works.addEventListener("click", e => {
  const card = e.target.closest("[data-obra]");
  if (card) abrir(+card.dataset.obra, card);
});
lbThumbs.addEventListener("click", e => {
  const b = e.target.closest("[data-n]");
  if (b) mostrar(+b.dataset.n);
});
$("#lb-prev").addEventListener("click", () => mostrar(atual.idx - 1));
$("#lb-next").addEventListener("click", () => mostrar(atual.idx + 1));
$("#lb-close").addEventListener("click", fechar);
$(".lightbox__stage").addEventListener("click", e => { if (e.target.classList.contains("lightbox__stage")) fechar(); });

document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") fechar();
  if (e.key === "ArrowLeft") mostrar(atual.idx - 1);
  if (e.key === "ArrowRight") mostrar(atual.idx + 1);
});

// Deslizar no celular
let toqueX = null;
lb.addEventListener("touchstart", e => (toqueX = e.touches[0].clientX), { passive: true });
lb.addEventListener("touchend", e => {
  if (toqueX === null) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  if (Math.abs(dx) > 50 && atual.obra.fotos.length > 1) mostrar(atual.idx + (dx < 0 ? 1 : -1));
  toqueX = null;
});

/* ---------- Animação de entrada ---------- */
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      revealer.unobserve(e.target);
    }
  });
}, { threshold: .12 });
$$(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  revealer.observe(el);
});
