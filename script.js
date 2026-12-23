// 1. Variables y datos
const SINCE = Date.UTC(2026, 5, 22, 0, 0, 0);

// Lista de 23 fotos (sin la foto 7) con su texto/descripción
const PHOTOS = [
  { src: "fotos/foto1.jpg", cap: "Photo 1: add a caption" },
  { src: "fotos/foto2.jpg", cap: "Photo 2: add a caption" },
  { src: "fotos/foto3.jpg", cap: "Photo 3: add a caption" },
  { src: "fotos/foto4.jpg", cap: "Photo 4: add a caption" },
  { src: "fotos/foto5.jpg", cap: "Photo 5: add a caption" },
  { src: "fotos/foto6.jpg", cap: "Photo 6: add a caption" },
  { src: "fotos/foto8.jpg", cap: "Photo 8: add a caption" },
  { src: "fotos/foto9.jpg", cap: "Photo 9: add a caption" },
  { src: "fotos/foto10.jpg", cap: "Photo 10: add a caption" },
  { src: "fotos/foto11.jpg", cap: "Photo 11: add a caption" },
  { src: "fotos/foto12.jpg", cap: "Photo 12: add a caption" },
  { src: "fotos/foto13.jpg", cap: "Photo 13: add a caption" },
  { src: "fotos/foto14.jpg", cap: "Photo 14: add a caption" },
  { src: "fotos/foto15.jpg", cap: "Photo 15: add a caption" },
  { src: "fotos/foto16.jpg", cap: "Photo 16: add a caption" },
  { src: "fotos/foto17.jpg", cap: "Photo 17: add a caption" },
  { src: "fotos/foto18.jpg", cap: "Photo 18: add a caption" },
  { src: "fotos/foto19.jpg", cap: "Photo 19: add a caption" },
  { src: "fotos/foto20.jpg", cap: "Photo 20: add a caption" },
  { src: "fotos/foto21.jpg", cap: "Photo 21: add a caption" },
  { src: "fotos/foto22.jpg", cap: "Photo 22: add a caption" },
  { src: "fotos/foto23.jpg", cap: "Photo 23: add a caption" },
  { src: "fotos/foto24.jpg", cap: "Photo 24: add a caption" }
];

// Colores variados para las bolitas del árbol
const ORNAMENT_COLORS = [
  "#D62828", "#F77F00", "#E8C170", "#2A9D8F",
  "#457B9D", "#E63946", "#B5179E", "#52B788"
];

// Coordenadas [arriba %, izquierda %] para las 23 bolitas
const ORNAMENT_POS = [
  [18, 50],
  [27, 41], [27, 59],
  [37, 33], [37, 50], [37, 67],
  [48, 25], [48, 41], [48, 58], [48, 75],
  [59, 20], [59, 36], [59, 50], [59, 64], [59, 80],
  [71, 14], [71, 29], [71, 44], [71, 56], [71, 71], [71, 86],
  [82, 32], [82, 68]
];

// 2. Funciones del contador
function pad(n) {
  return String(n).padStart(2, "0");
}

function parts(ms) {
  const s = Math.floor(ms / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60
  };
}

function box(valor, etiqueta) {
  return `<div><b>${valor}</b><span>${etiqueta}</span></div>`;
}

function updateCounter() {
  const diff = Math.max(0, Date.now() - SINCE);
  const q = parts(diff);
  const el = document.getElementById("count");
  if (el) {
    el.innerHTML =
      box(q.d, "days") +
      box(pad(q.h), "hours") +
      box(pad(q.m), "minutes") +
      box(pad(q.s), "seconds");
  }
}

// 3. Construir el árbol de Navidad con bolitas de colores
function buildTree() {
  const tree = document.getElementById("tree");
  if (!tree) return;

  tree.innerHTML = `
    <div class="tree-star">⭐</div>
    <div class="tree-layer l1"></div>
    <div class="tree-layer l2"></div>
    <div class="tree-layer l3"></div>
    <div class="tree-layer l4"></div>
    <div class="tree-trunk"></div>
  `;

  // Lucecitas parpadeantes
  const lightColors = ["#ffd166", "#ff4d5e", "#6ec1ff", "#3ddc97"];
  const lightPos = [
    [22, 46], [24, 55], [32, 38], [33, 62],
    [43, 30], [42, 48], [44, 68], [54, 24],
    [53, 50], [55, 75], [65, 19], [66, 40],
    [65, 62], [66, 81], [77, 23], [78, 50], [77, 77]
  ];
  lightPos.forEach(([top, left], i) => {
    const l = document.createElement("span");
    l.className = "tree-light";
    l.style.top = top + "%";
    l.style.left = left + "%";
    l.style.color = lightColors[i % lightColors.length];
    l.style.background = "currentColor";
    l.style.animationDelay = (i * 0.2) + "s";
    tree.appendChild(l);
  });

  // 23 bolitas de distintos colores
  PHOTOS.forEach((photo, index) => {
    const [top, left] = ORNAMENT_POS[index];
    const btn = document.createElement("button");
    btn.className = "ornament";
    btn.style.top = top + "%";
    btn.style.left = left + "%";
    btn.style.background = ORNAMENT_COLORS[index % ORNAMENT_COLORS.length];
    btn.setAttribute("aria-label", "Open memory");
    btn.addEventListener("click", () => openScratchLightbox(photo));
    tree.appendChild(btn);
  });
}

