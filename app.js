/* ============================================================
   PARA SILVIA · Lógica del calendario
   ============================================================ */

(() => {
  "use strict";

  const DATA = window.CALENDARIO;
  if (!DATA || !Array.isArray(DATA.dias)) return;

  /* ---------- Referencias ---------- */

  const calendarEl = document.getElementById("calendar");
  const progressEl = document.getElementById("progress");
  const countdownEl = document.getElementById("countdown");
  const cover = document.getElementById("cover");
  const page = document.getElementById("page");
  const startBtn = document.getElementById("startBtn");
  const musicBtn = document.getElementById("musicBtn");
  const music = document.getElementById("music");
  const modal = document.getElementById("modal");
  const modalContent = document.getElementById("modalContent");
  const modalDay = document.getElementById("modalDay");
  const modalText = document.getElementById("modalText");
  const modalPhoto = document.getElementById("modalPhoto");
  const modalPhotoBlur = document.getElementById("modalPhotoBlur");
  const modalGallery = document.getElementById("modalGallery");
  const modalGalleryTitle = document.getElementById("modalGalleryTitle");
  const modalGalleryGrid = document.getElementById("modalGalleryGrid");
  const modalClose = modal.querySelector(".modal__close");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const toast = document.getElementById("toast");
  const previewBadge = document.getElementById("previewBadge");
  const snowCanvas = document.getElementById("snow");

  if (!calendarEl || !progressEl || !countdownEl || !modal || !music) return;

  /* ---------- Constantes ---------- */

  const YEAR = Number(DATA.anio) || new Date().getFullYear();
  const TOTAL = DATA.dias.length;
  const TITLE = DATA.titulo || "Para Silvia";
  const SUBTITLE = DATA.subtitulo || "31 días de poemas y frases para ti";
  const MUSIC_SRC = DATA.musica || "assets/audio.mp3";
  const PARAMS = new URLSearchParams(window.location.search);
  const PREVIEW = PARAMS.get("preview") === "1";
  const PREVIEW_DAY = Number(PARAMS.get("day"));
  const STORAGE_SEEN = "paraSilvia.vistos";
  const STORAGE_MUTED = "paraSilvia.musicaSilenciada";
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICON_LOCK = `
    <rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/>
    <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  `;

  const ICON_HEART = `
    <path d="M12 20s-7-4.4-7-9.2A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.8C19 15.6 12 20 12 20z"
      stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  `;

  const ICON_ENVELOPE = `
    <rect x="3.5" y="6" width="17" height="12" rx="2" stroke="currentColor" stroke-width="1.5"/>
    <path d="m4.5 7 7.5 6 7.5-6" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  `;

  /* ---------- Estado ---------- */

  let currentIndex = -1;
  let lastDayKey = dayKey(new Date());
  let toastTimer = null;
  let closeTimer = null;
  let fadeTimer = null;
  let musicPlaying = false;
  let musicMuted = false;

  const seen = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_SEEN) || "[]");
    if (Array.isArray(stored)) stored.forEach((day) => seen.add(Number(day)));
  } catch {
    /* sin persistencia */
  }

  try {
    musicMuted = localStorage.getItem(STORAGE_MUTED) === "1";
  } catch {
    musicMuted = false;
  }

  /* ---------- Fechas ---------- */

  function dayKey(date) {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  }

  function unlockDate(day) {
    return new Date(YEAR, 11, day, 0, 0, 0, 0);
  }

  function isUnlocked(day) {
    if (PREVIEW) return true;
    return Date.now() >= unlockDate(day).getTime();
  }

  function isToday(day) {
    const now = new Date();
    return now.getFullYear() === YEAR && now.getMonth() === 11 && now.getDate() === day;
  }

  function getTodayDay() {
    const now = new Date();
    if (now.getFullYear() !== YEAR || now.getMonth() !== 11) return null;
    const day = now.getDate();
    return day >= 1 && day <= TOTAL ? day : null;
  }

  function nextLocked() {
    return DATA.dias.find((item) => !isUnlocked(item.dia)) || null;
  }

  function formatCountdown(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    const pad = (n) => String(n).padStart(2, "0");
    if (days > 0) {
      return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
    }
    return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }

  /* ---------- Interfaz del calendario ---------- */

  function renderCalendar() {
    const fragment = document.createDocumentFragment();

    DATA.dias.forEach((item) => {
      const unlocked = isUnlocked(item.dia);
      const isLetter = item.tipo === "carta";
      const today = isToday(item.dia);
      const hasSeen = unlocked && !isLetter && seen.has(item.dia);
      const card = document.createElement("button");

      card.type = "button";
      card.dataset.day = String(item.dia);
      card.className = "day-card";
      card.classList.add(unlocked ? "day-card--open" : "day-card--locked");
      if (isLetter) card.classList.add("day-card--letter");
      if (today) card.classList.add("day-card--today");

      let aria = `Día ${item.dia}`;
      if (isLetter) aria += ": carta final";
      if (today) aria += ", hoy";
      aria += unlocked ? ": abrir" : ": bloqueado";
      if (hasSeen) aria += ", ya visto";
      card.setAttribute("aria-label", aria);

      const number = document.createElement("span");
      number.className = "day-card__number";
      number.textContent = String(item.dia);
      card.appendChild(number);

      const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute("fill", "none");
      icon.setAttribute("aria-hidden", "true");
      icon.classList.add("day-card__icon");
      icon.innerHTML = unlocked ? (isLetter ? ICON_ENVELOPE : ICON_HEART) : ICON_LOCK;
      card.appendChild(icon);

      const label = document.createElement("span");
      label.className = "day-card__label";
      if (isLetter) {
        label.textContent = "Carta final";
      } else {
        label.textContent = unlocked ? "Abrir" : "Bloqueado";
      }
      card.appendChild(label);

      if (hasSeen) {
        card.appendChild(createSeenHeart());
      }

      card.addEventListener("click", () => handleCardClick(item, card));
      fragment.appendChild(card);
    });

    calendarEl.replaceChildren(fragment);
    updateProgress();
    updateCountdown();
  }

  function createSeenHeart() {
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("aria-hidden", "true");
    icon.classList.add("day-card__seen");
    icon.innerHTML = ICON_HEART;
    return icon;
  }

  function updateProgress() {
    const unlocked = DATA.dias.filter((item) => isUnlocked(item.dia)).length;
    if (PREVIEW) {
      progressEl.textContent = `Vista previa · ${TOTAL} de ${TOTAL} días abiertos`;
      return;
    }
    progressEl.textContent = `${unlocked} de ${TOTAL} días disponibles`;
  }

  function updateCountdown() {
    if (PREVIEW) {
      countdownEl.innerHTML = "<strong>Vista previa</strong> · todas las puertas abiertas";
      return;
    }

    const next = nextLocked();
    if (!next) {
      countdownEl.innerHTML = "<strong>Todas las puertas están abiertas</strong>";
      return;
    }

    const diff = unlockDate(next.dia).getTime() - Date.now();
    if (diff <= 0) {
      renderCalendar();
      return;
    }

    countdownEl.innerHTML =
      `La puerta del día ${next.dia} se abre en <strong>${formatCountdown(diff)}</strong>`;
  }

  function handleCardClick(item, card) {
    if (isUnlocked(item.dia)) {
      openModal(item.dia);
      return;
    }

    card.classList.remove("is-shaking");
    void card.offsetWidth;
    card.classList.add("is-shaking");
    window.setTimeout(() => card.classList.remove("is-shaking"), 450);

    const dateText = unlockDate(item.dia).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
    showToast(`Todavía no es el día. La puerta del día ${item.dia} se abre el ${dateText}.`);
  }

  /* ---------- Modal ---------- */

  function thumbPathFor(photo) {
    if (!photo || !photo.includes("/fotos/")) return photo;
    return photo.replace("/fotos/", "/fotos/mini/");
  }

  function clearGallery() {
    if (!modalGallery || !modalGalleryTitle || !modalGalleryGrid) return;
    modalGallery.hidden = true;
    modalGalleryTitle.textContent = "";
    modalGalleryGrid.replaceChildren();
  }

  function setModalPhoto(src, alt) {
    if (modalPhoto.getAttribute("src") === src) {
      modalPhoto.alt = alt;
      return;
    }

    modalPhoto.classList.remove("is-loaded");
    modalPhoto.onload = () => modalPhoto.classList.add("is-loaded");
    modalPhoto.onerror = () => modalPhoto.classList.add("is-loaded");
    modalPhoto.src = src;
    modalPhoto.alt = alt;
    modalPhotoBlur.style.backgroundImage = `url("${src}")`;
  }

  function updateGallerySelection(selectedButton) {
    if (!modalGalleryGrid) return;
    modalGalleryGrid.querySelectorAll(".gallery__item").forEach((button) => {
      const selected = button === selectedButton;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderGallery(item) {
    if (!modalGallery || !modalGalleryTitle || !modalGalleryGrid) return;

    clearGallery();
    const photos = DATA.dias.filter((dayItem) => typeof dayItem.foto === "string" && dayItem.foto);
    if (!photos.length) return;

    modalGalleryTitle.textContent = item.galeriaTitulo || "Nuestros 31 días";

    const fragment = document.createDocumentFragment();
    let initialButton = null;

    photos.forEach((dayItem) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery__item";
      button.dataset.photo = dayItem.foto;
      button.dataset.day = String(dayItem.dia);
      button.setAttribute("aria-label", `Ver foto del día ${dayItem.dia}`);
      button.setAttribute("aria-pressed", "false");

      const image = document.createElement("img");
      image.className = "gallery__thumb";
      image.alt = "";
      image.loading = "lazy";
      image.decoding = "async";
      image.src = thumbPathFor(dayItem.foto);
      image.addEventListener("error", () => {
        if (image.dataset.fallback === "1") return;
        image.dataset.fallback = "1";
        image.src = dayItem.foto;
      });

      button.appendChild(image);
      fragment.appendChild(button);

      if (dayItem.foto === item.foto) initialButton = button;
    });

    modalGalleryGrid.appendChild(fragment);
    modalGallery.hidden = false;

    const selected = initialButton || modalGalleryGrid.querySelector(".gallery__item");
    if (selected) updateGallerySelection(selected);
  }

  function openModal(day) {
    const index = DATA.dias.findIndex((item) => item.dia === day);
    if (index < 0) return;

    currentIndex = index;
    const item = DATA.dias[index];
    const isLetter = item.tipo === "carta";

    window.clearTimeout(closeTimer);
    window.clearTimeout(toastTimer);
    toast.classList.remove("is-visible");

    modal.hidden = false;
    document.body.classList.add("modal-open");
    page.setAttribute("inert", "");
    musicBtn.setAttribute("inert", "");

    clearGallery();
    setModalPhoto(
      item.foto,
      isLetter ? "Foto de la carta final" : `Foto del día ${item.dia}`
    );

    modalDay.textContent = isLetter
      ? `Día ${item.dia} · Carta final`
      : `Día ${item.dia} · ${item.tipo === "poema" ? "Poema" : "Frase"}`;

    modalContent.classList.toggle("is-letter", isLetter);
    modalText.classList.toggle("is-letter", isLetter);
    modalText.replaceChildren();

    if (isLetter && item.carta) {
      const title = document.createElement("h2");
      title.textContent = item.carta.titulo;
      modalText.appendChild(title);

      item.carta.parrafos.forEach((entry) => {
        const paragraph = document.createElement("p");
        if (typeof entry === "string") {
          paragraph.textContent = entry;
        } else if (entry && typeof entry === "object") {
          paragraph.textContent = entry.texto || "";
          if (entry.destacado) paragraph.classList.add("is-highlight");
        }
        modalText.appendChild(paragraph);
      });

      const signature = document.createElement("p");
      signature.className = "signature";
      signature.textContent = item.carta.firma;
      modalText.appendChild(signature);
    } else if (Array.isArray(item.texto)) {
      item.texto.forEach((line, lineIndex) => {
        if (lineIndex > 0) modalText.appendChild(document.createElement("br"));
        modalText.appendChild(document.createTextNode(line));
      });
    }

    if (isLetter) renderGallery(item);

    markSeen(item.dia);
    updateModalNav();
    modalContent.scrollTop = 0;

    window.requestAnimationFrame(() => {
      modal.classList.add("is-open");
      window.setTimeout(() => {
        if (modal.classList.contains("is-open")) {
          modalClose.focus({ preventScroll: true });
        }
      }, 60);
    });
  }

  function closeModal() {
    if (modal.hidden) return;

    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");

    const day = DATA.dias[currentIndex]?.dia;
    const card = day ? calendarEl.querySelector(`.day-card[data-day="${day}"]`) : null;

    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (modal.classList.contains("is-open")) return;
      modal.hidden = true;
      modalPhoto.removeAttribute("src");
      modalPhoto.classList.remove("is-loaded");
      modalPhotoBlur.style.backgroundImage = "";
      clearGallery();
      page.removeAttribute("inert");
      musicBtn.removeAttribute("inert");
      if (card && document.contains(card)) card.focus();
    }, 350);
  }

  function findUnlockedIndex(direction) {
    for (let i = currentIndex + direction; i >= 0 && i < DATA.dias.length; i += direction) {
      if (isUnlocked(DATA.dias[i].dia)) return i;
    }
    return -1;
  }

  function updateModalNav() {
    prevBtn.disabled = findUnlockedIndex(-1) === -1;
    nextBtn.disabled = findUnlockedIndex(1) === -1;
  }

  function navigateModal(direction) {
    const nextIndex = findUnlockedIndex(direction);
    if (nextIndex === -1) return;
    openModal(DATA.dias[nextIndex].dia);
  }

  function markSeen(day) {
    if (seen.has(day)) return;

    seen.add(day);
    try {
      localStorage.setItem(STORAGE_SEEN, JSON.stringify([...seen]));
    } catch {
      /* sin persistencia */
    }

    if (day === 31) return;
    const card = calendarEl.querySelector(`.day-card[data-day="${day}"]`);
    if (!card) return;

    if (!card.querySelector(".day-card__seen")) {
      card.appendChild(createSeenHeart());
    }

    const label = card.getAttribute("aria-label");
    if (label && !label.includes("ya visto")) {
      card.setAttribute("aria-label", `${label}, ya visto`);
    }
  }

  /* ---------- Música ---------- */

  function saveMuted() {
    try {
      localStorage.setItem(STORAGE_MUTED, musicMuted ? "1" : "0");
    } catch {
      /* sin persistencia */
    }
  }

  function setMusicPlaying(playing) {
    musicPlaying = playing;
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.classList.toggle("is-muted", !playing && musicMuted);
    musicBtn.setAttribute("aria-pressed", String(playing));
    musicBtn.setAttribute("aria-label", playing ? "Silenciar música" : "Activar música");
  }

  function fadeVolume(target, duration = 1400) {
    window.clearInterval(fadeTimer);
    const start = music.volume;
    const steps = 30;
    let step = 0;

    fadeTimer = window.setInterval(() => {
      step += 1;
      const progress = Math.min(1, step / steps);
      music.volume = Math.min(1, Math.max(0, start + (target - start) * progress));
      if (step >= steps) window.clearInterval(fadeTimer);
    }, Math.max(20, Math.round(duration / steps)));
  }

  function playMusic() {
    if (musicMuted) return;
    music.volume = 0;

    let promise;
    try {
      promise = music.play();
    } catch {
      setMusicPlaying(false);
      return;
    }

    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          fadeVolume(0.35, 1600);
        })
        .catch(() => {
          setMusicPlaying(false);
        });
    } else {
      fadeVolume(0.35, 1600);
    }
  }

  music.addEventListener("play", () => setMusicPlaying(true));
  music.addEventListener("pause", () => setMusicPlaying(false));

  musicBtn.addEventListener("click", () => {
    if (musicPlaying) {
      musicMuted = true;
      saveMuted();
      music.pause();
      setMusicPlaying(false);
    } else {
      musicMuted = false;
      saveMuted();
      playMusic();
    }
  });

  /* ---------- Avisos ---------- */

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 4200);
  }

  /* ---------- Entrada ---------- */

  function revealSite() {
    document.body.classList.remove("cover-open");
    page.removeAttribute("inert");
    page.setAttribute("aria-hidden", "false");
    musicBtn.hidden = false;
  }

  function enterSite() {
    if (cover && !cover.classList.contains("is-hidden")) {
      cover.classList.add("is-hidden");
      revealSite();
      window.setTimeout(() => {
        if (cover && cover.parentNode) cover.remove();
      }, 950);
    } else {
      revealSite();
    }

    if (!musicMuted) playMusic();
  }

  startBtn.addEventListener("click", enterSite);

  /* ---------- Reloj ---------- */

  function tick() {
    updateCountdown();

    const now = new Date();
    const key = dayKey(now);
    if (key !== lastDayKey) {
      lastDayKey = key;
      renderCalendar();

      const todayDay = getTodayDay();
      if (todayDay && !PREVIEW) {
        showToast(`La puerta del día ${todayDay} ya está abierta.`);
      }
    }
  }

  /* ---------- Nieve ---------- */

  function initSnow() {
    if (!snowCanvas) return;
    const ctx = snowCanvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let flakes = [];

    function makeFlake() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.8 + Math.random() * 2.2,
        speed: 0.25 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.2 + Math.random() * 0.6
      };
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      flakes.forEach((flake) => {
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247, 239, 226, ${flake.alpha})`;
        ctx.fill();
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      snowCanvas.width = Math.floor(width * dpr);
      snowCanvas.height = Math.floor(height * dpr);
      snowCanvas.style.width = `${width}px`;
      snowCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = REDUCED_MOTION
        ? 24
        : Math.min(90, Math.max(40, Math.round(width / 14)));
      flakes = Array.from({ length: count }, makeFlake);
      draw();
    }

    function animate() {
      flakes.forEach((flake) => {
        flake.y += flake.speed;
        flake.phase += 0.01;
        flake.x += Math.sin(flake.phase) * 0.25 + flake.drift;

        if (flake.y > height + 5) {
          flake.y = -5;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + 5) flake.x = -5;
        if (flake.x < -5) flake.x = width + 5;
      });

      draw();
      window.requestAnimationFrame(animate);
    }

    window.addEventListener("resize", resize);
    resize();

    if (!REDUCED_MOTION) window.requestAnimationFrame(animate);
  }

  /* ---------- Eventos ---------- */

  modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) closeModal();
  });

  if (modalGalleryGrid) {
    modalGalleryGrid.addEventListener("click", (event) => {
      const button = event.target.closest(".gallery__item");
      if (!button || !modalGalleryGrid.contains(button)) return;
      setModalPhoto(button.dataset.photo, `Foto del día ${button.dataset.day}`);
      updateGallerySelection(button);
    });
  }

  prevBtn.addEventListener("click", () => navigateModal(-1));
  nextBtn.addEventListener("click", () => navigateModal(1));

  document.addEventListener("keydown", (event) => {
    if (modal.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateModal(-1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateModal(1);
      return;
    }

    if (event.key === "Tab") {
      const focusable = modal.querySelectorAll(
        'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Arranque ---------- */

  function applyContentMeta() {
    document.title = TITLE;
    document.querySelectorAll("[data-titulo]").forEach((el) => {
      el.textContent = TITLE;
    });
    document.querySelectorAll("[data-subtitulo]").forEach((el) => {
      el.textContent = SUBTITLE;
    });
    document.querySelectorAll("[data-anio]").forEach((el) => {
      el.textContent = `Diciembre ${YEAR}`;
    });
    document.querySelectorAll("[data-footer]").forEach((el) => {
      el.textContent = `Hecho con amor para ti · Diciembre ${YEAR}`;
    });

    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", SUBTITLE);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", TITLE);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute("content", SUBTITLE);

    if (MUSIC_SRC) music.src = MUSIC_SRC;
  }

  applyContentMeta();

  if (PREVIEW) {
    previewBadge.hidden = false;
    document.body.classList.remove("cover-open");
    if (cover && cover.parentNode) cover.remove();
    revealSite();

    if (Number.isInteger(PREVIEW_DAY) && PREVIEW_DAY >= 1 && PREVIEW_DAY <= TOTAL) {
      window.setTimeout(() => openModal(PREVIEW_DAY), 350);
    }
  }

  setMusicPlaying(false);
  renderCalendar();
  initSnow();

  if (!PREVIEW) {
    window.setInterval(tick, 1000);
  } else {
    window.setInterval(updateCountdown, 1000);
  }
})();
