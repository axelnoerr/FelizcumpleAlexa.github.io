const $ = id => document.getElementById(id);
const set = (id, value) => { $(id).textContent = value || ""; };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const audio = $("audio");
const tunes = CONFIG.playlist.filter(track => track.src);
let current = 0, started = false;
Object.entries(CONFIG.welcome).forEach(([key, value]) => set("welcome-"+key, value));
set("birthday-title", CONFIG.garden.title);
set("birthday-message", CONFIG.garden.message);
set("letter-title", CONFIG.letter.title);
set("letter-message", CONFIG.letter.message);
set("letter-signature", CONFIG.letter.signature);
set("end-note", CONFIG.ending);
document.title = CONFIG.garden.title || "Feliz cumpleaños";

function selectTrack(index, autoplay = false) {
  if (!tunes.length) return;
  current = (index + tunes.length) % tunes.length;
  const track = tunes[current];
  audio.src = track.src;
  set("track-title", track.title);
  set("track-artist", track.artist);
  $("seek").value = 0;
  if (autoplay) playSong();
}
function playSong() {
  audio.play().catch(() => set("music-status", "Pulsa ▶ para escuchar"));
}
function syncPlayer() {
  const playing = !audio.paused && !audio.ended;
  $("record").classList.toggle("playing", playing);
  set("play", playing ? "Ⅱ" : "▶");
  $("play").setAttribute("aria-label", playing ? "Pausar" : "Reproducir");
  set("music-status", playing ? "Está sonando" : "En pausa");
}
if (tunes.length) {
  selectTrack(0);
  $("play").addEventListener("click", () => audio.paused ? playSong() : audio.pause());
  $("prev").addEventListener("click", () => selectTrack(current - 1, true));
  $("next").addEventListener("click", () => selectTrack(current + 1, true));
  audio.addEventListener("play", syncPlayer);
  audio.addEventListener("pause", syncPlayer);
  audio.addEventListener("ended", () => selectTrack(current + 1, true));
  audio.addEventListener("error", () => set("music-status", "No se pudo cargar el audio"));
  audio.addEventListener("timeupdate", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) $("seek").value = 100 * audio.currentTime / audio.duration;
  });
  $("seek").addEventListener("input", () => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number($("seek").value) / 100 * audio.duration;
  });
}

function openFlowers() {
  if (started) return;
  started = true;
  $("start").disabled = true;
  // Se reproduce dentro del gesto de clic para cumplir las políticas del navegador.
  if (tunes.length) playSong();
  $("transition").classList.add("active");
  setTimeout(() => {
    $("welcome").hidden = true;
    $("experience").hidden = false;
    document.body.classList.add("opened");
    $("flowers-frame").src = "rosas.html";
    $("music-player").hidden = !tunes.length;
    $("transition").classList.remove("active");
    $("birthday-title").focus({preventScroll:true});
    if (!reduced) {
      const message = $("birthday-message");
      const letters = Array.from(CONFIG.garden.message || "");
      message.setAttribute("aria-label", letters.join(""));
      message.textContent = "";
      let i = 0;
      function type() {
        message.textContent = letters.slice(0, ++i).join("");
        if (i < letters.length) setTimeout(type, Math.max(12, Math.min(42, 2600 / letters.length)));
      }
      if (letters.length) type();
    }
  }, reduced ? 0 : 1150);
}
for (let i=0;i<32;i++) {
  const star = document.createElement("i");
  star.style.cssText = `--x:${Math.random()*100}%;--y:${Math.random()*100}%;--s:${1+Math.random()*2}px;--duration:${1.5+Math.random()*3}s;--delay:${-Math.random()*4}s`;
  $("sparkles").append(star);
}
for (let i=0;i<13;i++) {
  const petal = document.createElement("span");
  petal.className = "petal";
  petal.style.cssText = `--x:${Math.random()*100}%;--s:${5+Math.random()*6}px;--duration:${9+Math.random()*8}s;--delay:${-Math.random()*15}s;--drift:${Math.random()*130-65}px`;
  $("sparkles").append(petal);
}
$("open-letter").addEventListener("click", () => {
  $("envelope").classList.add("open");
  $("open-letter").disabled = true;
  setTimeout(() => {
    $("letter-dialog").showModal();
    $("open-letter").disabled = false;
  }, reduced ? 0 : 550);
});
$("close-letter").addEventListener("click", () => $("letter-dialog").close());
$("letter-dialog").addEventListener("click", e => {
  if (e.target === $("letter-dialog")) {
    const rect = e.target.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) e.target.close();
  }
});
$("letter-dialog").addEventListener("close", () => {
  $("envelope").classList.remove("open");
  $("open-letter").focus();
});

function celebrate() {
  if (reduced) return;
  const colors = ["#f5b8d0","#c4a1ff","#ebcb80","#fff4e6","#8bcdbd"];
  $("confetti").replaceChildren();
  for (let i=0;i<95;i++) {
    const piece = document.createElement("i");
    piece.style.cssText = `--x:${Math.random()*100}%;--color:${colors[i%colors.length]};--t:${2+Math.random()*2}s;--d:${Math.random()*.8}s;--drift:${Math.random()*260-130}px`;
    $("confetti").append(piece);
  }
  setTimeout(() => $("confetti").replaceChildren(), 5100);
}
$("blow").addEventListener("click", () => {
  $("cake").classList.add("out");
  $("blow").disabled = true;
  $("blow").textContent = "¡Deseo pedido!";
  set("wish-message", CONFIG.wish);
  $("wish-message").hidden = false;
  $("relight").hidden = false;
  $("relight").focus();
  celebrate();
});
$("relight").addEventListener("click", () => {
  $("cake").classList.remove("out");
  $("blow").disabled = false;
  $("blow").textContent = "Apagar velitas";
  $("wish-message").hidden = true;
  $("relight").hidden = true;
  $("blow").focus();
});
if (CONFIG.photos.length) {
  $("gallery").hidden = false;
  CONFIG.photos.forEach(photo => {
    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.alt || "Recuerdo";
    img.loading = "lazy";
    $("gallery-grid").append(img);
  });
}

// Rakko: cambia a su imagen feliz al ofrecerle un postre.
let rakkoDesserts = 0;
let rakkoAnimationTimer;
$("feed-rakko").addEventListener("click", () => {
  rakkoDesserts++;
  const image = $("rakko-image");
  image.src = "assets/images/rakko-feliz.png";
  image.alt = "Rakko disfrutando su postre";
  set("rakko-feedback", rakkoDesserts === 1 ? "¡Rakko recibió un postre!" : `¡Rakko recibió ${rakkoDesserts} postres!`);
  $("feed-rakko").textContent = "Darle otro postre 🍰";
  if (reduced) return;
  clearTimeout(rakkoAnimationTimer);
  image.classList.remove("happy");
  void image.offsetWidth;
  image.classList.add("happy");
  $("rakko-treats").replaceChildren();
  const treats = ["🍰", "🍓", "♡", "✧", "🧁"];
  for (let i = 0; i < 15; i++) {
    const treat = document.createElement("span");
    treat.textContent = treats[i % treats.length];
    const angle = i * Math.PI * 2 / 15;
    const distance = 75 + Math.random() * 65;
    treat.style.setProperty("--dx", Math.cos(angle) * distance + "px");
    treat.style.setProperty("--dy", (Math.sin(angle) * distance - 50) + "px");
    treat.style.setProperty("--spin", (Math.random() * 90 - 45) + "deg");
    $("rakko-treats").append(treat);
  }
  rakkoAnimationTimer = setTimeout(() => $("rakko-treats").replaceChildren(), 1500);
});
