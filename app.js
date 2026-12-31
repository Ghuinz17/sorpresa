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
  const modalCard = document.getElementById("modalCard");
  const modalMedia = document.getElementById("modalMedia");
  const modalContent = document.getElementById("modalContent");
  const modalDay = document.getElementById("modalDay");
  const modalText = document.getElementById("modalText");
  const modalPhoto = document.getElementById("modalPhoto");
  const modalPhotoBlur = document.getElementById("modalPhotoBlur");
  const album = document.getElementById("album");
  const albumLeft = document.getElementById("albumLeft");
  const albumRight = document.getElementById("albumRight");
  const albumCenter = document.getElementById("albumCenter");
  const albumDay = document.getElementById("albumDay");
  const albumTitle = document.getElementById("albumTitle");
  const albumPhoto = document.getElementById("albumPhoto");
  const albumPhotoBlur = document.getElementById("albumPhotoBlur");
  const albumPhotoBtn = document.getElementById("albumPhotoBtn");
  const albumHint = document.getElementById("albumHint");
  const albumText = document.getElementById("albumText");
  const modalClose = modal.querySelector(".modal__close");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const albumPrevBtn = document.getElementById("albumPrevBtn");
  const albumNextBtn = document.getElementById("albumNextBtn");
  const toast = document.getElementById("toast");
  const previewBadge = document.getElementById("previewBadge");
  const snowCanvas = document.getElementById("snow");

  if (!calendarEl || !progressEl || !countdownEl || !modal || !music) return;

  /* ---------- Constantes ---------- */

  const YEAR = Number(DATA.anio) || new Date().getFullYear();
  const TOTAL = DATA.dias.length;
  const LETTER_DAY = (DATA.dias.find((item) => item.tipo === "carta") || { dia: TOTAL }).dia;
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
  let albumState = null;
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
    // La carta final (día 31) se abre a las 00:00 del 1 de enero siguiente.
    if (day === LETTER_DAY) {
      return new Date(YEAR + 1, 0, 1, 0, 0, 0, 0);
    }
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
      const today = isToday(item.dia) && unlocked;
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

    const what =
      next.tipo === "carta" ? `La carta final (día ${next.dia})` : `La puerta del día ${next.dia}`;
    countdownEl.innerHTML = `${what} se abre en <strong>${formatCountdown(diff)}</strong>`;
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
    if (item.tipo === "carta") {
      showToast(`La carta final se abre el ${dateText} a las 00:00.`);
    } else {
      showToast(`Todavía no es el día. La puerta del día ${item.dia} se abre el ${dateText}.`);
    }
  }

  /* ---------- Modal ---------- */

  function thumbPathFor(photo) {
    if (!photo || !photo.includes("/fotos/")) return photo;
    return photo.replace("/fotos/", "/fotos/mini/");
  }

  function setImageSource(image, blur, src, alt) {
    blur.style.backgroundImage = `url("${src}")`;
    if (image.getAttribute("src") === src) {
      image.alt = alt;
      image.classList.add("is-loaded");
      return;
    }

    image.classList.remove("is-loaded");
    image.onload = () => image.classList.add("is-loaded");
    image.onerror = () => image.classList.add("is-loaded");
    image.src = src;
    image.alt = alt;
  }

  function setModalPhoto(src, alt) {
    setImageSource(modalPhoto, modalPhotoBlur, src, alt);
  }

  function setAlbumPhoto(src, alt) {
    setImageSource(albumPhoto, albumPhotoBlur, src, alt);
  }

  function renderContent(container, item) {
    const isLetter = item.tipo === "carta";
    container.classList.toggle("is-letter", isLetter);
    container.replaceChildren();

    if (isLetter && item.carta) {
      const title = document.createElement("h2");
      title.textContent = item.carta.titulo;
      container.appendChild(title);

      item.carta.parrafos.forEach((entry) => {
        const paragraph = document.createElement("p");
        if (typeof entry === "string") {
          paragraph.textContent = entry;
        } else if (entry && typeof entry === "object") {
          paragraph.textContent = entry.texto || "";
          if (entry.destacado) paragraph.classList.add("is-highlight");
        }
        container.appendChild(paragraph);
      });

      const signature = document.createElement("p");
      signature.className = "signature";
      signature.textContent = item.carta.firma;
      container.appendChild(signature);
    } else if (Array.isArray(item.texto)) {
      item.texto.forEach((line, lineIndex) => {
        if (lineIndex > 0) container.appendChild(document.createElement("br"));
        container.appendChild(document.createTextNode(line));
      });
    }
  }

  function albumDataFor(day) {
    return DATA.dias.find((item) => item.dia === day) || null;
  }

  function updateAlbumHeader(item) {
    albumDay.textContent =
      item.tipo === "carta"
        ? `Día ${item.dia} · Carta final`
        : `Día ${item.dia} · ${item.tipo === "poema" ? "Poema" : "Frase"}`;
  }

  function createAlbumItem(item) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "album__item";
    button.dataset.day = String(item.dia);
    button.dataset.photo = item.foto;
    button.setAttribute("aria-label", `Ver foto del día ${item.dia}`);

    const image = document.createElement("img");
    image.className = "album__thumb";
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = thumbPathFor(item.foto);
    image.addEventListener("error", () => {
      if (image.dataset.fallback === "1") return;
      const current = button.dataset.photo;
      if (!current) return;
      image.dataset.fallback = "1";
      image.src = current;
    });

    button.appendChild(image);
    return button;
  }

  function updateAlbumItem(button, item) {
    button.dataset.day = String(item.dia);
    button.dataset.photo = item.foto;
    button.setAttribute("aria-label", `Ver foto del día ${item.dia}`);
    const image = button.querySelector("img");
    if (image) {
      image.dataset.fallback = "";
      image.src = thumbPathFor(item.foto);
    }
  }

  function updateAlbumPhotoButton(item) {
    if (!albumPhotoBtn) return;
    const canReveal = Boolean(
      item && item.tipo === "carta" && albumState && !albumState.letterRevealed
    );
    albumPhotoBtn.disabled = !canReveal;
    albumPhotoBtn.classList.toggle("is-active", canReveal);
    if (canReveal) {
      albumPhotoBtn.setAttribute(
        "aria-label",
        `Foto del día ${item.dia}: pulsa para leer la carta`
      );
    } else if (item) {
      albumPhotoBtn.setAttribute("aria-label", `Foto del día ${item.dia}`);
    } else {
      albumPhotoBtn.setAttribute("aria-label", "Foto principal");
    }
  }

  function renderAlbum(item) {
    modalMedia.hidden = true;
    modalContent.hidden = true;
    album.hidden = false;
    modalCard.classList.add("is-album");
    modal.setAttribute("aria-labelledby", "albumDay");

    albumTitle.textContent = item.galeriaTitulo || "Nuestros 31 días";
    albumState = { selectedDay: item.dia, letterRevealed: false };

    const others = DATA.dias.filter((dayItem) => dayItem.dia !== item.dia);
    albumLeft.replaceChildren(...others.slice(0, 15).map(createAlbumItem));
    albumRight.replaceChildren(...others.slice(15, 30).map(createAlbumItem));

    updateAlbumHeader(item);
    setAlbumPhoto(item.foto, `Foto del día ${item.dia}`);

    albumText.replaceChildren();
    albumText.classList.remove("is-letter");
    albumText.hidden = true;
    albumHint.hidden = false;
    albumHint.textContent = "Pulsa la foto para leer la carta";
    updateAlbumPhotoButton(item);
    albumCenter.scrollTop = 0;
  }

  function resetAlbum() {
    albumState = null;
    album.hidden = true;
    modalCard.classList.remove("is-album");
    modalMedia.hidden = false;
    modalContent.hidden = false;
    modal.setAttribute("aria-labelledby", "modalDay");

    albumLeft.replaceChildren();
    albumRight.replaceChildren();
    albumText.replaceChildren();
    albumText.classList.remove("is-letter");
    albumText.hidden = true;
    albumHint.hidden = false;
    albumPhoto.removeAttribute("src");
    albumPhoto.alt = "";
    albumPhoto.classList.remove("is-loaded");
    albumPhotoBlur.style.backgroundImage = "";
    updateAlbumPhotoButton(null);
  }

  function revealLetter() {
    if (!albumState || albumState.letterRevealed) return;
    const item = albumDataFor(albumState.selectedDay);
    if (!item || item.tipo !== "carta") return;
    albumState.letterRevealed = true;
    renderContent(albumText, item);
    albumText.hidden = false;
    albumHint.hidden = true;
    updateAlbumPhotoButton(item);
    albumText.focus({ preventScroll: true });
  }

  function selectAlbumDay(day) {
    if (!albumState || day === albumState.selectedDay) return;
    const nextItem = albumDataFor(day);
    const previousItem = albumDataFor(albumState.selectedDay);
    if (!nextItem || !previousItem) return;

    const slot = album.querySelector(`.album__side .album__item[data-day="${day}"]`);
    if (slot) updateAlbumItem(slot, previousItem);

    albumState.selectedDay = day;
    albumState.letterRevealed = nextItem.tipo === "carta";

    updateAlbumHeader(nextItem);
    setAlbumPhoto(nextItem.foto, `Foto del día ${nextItem.dia}`);
    renderContent(albumText, nextItem);
    albumText.hidden = false;
    albumHint.hidden = true;
    updateAlbumPhotoButton(nextItem);
    albumCenter.scrollTop = 0;
  }

  function openStandardModal(item) {
    resetAlbum();
    setModalPhoto(item.foto, `Foto del día ${item.dia}`);
    modalDay.textContent = `Día ${item.dia} · ${item.tipo === "poema" ? "Poema" : "Frase"}`;
    modalContent.classList.remove("is-letter");
    renderContent(modalText, item);
    modalContent.scrollTop = 0;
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

    if (isLetter) {
      renderAlbum(item);
    } else {
      openStandardModal(item);
    }

    markSeen(item.dia);
    updateModalNav();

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
      modalText.replaceChildren();
      modalContent.classList.remove("is-letter");
      resetAlbum();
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
    const prevDisabled = findUnlockedIndex(-1) === -1;
    const nextDisabled = findUnlockedIndex(1) === -1;
    [prevBtn, albumPrevBtn].forEach((button) => {
      if (button) button.disabled = prevDisabled;
    });
    [nextBtn, albumNextBtn].forEach((button) => {
      if (button) button.disabled = nextDisabled;
    });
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

  if (album) {
    album.addEventListener("click", (event) => {
      const button = event.target.closest(".album__side .album__item");
      if (!button || !album.contains(button)) return;
      selectAlbumDay(Number(button.dataset.day));
    });
  }

  if (albumPhotoBtn) {
    albumPhotoBtn.addEventListener("click", () => {
      if (!albumState) return;
      const item = albumDataFor(albumState.selectedDay);
      if (item && item.tipo === "carta" && !albumState.letterRevealed) revealLetter();
    });
  }

  prevBtn.addEventListener("click", () => navigateModal(-1));
  nextBtn.addEventListener("click", () => navigateModal(1));
  if (albumPrevBtn) albumPrevBtn.addEventListener("click", () => navigateModal(-1));
  if (albumNextBtn) albumNextBtn.addEventListener("click", () => navigateModal(1));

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
      const focusable = Array.from(
        modal.querySelectorAll(
          'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);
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