// 4. Ventana para rascar la foto (Lightbox + Scratch) — versión sin bloqueos
let stopScratchFn = null;

function openScratchLightbox(photo) {
  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lb-img");
  const cap = document.getElementById("lb-caption");
  const boxEl = document.getElementById("lb-scratch-box");

  // Si hubiera un evento anterior activo, lo limpiamos
  if (stopScratchFn) {
    stopScratchFn();
    stopScratchFn = null;
  }

  img.src = photo.src;
  cap.textContent = photo.cap;
  lb.classList.remove("hidden");

  // Reemplazamos el canvas para empezar limpio en cada bolita
  const oldCv = document.getElementById("lb-canvas");
  const cv = oldCv.cloneNode(true);
  cv.style.opacity = "1";
  cv.style.pointerEvents = "auto";
  cv.style.display = "block";
  oldCv.parentNode.replaceChild(cv, oldCv);

  requestAnimationFrame(() => {
    const w = boxEl.clientWidth || 320;
    const h = boxEl.clientHeight || 400;
    const r = window.devicePixelRatio || 1;
    cv.width = w * r;
    cv.height = h * r;

    const ctx = cv.getContext("2d");
    ctx.scale(r, r);

    // Capa roja y dorada para rascar
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#B3202A");
    grad.addColorStop(1, "#D9A21B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.font = "600 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch me ✨", w / 2, h / 2);

    let down = false;
    let revealed = false;

    function scratch(e) {
      if (revealed) return;
      const rect = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    function onDown(e) {
      if (revealed) return;
      down = true;
      scratch(e);
    }

    function onMove(e) {
      if (!down || revealed) return;
      scratch(e);
    }

    function onUp() {
      if (!down) return;
      down = false;
      if (revealed) return;

      const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let erased = 0, total = 0;
      for (let i = 3; i < data.length; i += 64) {
        total++;
        if (data[i] === 0) erased++;
      }
      if (erased / total > 0.45) {
        revealed = true;
        cv.style.pointerEvents = "none"; // Desbloquea clics AL INSTANTE
        cv.style.opacity = "0";
      }
    }

    cv.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // Función para limpiar los eventos al cerrar la ventana
    stopScratchFn = () => {
      down = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  });
}

function closeLightbox() {
  const lb = document.getElementById("lightbox");
  if (stopScratchFn) {
    stopScratchFn();
    stopScratchFn = null;
  }
  if (lb) lb.classList.add("hidden");
}

// Cerrar ventana con la X o tocando fuera
const closeBtn = document.getElementById("close-lb");
const lb = document.getElementById("lightbox");
if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
if (lb) {
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLightbox();
  });
}

let garageBuilt = false;

function route() {
  const id = location.hash.slice(1) || "home";
  document.querySelectorAll(".view").forEach(s => s.hidden = s.id !== id);
  if (id === "gift" && !garageBuilt) {
    garageBuilt = true;
    init3DGarage();
  }
}

// 6. Arrancar todo
addEventListener("hashchange", route);
route();
buildTree();
updateCounter();
setInterval(updateCounter, 1000);

// 7. Abrir y cerrar el sobre de la carta
const envelope = document.getElementById("envelope");
const parchment = document.getElementById("parchment");
const letterPrompt = document.getElementById("letter-prompt");
const closeLetterBtn = document.getElementById("close-letter");

function openEnvelope() {
  if (!envelope || !parchment) return;
  envelope.classList.add("open");
  if (letterPrompt) letterPrompt.style.display = "none";
  setTimeout(() => {
    envelope.classList.add("hidden-env");
    parchment.classList.add("show");
  }, 550);
}

function closeEnvelope() {
  if (!envelope || !parchment) return;
  parchment.classList.remove("show");
  envelope.classList.remove("hidden-env");
  setTimeout(() => {
    envelope.classList.remove("open");
    if (letterPrompt) letterPrompt.style.display = "block";
  }, 50);
}

if (envelope) {
  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") openEnvelope();
  });
}

if (closeLetterBtn) {
  closeLetterBtn.addEventListener("click", closeEnvelope);
}

// 8. Garaje simbólico con imágenes y reserva (#gift)
const carButtons = document.querySelectorAll(".pick-car-btn");
const voucher = document.getElementById("voucher");
const selectedCarEl = document.getElementById("selected-car");
const voucherCarImg = document.getElementById("voucher-car-img");

function selectCar(carName, carImg) {
  document.querySelectorAll(".car-card").forEach((c) => {
    const isMatch = c.getAttribute("data-car") === carName;
    c.classList.toggle("selected", isMatch);
    const b = c.querySelector(".pick-car-btn");
    if (b) b.textContent = isMatch ? "Reserved ✓" : "Reserve this one";
  });

  if (selectedCarEl) selectedCarEl.textContent = carName;
  if (voucherCarImg) voucherCarImg.src = carImg;
  if (voucher) voucher.classList.remove("hidden");
}

carButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".car-card");
    const carName = card.getAttribute("data-car");
    const carImg = card.getAttribute("data-img");

    selectCar(carName, carImg);
    localStorage.setItem("jacobReservedCar", JSON.stringify({ name: carName, img: carImg }));
  });
});

// Si ya había reservado un coche antes, lo mostramos guardado al recargar
const savedCar = JSON.parse(localStorage.getItem("jacobReservedCar") || "null");
if (savedCar) {
  selectCar(savedCar.name, savedCar.img);
}
