(() => {
  "use strict";

  // Guardado local de checks: funciona en el navegador de cada dispositivo.
  const CHECKS_KEY = "mapaAmorIA_checks_v1";
  const NOTES_KEY = "mapaAmorIA_notes_v1";
  const safeRead = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch (_) { return fallback; }
  };
  const safeWrite = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch (_) { /* La página sigue funcionando aunque el almacenamiento esté bloqueado. */ }
  };

  const checks = safeRead(CHECKS_KEY, {});
  document.querySelectorAll('input[type="checkbox"][data-id]').forEach(input => {
    input.checked = Boolean(checks[input.dataset.id]);
    input.addEventListener("change", () => {
      checks[input.dataset.id] = input.checked;
      safeWrite(CHECKS_KEY, checks);
    });
  });

  // Notas personales.
  const titleInput = document.getElementById("noteTitle");
  const bodyInput = document.getElementById("noteBody");
  const addButton = document.getElementById("addNote");
  const notesList = document.getElementById("notesList");
  let notes = safeRead(NOTES_KEY, []);

  function renderNotes() {
    if (!notesList) return;
    notesList.replaceChildren();
    notes.forEach((note, index) => {
      const card = document.createElement("article");
      card.className = "note";
      const heading = document.createElement("h3");
      heading.textContent = note.title;
      const paragraph = document.createElement("p");
      paragraph.textContent = note.body;
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Eliminar nota";
      remove.addEventListener("click", () => {
        notes.splice(index, 1);
        safeWrite(NOTES_KEY, notes);
        renderNotes();
      });
      card.append(heading, paragraph, remove);
      notesList.append(card);
    });
  }
  if (addButton && titleInput && bodyInput) {
    addButton.addEventListener("click", () => {
      const title = titleInput.value.trim();
      const body = bodyInput.value.trim();
      if (!title) {
        titleInput.focus();
        titleInput.setCustomValidity("Escribe primero un título o una idea.");
        titleInput.reportValidity();
        titleInput.setCustomValidity("");
        return;
      }
      notes.unshift({title, body});
      safeWrite(NOTES_KEY, notes);
      titleInput.value = "";
      bodyInput.value = "";
      renderNotes();
    });
  }
  renderNotes();

  // Barra de progreso de lectura.
  const progress = document.getElementById("scrollProgress");
  const updateProgress = () => {
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = percent + "%";
  };
  window.addEventListener("scroll", updateProgress, {passive:true});
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Lluvia ligera de girasoles y pétalos. No oculta ni bloquea el contenido.
  const rain = document.getElementById("flowerRain");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (rain && !reducedMotion) {
    const symbols = ["🌻", "🌼", "✿", "🌻"];
    const makeFlower = () => {
      const flower = document.createElement("span");
      flower.className = "falling-flower";
      flower.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      flower.style.left = Math.random() * 100 + "vw";
      flower.style.fontSize = (16 + Math.random() * 16) + "px";
      flower.style.animationDuration = (10 + Math.random() * 9) + "s";
      flower.style.setProperty("--drift", (Math.random() * 150 - 75) + "px");
      rain.appendChild(flower);
      window.setTimeout(() => flower.remove(), 20000);
    };
    for (let i = 0; i < 7; i++) window.setTimeout(makeFlower, i * 700);
    window.setInterval(makeFlower, 1500);
  }
})();