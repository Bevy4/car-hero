const stage = document.getElementById("stage");
const RATE = 0.75;
const dayRoad = document.getElementById("day-road");
const nightRoad = document.getElementById("night-road");
const portraitLayout = window.matchMedia("(max-width: 700px) and (orientation: portrait)");
const mobilePortrait = portraitLayout.matches;

function assignMediaSrc(el) {
  if (!el || el.getAttribute("src") || !el.dataset.src) return;
  el.src = el.dataset.src;
}

function hydrateMedia(root, skip) {
  if (!root) return;
  root.querySelectorAll("img[data-src], video[data-src]").forEach((el) => {
    if (skip && skip(el)) return;
    assignMediaSrc(el);
  });
}

function hydrateDesktopMedia() {
  if (portraitLayout.matches || !stage) return;
  hydrateMedia(stage, (el) => {
    return el.classList.contains("project-exp-sheet")
      || el.classList.contains("entry-intro-video")
      || !!el.closest(".mobile-only");
  });
  if (typeof tightenStickerMask === "function") tightenStickerMask(desktopSticker);
}

function hydrateMobileScene() {
  if (!portraitLayout.matches || !stage) return;
  stage.querySelectorAll("img.mobile-only[data-src], .mobile-only img[data-src]").forEach((el) => {
    if (el.closest(".mobile-contact")) return;
    assignMediaSrc(el);
  });
}

let desktopSceneStarted = false;

function startDesktopScene() {
  if (desktopSceneStarted || portraitLayout.matches) return;
  desktopSceneStarted = true;
  hydrateDesktopMedia();
  startVisibleRoad();
}

function reloadOnLayoutSwitch() {
  if (portraitLayout.matches !== mobilePortrait) location.reload();
}

if (typeof portraitLayout.addEventListener === "function") {
  portraitLayout.addEventListener("change", reloadOnLayoutSwitch);
} else {
  portraitLayout.addListener(reloadOnLayoutSwitch);
}
window.addEventListener("resize", reloadOnLayoutSwitch);
window.addEventListener("orientationchange", reloadOnLayoutSwitch);

let playChain = Promise.resolve();

function lockPlayback(video) {
  const applyRate = () => {
    video.playbackRate = RATE;
  };
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  applyRate();
  video.addEventListener("load", applyRate);
  video.addEventListener("loadedmetadata", applyRate);
  video.addEventListener("play", applyRate);
  const start = () => {
    if (document.hidden) return;
    playChain = playChain.then(() => {
      applyRate();
      return video.play().then(applyRate).catch(() => {});
    });
  };
  if (video.readyState >= 2) start();
  else video.addEventListener("canplay", start, { once: true });
}

const roadPlayPending = new WeakSet();
let roadGestureArmed = false;

function activeRoad() {
  if (!stage) return null;
  return stage.classList.contains("night") ? nightRoad : dayRoad;
}

function primeRoad(video) {
  video.autoplay = true;
  video.loop = true;
  video.playsInline = true;
  video.controls = false;
  video.defaultMuted = true;
  video.muted = true;
  video.setAttribute("autoplay", "");
  video.setAttribute("loop", "");
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.removeAttribute("controls");
  video.removeAttribute("poster");
}

function attachRoadSource(video) {
  if (!video || video.getAttribute("src") || !video.dataset.src) return;
  video.preload = "auto";
  video.src = video.dataset.src;
}

function startRoad(video) {
  if (!video) return;
  attachRoadSource(video);
  lockPlayback(video);
}

function startNightRoad() {
  if (!nightRoad) return;
  if (mobilePortrait) bindRoad(nightRoad);
  else startRoad(nightRoad);
}

let nightRoadArmed = false;

function armNightRoad(immediate) {
  if (nightRoadArmed) {
    if (immediate) startNightRoad();
    return;
  }
  nightRoadArmed = true;
  const run = () => {
    const intro = document.getElementById("entry-intro");
    if (intro) {
      const watcher = new MutationObserver(() => {
        if (intro.isConnected) return;
        watcher.disconnect();
        startNightRoad();
      });
      watcher.observe(document.body, { childList: true });
      return;
    }
    startNightRoad();
  };
  if (immediate) {
    run();
    return;
  }
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 1800 });
  } else {
    window.setTimeout(run, 700);
  }
}

function startVisibleRoad() {
  startRoad(dayRoad);
  if (stage && stage.classList.contains("night")) armNightRoad(true);
  else if (dayRoad && dayRoad.readyState >= 2) armNightRoad(false);
  else if (dayRoad) dayRoad.addEventListener("canplay", () => armNightRoad(false), { once: true });
  else armNightRoad(false);
}

function armRoadGesture() {
  if (roadGestureArmed) return;
  roadGestureArmed = true;
  const resume = () => {
    [dayRoad, nightRoad].forEach((video) => {
      if (!video || !video.getAttribute("src")) return;
      video.muted = true;
      video.playsInline = true;
      playRoad(video);
    });
  };
  window.addEventListener("pointerdown", resume, { once: true, passive: true });
  window.addEventListener("touchstart", resume, { once: true, passive: true });
}

function playRoad(video) {
  if (!video || roadPlayPending.has(video) || document.hidden) return;
  primeRoad(video);
  attachRoadSource(video);
  video.muted = true;
  video.playsInline = true;
  if (!video.paused) return;
  roadPlayPending.add(video);
  let pending;
  try {
    pending = video.play();
  } catch (error) {
    roadPlayPending.delete(video);
    armRoadGesture();
    return;
  }
  if (!pending || typeof pending.then !== "function") {
    roadPlayPending.delete(video);
    return;
  }
  pending.then(() => {
    roadPlayPending.delete(video);
  }).catch(() => {
    roadPlayPending.delete(video);
    armRoadGesture();
  });
}

function bindRoad(video) {
  if (!video) return;
  primeRoad(video);
  attachRoadSource(video);
  const tryPlay = () => {
    if (document.hidden) return;
    playRoad(video);
  };
  video.addEventListener("loadedmetadata", tryPlay);
  video.addEventListener("canplay", tryPlay);
  video.addEventListener("pause", () => {
    if (document.hidden) return;
    tryPlay();
  });
  tryPlay();
}

function keepMobileRoadsPlaying() {
  if (!mobilePortrait || !stage || document.hidden) return;
  playRoad(dayRoad);
  if (nightRoad && (nightRoad.getAttribute("src") || stage.classList.contains("night"))) {
    if (stage.classList.contains("night")) armNightRoad(true);
    playRoad(nightRoad);
  }
}

if (mobilePortrait) {
  hydrateMobileScene();
  bindRoad(dayRoad);
  if (stage && stage.classList.contains("night")) armNightRoad(true);
  else if (dayRoad) dayRoad.addEventListener("canplay", () => armNightRoad(false), { once: true });
  keepMobileRoadsPlaying();
} else {
  const introVideo = document.querySelector(".entry-intro-video");
  if (!introVideo) startDesktopScene();
  else {
    if (!introVideo.paused && introVideo.readyState >= 2) startDesktopScene();
    else {
      introVideo.addEventListener("playing", startDesktopScene, { once: true });
      introVideo.addEventListener("error", startDesktopScene, { once: true });
    }
    window.setTimeout(startDesktopScene, 1800);
  }
}

function fitCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function paintMirrors() {
  document.querySelectorAll(".mirror-canvas").forEach((canvas) => {
    const video = canvas.dataset.group === "night" ? nightRoad : dayRoad;
    if (!video || video.readyState < 2) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return;
    fitCanvas(canvas);
    const ctx = canvas.getContext("2d");
    const sw = vw * 0.26;
    const sh = vh * 0.5;
    const sx = canvas.dataset.side === "left" ? vw - sw - vw * 0.02 : vw * 0.02;
    const sy = vh * 0.3;
    ctx.globalAlpha = 1;
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  });
  requestAnimationFrame(paintMirrors);
}

if (!mobilePortrait) requestAnimationFrame(paintMirrors);

const pausedByHide = new WeakSet();

function sceneVideos() {
  return [dayRoad, nightRoad, document.querySelector(".entry-intro-video")].filter((video) => video && video.isConnected);
}

function pauseVideosForHide() {
  sceneVideos().forEach((video) => {
    if (video.ended || video.paused) return;
    pausedByHide.add(video);
    try {
      video.pause();
    } catch (error) {}
  });
}

function resumeVideosAfterHide() {
  [dayRoad, nightRoad].forEach((video) => {
    if (!video || !video.getAttribute("src") || video.ended) return;
    pausedByHide.delete(video);
    if (mobilePortrait) playRoad(video);
    else {
      video.muted = true;
      video.playsInline = true;
      const pending = video.play();
      if (pending && typeof pending.catch === "function") pending.catch(() => {});
    }
  });
}

function handleVideoVisibility() {
  if (document.hidden) pauseVideosForHide();
  else resumeVideosAfterHide();
}

document.addEventListener("visibilitychange", handleVideoVisibility);
window.addEventListener("pageshow", () => {
  if (!document.hidden) resumeVideosAfterHide();
});

function bindToggle(hit, className) {
  if (!hit || !stage) return;
  const toggle = () => {
    const on = stage.classList.toggle(className);
    hit.setAttribute("aria-pressed", String(on));
  };
  hit.addEventListener("click", () => {
    toggle();
    if (stage && stage.classList.contains("night")) armNightRoad(true);
  });
  hit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
      if (stage && stage.classList.contains("night")) armNightRoad(true);
    }
  });
}

function flashButton(glow) {
  glow.classList.add("pressed");
  window.setTimeout(() => glow.classList.remove("pressed"), 160);
}

function bindPress(hit, glow, onPress) {
  if (!hit || !glow) return;
  let lastPress = 0;
  const activate = () => {
    const now = performance.now();
    if (now - lastPress < 280) return;
    lastPress = now;
    onPress();
    flashButton(glow);
  };
  hit.addEventListener("pointerenter", () => glow.classList.add("hot"));
  hit.addEventListener("pointerleave", () => glow.classList.remove("hot"));
  hit.addEventListener("click", activate);
  hit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });
}

const playHit = document.querySelector(".hit-play");
const playGlow = document.querySelector(".btn-play");
const skipGlow = document.querySelector(".btn-skip");

function clearClickFocus(hit) {
  hit.addEventListener("mouseup", (event) => {
    event.currentTarget.blur();
  });
}

document.querySelectorAll(".hit").forEach(clearClickFocus);

document.querySelectorAll(".mobile-visor-hit, .mobile-id-hit, .mobile-phone-hit, .mobile-projects-hit, .mobile-menu-profile, .mobile-menu-projects, .mobile-menu-contact, .project-hit, .projects-modal-close, .sticker-peel-mobile .hit-sticker").forEach((button) => {
  const releasePress = () => button.blur();
  button.addEventListener("pointerup", releasePress);
  button.addEventListener("pointercancel", releasePress);
});

bindToggle(document.querySelector(".hit-visor"), "night");

const mobileVisorHit = document.querySelector(".mobile-visor-hit");
if (mobileVisorHit && stage) {
  mobileVisorHit.addEventListener("click", () => {
    const on = stage.classList.toggle("night");
    mobileVisorHit.setAttribute("aria-pressed", String(on));
    if (on) armNightRoad(true);
    keepMobileRoadsPlaying();
  });
}

const mobileMenuProfile = document.querySelector(".mobile-menu-profile");
const mobileMenuProjects = document.querySelector(".mobile-menu-projects");
const mobileProjectsHit = document.querySelector(".mobile-projects-hit");
const mobileMenuContact = document.querySelector(".mobile-menu-contact");
const mobileContact = document.querySelector(".mobile-contact");
const mobileContactBackdrop = mobileContact ? mobileContact.querySelector(".mobile-contact-backdrop") : null;

function setMobileContactActive(on) {
  if (stage) stage.classList.toggle("mobile-contact-open", on);
  if (mobileMenuContact) mobileMenuContact.setAttribute("aria-pressed", String(on));
}

function openMobileContact() {
  if (!mobileContact || mobileContact.classList.contains("is-open")) return;
  hydrateMedia(mobileContact);
  mobileContact.classList.add("is-open");
  mobileContact.setAttribute("aria-hidden", "false");
  setMobileContactActive(true);
}

function closeMobileContact() {
  if (!mobileContact || !mobileContact.classList.contains("is-open")) return;
  mobileContact.classList.remove("is-open");
  mobileContact.setAttribute("aria-hidden", "true");
  setMobileContactActive(false);
}

function toggleMobileContact() {
  if (!mobileContact) return;
  if (mobileContact.classList.contains("is-open")) closeMobileContact();
  else openMobileContact();
}

if (mobileMenuProfile) {
  mobileMenuProfile.addEventListener("click", (event) => {
    event.stopPropagation();
    closeMobileContact();
    openIdModal();
  });
}

if (mobileMenuContact) {
  mobileMenuContact.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleMobileContact();
  });
}

const projectsModal = document.getElementById("projects-modal");
const projectsClose = projectsModal ? projectsModal.querySelector(".projects-modal-close") : null;
const projectExp = projectsModal ? projectsModal.querySelector(".project-exp") : null;

function unloadProjectSheets() {
  document.querySelectorAll(".project-exp-sheet").forEach((img) => {
    img.removeAttribute("src");
  });
}

function showProjectSheet(id) {
  document.querySelectorAll(".project-exp-sheet").forEach((img) => {
    const active = img.classList.contains("project-exp-" + id);
    if (active && img.dataset.src) img.src = img.dataset.src;
    else img.removeAttribute("src");
  });
}

function openProjects() {
  if (!projectsModal) return;
  hydrateMedia(projectsModal, (el) => {
    return el.classList.contains("project-exp-sheet") || !!el.closest(".mac-case");
  });
  closeMobileContact();
  if (window.macAca) window.macAca.close();
  projectsModal.classList.remove("is-expanded");
  delete projectsModal.dataset.project;
  unloadProjectSheets();
  if (projectExp) projectExp.scrollTop = 0;
  projectsModal.scrollTop = 0;
  revealModal(projectsModal);
  if (projectsClose) projectsClose.focus();
}

function openProject(id) {
  if (!projectsModal || !id) return;
  closeMobileContact();
  projectsModal.dataset.project = id;
  showProjectSheet(id);
  if (projectExp) projectExp.scrollTop = 0;
  projectsModal.scrollTop = 0;
  projectsModal.classList.add("is-expanded");
  revealModal(projectsModal);
  if (window.macAca) {
    if (id === "aca") window.macAca.open();
    else window.macAca.close();
  }
}

function closeProjectSheet() {
  if (!projectsModal) return;
  if (window.macAca) window.macAca.close();
  projectsModal.classList.remove("is-expanded");
  delete projectsModal.dataset.project;
  unloadProjectSheets();
}

function closeProjects() {
  if (!projectsModal) return;
  if (projectsModal.classList.contains("is-expanded")) {
    closeProjectSheet();
    return;
  }
  concealModal(projectsModal);
  delete projectsModal.dataset.project;
}

if (mobileMenuProjects) {
  mobileMenuProjects.addEventListener("click", (event) => {
    event.stopPropagation();
    closeMobileContact();
    openProjects();
  });
}

if (mobileProjectsHit) {
  mobileProjectsHit.addEventListener("click", openProjects);
}

if (projectsModal) {
  projectsModal.querySelectorAll(".project-hit").forEach((hit) => {
    const openThis = (event) => {
      event.preventDefault();
      event.stopPropagation();
      openProject(hit.dataset.project);
    };
    hit.addEventListener("click", openThis);
    hit.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      openThis(event);
    });
  });
}

if (projectsClose) {
  projectsClose.addEventListener("click", closeProjects);
}

if (mobileContactBackdrop) {
  mobileContactBackdrop.addEventListener("click", closeMobileContact);
}

const gloveHit = document.querySelector(".hit-glove");
const gloveModal = document.getElementById("glove-modal");
const gloveClose = gloveModal ? gloveModal.querySelector(".glove-modal-close") : null;
const glovePaper = gloveModal ? gloveModal.querySelector(".glove-paper") : null;
const gloveNote = document.getElementById("glove-note");

let gloveOpenTimer = null;

const crinkleAudio = document.createElement("audio");
crinkleAudio.preload = "none";
crinkleAudio.src = "sound/crinkle-paper.MP3";
crinkleAudio.hidden = true;
document.body.appendChild(crinkleAudio);

function playCrinkle() {
  try {
    crinkleAudio.pause();
    crinkleAudio.currentTime = 0;
    const pending = crinkleAudio.play();
    if (pending && typeof pending.catch === "function") pending.catch(() => {});
  } catch (error) {}
}

function gloveNoteIsOpen() {
  return !!(gloveNote && !gloveNote.hidden);
}

function closeGloveNote(restoreFocus) {
  if (!gloveNoteIsOpen()) return;
  gloveNote.hidden = true;
  gloveNote.classList.remove("is-shown");
  if (gloveModal) gloveModal.classList.remove("is-note");
  try {
    crinkleAudio.pause();
  } catch (error) {}
  if (restoreFocus && glovePaper) glovePaper.focus();
}

function openGloveNote() {
  if (!gloveNote || gloveNoteIsOpen()) return;
  playCrinkle();
  if (gloveModal) gloveModal.classList.add("is-note");
  gloveNote.hidden = false;
  window.requestAnimationFrame(() => {
    if (!gloveNote || gloveNote.hidden) return;
    gloveNote.classList.add("is-shown");
  });
  const noteClose = gloveNote.querySelector(".glove-note-close");
  if (noteClose) noteClose.focus();
}

function markModalOpened(modal) {
  modal.dataset.openedAt = String(performance.now());
}

function modalJustOpened(modal) {
  return performance.now() - Number(modal.dataset.openedAt || 0) < 450;
}

function revealModal(modal) {
  if (!modal || (modal.classList.contains("is-open") && modal.classList.contains("is-shown"))) return;
  markModalOpened(modal);
  modal.setAttribute("aria-modal", "true");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  window.requestAnimationFrame(() => {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.add("is-shown");
  });
}

function concealModal(modal) {
  if (!modal) return;
  modal.classList.remove("is-open", "is-shown");
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("aria-modal", "false");
}

function openGloveModal() {
  hydrateMedia(gloveModal);
  revealModal(gloveModal);
}

function closeGloveModal() {
  if (gloveOpenTimer !== null) {
    window.clearTimeout(gloveOpenTimer);
    gloveOpenTimer = null;
  }
  if (gloveNote) {
    gloveNote.hidden = true;
    gloveNote.classList.remove("is-shown");
  }
  if (gloveModal) gloveModal.classList.remove("is-note");
  try {
    crinkleAudio.pause();
  } catch (error) {}
  if (stage) stage.classList.remove("glove-open");
  concealModal(gloveModal);
}

function openGlove() {
  if (!stage || !gloveModal) return;
  if (gloveOpenTimer !== null || stage.classList.contains("glove-open") || gloveModal.classList.contains("is-open")) return;
  stage.classList.add("glove-open");
  gloveOpenTimer = window.setTimeout(() => {
    gloveOpenTimer = null;
    openGloveModal();
  }, 400);
}

if (gloveHit) {
  gloveHit.addEventListener("click", openGlove);
  gloveHit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openGlove();
    }
  });
}

if (gloveClose) {
  gloveClose.addEventListener("click", (event) => {
    event.stopPropagation();
    closeGloveModal();
  });
}

if (glovePaper) {
  glovePaper.addEventListener("click", (event) => {
    event.stopPropagation();
    openGloveNote();
  });
}

if (gloveNote) {
  gloveNote.addEventListener("click", (event) => {
    event.stopPropagation();
    if (event.target.closest(".glove-note-sheet")) return;
    closeGloveNote(true);
  });
}

if (gloveModal) {
  gloveModal.addEventListener("click", (event) => {
    if (modalJustOpened(gloveModal)) return;
    if (event.target.closest(".glove-note")) return;
    if (event.target.closest(".glove-view")) return;
    closeGloveModal();
  });
}

const tracks = [
  "music/01_Mercado.MP3",
  "music/02_Tariro.MP3",
  "music/03_Boardwalk.MP3",
  "music/04_Adore.MP3",
  "music/05_Aventure.MP3",
];

const radio = document.createElement("audio");
radio.preload = "none";
radio.setAttribute("preload", "none");
radio.hidden = true;
document.body.appendChild(radio);

const onOffAudio = document.createElement("audio");
onOffAudio.preload = "none";
onOffAudio.src = "sound/On-Off-Sound.MP3";
onOffAudio.hidden = true;
document.body.appendChild(onOffAudio);

let trackIndex = 0;
let radioOn = false;
let introActive = false;
let introTimer = null;
let musicHasPlayed = false;

function stopIntro() {
  introActive = false;
  if (introTimer !== null) {
    window.clearTimeout(introTimer);
    introTimer = null;
  }
  onOffAudio.onended = null;
  onOffAudio.removeEventListener("loadedmetadata", armIntroFallback);
  onOffAudio.pause();
  try {
    onOffAudio.currentTime = 0;
  } catch (error) {}
}

function armIntroFallback() {
  if (!introActive) return;
  const duration = Number.isFinite(onOffAudio.duration) ? onOffAudio.duration : 8;
  const wait = Math.min(8000, Math.max(300, duration * 1000 + 400));
  if (introTimer !== null) window.clearTimeout(introTimer);
  introTimer = window.setTimeout(finishIntro, wait);
}

function loadCurrentTrack() {
  musicHasPlayed = false;
  radio.preload = "none";
  const url = tracks[trackIndex];
  if (radio.getAttribute("src") !== url) radio.src = url;
}

function finishIntro() {
  if (!introActive || !radioOn) return;
  introActive = false;
  if (introTimer !== null) {
    window.clearTimeout(introTimer);
    introTimer = null;
  }
  onOffAudio.onended = null;
  onOffAudio.pause();
  loadCurrentTrack();
  playRadio();
}

function beginIntro() {
  stopIntro();
  setRadioOn(true);
  introActive = true;
  loadCurrentTrack();
  radio.pause();
  try {
    onOffAudio.currentTime = 0;
  } catch (error) {}
  onOffAudio.onended = finishIntro;
  const pending = onOffAudio.play();
  if (pending) pending.catch(() => {});
  introTimer = window.setTimeout(finishIntro, 8000);
  if (onOffAudio.readyState >= 1) armIntroFallback();
  else onOffAudio.addEventListener("loadedmetadata", armIntroFallback, { once: true });
}

function playRadio() {
  const pending = radio.play();
  if (pending) pending.catch(() => {});
}

function resetToStart() {
  try {
    radio.currentTime = 0;
  } catch (error) {
    /* seek is ignored until the new track can be seeked */
  }
}

function cueTrack(index) {
  trackIndex = (index + tracks.length) % tracks.length;
  musicHasPlayed = false;
  const zero = () => resetToStart();
  radio.preload = "none";
  radio.addEventListener("loadedmetadata", zero, { once: true });
  radio.src = tracks[trackIndex];
  if (radio.readyState >= 1) zero();
}

function setRadioOn(on) {
  radioOn = on;
  if (stage) stage.classList.toggle("radio-on", on);
  if (playHit) playHit.setAttribute("aria-pressed", String(on));
  syncSkipAvailability();
}

function turnRadioOff() {
  stopIntro();
  setRadioOn(false);
  radio.pause();
}

function stopRadioOnOverlayOpen() {
  if (!radioOn && !introActive) return;
  turnRadioOff();
}

bindPress(playHit, playGlow, () => {
  if (radioOn) turnRadioOff();
  else beginIntro();
});

const skipHit = document.querySelector(".hit-skip");

function syncSkipAvailability() {
  if (!skipHit) return;
  const available = radioOn === true;
  skipHit.tabIndex = available ? 0 : -1;
  skipHit.setAttribute("aria-disabled", available ? "false" : "true");
  if (!available) {
    if (document.activeElement === skipHit) skipHit.blur();
    if (skipGlow) skipGlow.classList.remove("hot", "pressed");
  }
}

syncSkipAvailability();

bindPress(skipHit, skipGlow, () => {
  if (radioOn !== true) return;
  stopIntro();
  cueTrack(trackIndex + 1);
  playRadio();
});

radio.addEventListener("playing", () => {
  if (!introActive) musicHasPlayed = true;
});

radio.addEventListener("ended", () => {
  if (!radioOn || introActive || !musicHasPlayed) return;
  musicHasPlayed = false;
  cueTrack(trackIndex + 1);
  playRadio();
});

const idHit = document.querySelector(".hit-id");
const idModal = document.getElementById("id-modal");
const idCard = document.getElementById("id-modal-card");
const idFlip = idModal ? idModal.querySelector(".id-flip-zone") : null;
const idClose = idModal ? idModal.querySelector(".id-modal-close") : null;

function openIdModal() {
  if (!idModal || idModal.classList.contains("is-shown")) return;
  hydrateMedia(idModal);
  stopRadioOnOverlayOpen();
  revealModal(idModal);
}

function closeIdModal() {
  if (!idModal) return;
  concealModal(idModal);
  window.setTimeout(() => {
    if (idCard && idModal && !idModal.classList.contains("is-open")) {
      idCard.classList.remove("is-flipped");
    }
  }, 400);
}

if (idHit) {
  idHit.addEventListener("click", openIdModal);
  idHit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openIdModal();
    }
  });
}

const profileTab = document.querySelector(".hit-tab-profile");
if (profileTab) {
  profileTab.addEventListener("click", openIdModal);
  profileTab.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openIdModal();
    }
  });
}

const contactTab = document.querySelector(".hit-tab-contact");
const contactPop = document.getElementById("contact-pop");

function openContactPop() {
  if (!contactPop || contactPop.classList.contains("is-open")) return;
  markModalOpened(contactPop);
  contactPop.classList.add("is-open");
  contactPop.setAttribute("aria-hidden", "false");
  contactPop.setAttribute("aria-modal", "true");
  if (stage) stage.classList.add("contact-open");
}

function closeContactPop() {
  if (!contactPop || !contactPop.classList.contains("is-open")) return;
  contactPop.classList.remove("is-open");
  contactPop.setAttribute("aria-hidden", "true");
  contactPop.setAttribute("aria-modal", "false");
  if (stage) stage.classList.remove("contact-open");
}

function toggleContactPop() {
  if (!contactPop) return;
  if (contactPop.classList.contains("is-open")) closeContactPop();
  else openContactPop();
}

if (contactTab) {
  contactTab.addEventListener("click", toggleContactPop);
  contactTab.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleContactPop();
  });
}

if (contactPop) {
  contactPop.addEventListener("click", (event) => {
    if (modalJustOpened(contactPop)) return;
    if (event.target.closest(".contact-pop-card") || event.target.closest(".contact-pop-link")) return;
    closeContactPop();
  });
}

if (idClose) {
  idClose.addEventListener("click", (event) => {
    event.stopPropagation();
    closeIdModal();
  });
}

if (idModal) {
  idModal.addEventListener("click", (event) => {
    if (modalJustOpened(idModal)) return;
    if (event.target.closest(".id-modal-card") || event.target.closest(".id-flip-zone")) return;
    closeIdModal();
  });
}

const phoneHit = document.querySelector(".hit-phone");
const phoneModal = document.getElementById("phone-modal");
const phoneClose = phoneModal ? phoneModal.querySelector(".phone-modal-close") : null;
const resumeModal = document.getElementById("resume-modal");
const resumeClose = resumeModal ? resumeModal.querySelector(".resume-modal-close") : null;
const resumeDownload = resumeModal ? resumeModal.querySelector(".resume-download") : null;
const resumeApp = phoneModal ? phoneModal.querySelector("[data-app='resume']") : null;
const photosApp = phoneModal ? phoneModal.querySelector("[data-app='photos']") : null;
const phoneFrame = document.getElementById("phone-frame");
const phoneLibrary = document.getElementById("phone-library");
const phoneLibraryScroll = phoneLibrary ? phoneLibrary.querySelector(".phone-library-scroll") : null;
const photoTiles = phoneLibrary ? [...phoneLibrary.querySelectorAll(".phone-photo")] : [];
const photoLightbox = document.getElementById("photo-lightbox");
const photoLightboxImg = photoLightbox ? photoLightbox.querySelector(".photo-lightbox-img") : null;
const photoLightboxClose = photoLightbox ? photoLightbox.querySelector(".photo-lightbox-close") : null;
const photoLightboxPrev = photoLightbox ? photoLightbox.querySelector(".photo-lightbox-prev") : null;
const photoLightboxNext = photoLightbox ? photoLightbox.querySelector(".photo-lightbox-next") : null;
let photoIndex = 0;
let libraryPinToken = 0;

function openPhoneModal() {
  if (!phoneModal || phoneModal.classList.contains("is-shown")) return;
  hydrateMedia(phoneModal, (el) => !!el.closest(".phone-library"));
  stopRadioOnOverlayOpen();
  revealModal(phoneModal);
}

function closePhoneModal() {
  if (!phoneModal) return;
  if (photoLightbox && photoLightbox.classList.contains("is-open")) concealModal(photoLightbox);
  if (resumeModal && resumeModal.classList.contains("is-open")) closeResumeModal();
  if (phoneFrame) phoneFrame.classList.remove("is-photos");
  if (phoneModal) phoneModal.classList.remove("is-photos");
  syncPhoneCloseLabel();
  concealModal(phoneModal);
}

function syncPhoneCloseLabel() {
  if (!phoneClose) return;
  const inLibrary = phoneFrame && phoneFrame.classList.contains("is-photos");
  phoneClose.setAttribute("aria-label", inLibrary ? "Back" : "Close");
}

function pinLibraryToBottom() {
  if (!phoneLibraryScroll || !phoneFrame || !phoneFrame.classList.contains("is-photos")) return;
  phoneLibraryScroll.scrollTop = phoneLibraryScroll.scrollHeight;
}

function openPhoneLibrary() {
  if (!phoneFrame || !phoneLibraryScroll) return;
  hydrateMedia(phoneLibrary);
  phoneFrame.classList.add("is-photos");
  if (phoneModal) phoneModal.classList.add("is-photos");
  syncPhoneCloseLabel();
  const token = ++libraryPinToken;
  const settle = () => {
    if (token !== libraryPinToken) return;
    pinLibraryToBottom();
  };
  settle();
  window.requestAnimationFrame(() => {
    settle();
    window.requestAnimationFrame(settle);
  });
  const images = [...phoneLibraryScroll.querySelectorAll("img")];
  images.forEach((img) => {
    if (img.complete && img.naturalWidth) return;
    const done = () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
      settle();
    };
    img.addEventListener("load", done);
    img.addEventListener("error", done);
  });
  Promise.all(images.map((img) => (typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve()))).then(() => {
    settle();
    window.requestAnimationFrame(settle);
  });
}

function closePhoneLibrary() {
  if (!phoneFrame || !phoneFrame.classList.contains("is-photos")) return;
  libraryPinToken += 1;
  phoneFrame.classList.remove("is-photos");
  if (phoneModal) phoneModal.classList.remove("is-photos");
  syncPhoneCloseLabel();
  if (phoneModal && phoneModal.classList.contains("is-open") && photosApp) {
    photosApp.focus({ preventScroll: true });
  }
}

function renderPhotoLightbox() {
  const tile = photoTiles[photoIndex];
  const source = tile ? tile.querySelector("img") : null;
  if (!photoLightboxImg || !source) return;
  photoLightboxImg.src = source.currentSrc || source.src;
  photoLightboxImg.alt = source.alt || "Photo";
  if (photoLightboxPrev) photoLightboxPrev.disabled = photoIndex <= 0;
  if (photoLightboxNext) photoLightboxNext.disabled = photoIndex >= photoTiles.length - 1;
}

function openPhotoLightbox(index) {
  if (!photoLightbox || index < 0 || index >= photoTiles.length) return;
  if (photoLightbox.classList.contains("is-shown")) return;
  photoIndex = index;
  renderPhotoLightbox();
  revealModal(photoLightbox);
  if (photoLightboxClose) photoLightboxClose.focus({ preventScroll: true });
}

function closePhotoLightbox() {
  if (!photoLightbox || !photoLightbox.classList.contains("is-open")) return;
  const tile = photoTiles[photoIndex];
  concealModal(photoLightbox);
  if (tile && phoneModal && phoneModal.classList.contains("is-open") && phoneFrame && phoneFrame.classList.contains("is-photos")) {
    tile.focus({ preventScroll: true });
  }
}

function stepPhoto(delta) {
  if (!photoLightbox || !photoLightbox.classList.contains("is-open")) return;
  const next = photoIndex + delta;
  if (next < 0 || next >= photoTiles.length) return;
  photoIndex = next;
  renderPhotoLightbox();
}

function openResumeModal() {
  if (!resumeModal || resumeModal.classList.contains("is-shown")) return;
  hydrateMedia(resumeModal);
  revealModal(resumeModal);
}

function closeResumeModal() {
  if (!resumeModal) return;
  concealModal(resumeModal);
  if (phoneModal && phoneModal.classList.contains("is-open") && resumeApp) {
    resumeApp.focus({ preventScroll: true });
  }
}

if (phoneHit) {
  phoneHit.addEventListener("click", openPhoneModal);
  phoneHit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPhoneModal();
    }
  });
}

document.querySelectorAll(".mobile-id-hit").forEach((button) => {
  button.addEventListener("click", openIdModal);
});

document.querySelectorAll(".mobile-phone-hit").forEach((button) => {
  button.addEventListener("click", openPhoneModal);
});

if (phoneClose) {
  phoneClose.addEventListener("click", (event) => {
    event.stopPropagation();
    if (phoneFrame && phoneFrame.classList.contains("is-photos")) {
      closePhoneLibrary();
      return;
    }
    closePhoneModal();
  });
}

if (phoneModal) {
  phoneModal.addEventListener("click", (event) => {
    if (modalJustOpened(phoneModal)) return;
    if (photoLightbox && photoLightbox.classList.contains("is-open")) return;
    if (event.target.closest(".phone-frame")) return;
    closePhoneModal();
  });
}

if (resumeApp) {
  resumeApp.addEventListener("click", (event) => {
    event.stopPropagation();
    openResumeModal();
  });
}

if (photosApp) {
  photosApp.addEventListener("click", (event) => {
    event.stopPropagation();
    openPhoneLibrary();
  });
}

photoTiles.forEach((tile, index) => {
  tile.addEventListener("click", (event) => {
    event.stopPropagation();
    openPhotoLightbox(index);
  });
});

if (photoLightboxClose) {
  photoLightboxClose.addEventListener("click", (event) => {
    event.stopPropagation();
    closePhotoLightbox();
  });
}

if (photoLightboxPrev) {
  photoLightboxPrev.addEventListener("click", (event) => {
    event.stopPropagation();
    stepPhoto(-1);
  });
}

if (photoLightboxNext) {
  photoLightboxNext.addEventListener("click", (event) => {
    event.stopPropagation();
    stepPhoto(1);
  });
}

if (photoLightbox) {
  photoLightbox.addEventListener("click", (event) => {
    if (modalJustOpened(photoLightbox)) return;
    if (event.target.closest(".photo-lightbox-img, .photo-lightbox-nav, .photo-lightbox-close")) return;
    closePhotoLightbox();
  });
}

if (resumeClose) {
  resumeClose.addEventListener("click", (event) => {
    event.stopPropagation();
    closeResumeModal();
  });
}

if (resumeDownload) {
  resumeDownload.addEventListener("click", (event) => {
    event.stopPropagation();
  });
}

if (resumeModal) {
  resumeModal.addEventListener("click", (event) => {
    if (modalJustOpened(resumeModal)) return;
    if (event.target.closest(".resume-viewer") || event.target.closest(".resume-download")) return;
    closeResumeModal();
  });
}

document.addEventListener("keydown", (event) => {
  if (photoLightbox && photoLightbox.classList.contains("is-open")) {
    if (event.key === "Escape") {
      event.preventDefault();
      closePhotoLightbox();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepPhoto(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepPhoto(1);
      return;
    }
  }
  if (event.key !== "Escape") return;
  if (mobileContact && mobileContact.classList.contains("is-open")) {
    closeMobileContact();
    return;
  }
  if (contactPop && contactPop.classList.contains("is-open")) {
    closeContactPop();
    return;
  }
  if (resumeModal && resumeModal.classList.contains("is-open")) {
    closeResumeModal();
    return;
  }
  if (phoneModal && phoneModal.classList.contains("is-open")) {
    closePhoneModal();
    return;
  }
  if (gloveNoteIsOpen()) {
    closeGloveNote(true);
    return;
  }
  if (gloveModal && gloveModal.classList.contains("is-open")) {
    closeGloveModal();
    return;
  }
  if (idModal && idModal.classList.contains("is-open")) closeIdModal();
});

if (idFlip && idCard) {
  idFlip.addEventListener("click", (event) => {
    event.stopPropagation();
    idCard.classList.toggle("is-flipped");
  });
}

if (idCard) {
  const resumeLink = idCard.querySelector(".resume-link");
  if (resumeLink) {
    resumeLink.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  }
}

const DESKTOP_STICKER_BOUNDS = { x: 1994 / 5120, y: 254 / 2160, w: 250 / 5120, h: 234 / 2160 };
const MOBILE_STICKER_BOUNDS = { x: 440 / 780, y: 336 / 1688, w: 163 / 780, h: 154 / 1688 };
const stickerPortrait = window.matchMedia("(max-width: 700px) and (orientation: portrait)");

function readStickerSet(peel, bounds) {
  if (!peel) return null;
  return {
    peel: peel,
    hit: peel.classList.contains("sticker-peel-mobile") ? peel.querySelector(".hit-sticker") : document.querySelector(".stage > .hit-sticker"),
    front: peel.querySelector(".sticker-name"),
    back: peel.querySelector(".sticker-back"),
    crease: peel.querySelector(".sticker-crease"),
    creaseMask: peel.querySelector(".sticker-crease-mask"),
    bounds: bounds
  };
}

const desktopSticker = readStickerSet(document.querySelector(".sticker-peel:not(.sticker-peel-mobile)"), DESKTOP_STICKER_BOUNDS);
const mobileSticker = readStickerSet(document.querySelector(".sticker-peel-mobile"), MOBILE_STICKER_BOUNDS);
let activeSticker = desktopSticker;
let stickerHit = desktopSticker && desktopSticker.hit;
let stickerFront = desktopSticker && desktopSticker.front;
let stickerBack = desktopSticker && desktopSticker.back;
let stickerCrease = desktopSticker && desktopSticker.crease;
let stickerBounds = DESKTOP_STICKER_BOUNDS;
const PEEL_COMMIT = 0.65;
const FLICK_SPEED = 0.9;
let isStickerPeeled = false;
let peelProgress = 0;
let peelVector = { x: 1, y: 0 };
let stickerDrag = null;
let stickerAnim = 0;
const PEEL_SOUND_IDLE = 110;
let peelSoundIdle = null;

const peelAudio = document.createElement("audio");
peelAudio.preload = "none";
peelAudio.src = "sound/peeling-sticker.MP3";
peelAudio.loop = true;
peelAudio.hidden = true;
document.body.appendChild(peelAudio);

function pausePeelSound() {
  if (peelSoundIdle !== null) {
    window.clearTimeout(peelSoundIdle);
    peelSoundIdle = null;
  }
  peelAudio.pause();
}

function resetPeelSound() {
  pausePeelSound();
  try {
    peelAudio.currentTime = 0;
  } catch (error) {}
}

function playPeelSound(pxPerMs) {
  const pace = Math.min(1, Math.max(0, (pxPerMs - 0.15) / 1.05));
  peelAudio.playbackRate = 0.85 + pace * 0.3;
  if (peelAudio.paused) {
    const pending = peelAudio.play();
    if (pending && typeof pending.catch === "function") pending.catch(() => {});
  }
  if (peelSoundIdle !== null) window.clearTimeout(peelSoundIdle);
  peelSoundIdle = window.setTimeout(() => {
    peelSoundIdle = null;
    peelAudio.pause();
  }, PEEL_SOUND_IDLE);
}

function stickerMetrics(ux, uy) {
  const rect = (activeSticker && activeSticker.peel ? activeSticker.peel : stage).getBoundingClientRect();
  const box = {
    x: stickerBounds.x * rect.width,
    y: stickerBounds.y * rect.height,
    w: stickerBounds.w * rect.width,
    h: stickerBounds.h * rect.height,
    width: rect.width,
    height: rect.height
  };
  const corners = [
    [box.x, box.y],
    [box.x + box.w, box.y],
    [box.x + box.w, box.y + box.h],
    [box.x, box.y + box.h]
  ];
  let min = Infinity;
  let max = -Infinity;
  corners.forEach((point) => {
    const projected = ux * point[0] + uy * point[1];
    if (projected < min) min = projected;
    if (projected > max) max = projected;
  });
  box.min = min;
  box.max = max;
  box.span = Math.max(1, max - min);
  return box;
}

function clipHalfPlane(width, height, ux, uy, limit, keepGreater) {
  const inside = (x, y) => {
    const projected = ux * x + uy * y;
    return keepGreater ? projected >= limit : projected <= limit;
  };
  const source = [[0, 0], [width, 0], [width, height], [0, height]];
  const output = [];
  for (let i = 0; i < 4; i++) {
    const start = source[i];
    const end = source[(i + 1) % 4];
    const startIn = inside(start[0], start[1]);
    const endIn = inside(end[0], end[1]);
    const cut = () => {
      const d1 = ux * start[0] + uy * start[1];
      const d2 = ux * end[0] + uy * end[1];
      const t = (limit - d1) / (d2 - d1 || 1e-6);
      return [start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t];
    };
    if (startIn && endIn) output.push(end);
    else if (startIn && !endIn) output.push(cut());
    else if (!startIn && endIn) {
      output.push(cut());
      output.push(end);
    }
  }
  if (output.length < 3) return "polygon(0% 0%, 0% 0%, 0% 0%)";
  return "polygon(" + output.map((point) => (point[0] / width * 100).toFixed(3) + "% " + (point[1] / height * 100).toFixed(3) + "%").join(", ") + ")";
}

function setClip(el, value) {
  el.style.clipPath = value;
  el.style.webkitClipPath = value;
}

function flapMatrix(ux, uy, fold) {
  const scale = 0.74;
  const k = scale + 1;
  const a = 1 - k * ux * ux;
  const b = -k * ux * uy;
  const c = -k * ux * uy;
  const d = 1 - k * uy * uy;
  const tx = k * fold * ux;
  const ty = k * fold * uy;
  return "matrix(" + [a, b, c, d, tx, ty].map((n) => n.toFixed(4)).join(", ") + ")";
}

function placeCrease(box, ux, uy, fold, progress) {
  if (!stickerCrease || progress < 0.04 || progress > 0.96) {
    if (stickerCrease) stickerCrease.style.opacity = "0";
    return;
  }
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const rx = box.w / 2;
  const ry = box.h / 2;
  const offset = ux * cx + uy * cy - fold;
  const px = cx - offset * ux;
  const py = cy - offset * uy;
  const tx = -uy;
  const ty = ux;
  const inside = (t) => {
    const nx = (px + tx * t - cx) / rx;
    const ny = (py + ty * t - cy) / ry;
    return nx * nx + ny * ny <= 1;
  };
  if (!inside(0)) {
    stickerCrease.style.opacity = "0";
    return;
  }
  const reach = (sign) => {
    let lo = 0;
    let hi = Math.hypot(box.w, box.h);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (inside(sign * mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const pad = Math.min(10, (reach(-1) + reach(1)) * 0.16);
  const back = Math.max(0, reach(-1) - pad);
  const fore = Math.max(0, reach(1) - pad);
  if (back + fore < 4) {
    stickerCrease.style.opacity = "0";
    return;
  }
  const x1 = px - tx * back;
  const y1 = py - ty * back;
  const x2 = px + tx * fore;
  const y2 = py + ty * fore;
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  stickerCrease.style.opacity = "1";
  stickerCrease.style.width = (back + fore) + "px";
  stickerCrease.style.left = ((x1 + x2) / 2) + "px";
  stickerCrease.style.top = ((y1 + y2) / 2) + "px";
  stickerCrease.style.transform = "translate(-50%, -50%) rotate(" + angle.toFixed(2) + "deg)";
}

function clearStickerPeel(set) {
  if (!set || !set.front || !set.back || !set.crease) return;
  setClip(set.front, "");
  setClip(set.back, "");
  set.back.style.transform = "";
  set.back.style.opacity = "0";
  set.crease.style.opacity = "0";
}

function applyFlat() {
  peelProgress = 0;
  clearStickerPeel(activeSticker);
}

function applyPeel(progress) {
  if (!stage || !stickerFront || !stickerBack) return;
  peelProgress = Math.max(0, Math.min(1, progress));
  if (peelProgress <= 0.004) {
    applyFlat();
    return;
  }
  const ux = peelVector.x;
  const uy = peelVector.y;
  const box = stickerMetrics(ux, uy);
  const fold = box.min + peelProgress * box.span;
  setClip(stickerFront, clipHalfPlane(box.width, box.height, ux, uy, fold, true));
  setClip(stickerBack, clipHalfPlane(box.width, box.height, ux, uy, fold + 1.25, false));
  stickerBack.style.transform = flapMatrix(ux, uy, fold);
  const fade = peelProgress > 0.84 ? Math.max(0, 1 - (peelProgress - 0.84) / 0.16) : 1;
  stickerBack.style.opacity = String(fade);
  placeCrease(box, ux, uy, fold, peelProgress);
  if (peelProgress > 0.9 && stickerCrease) stickerCrease.style.opacity = "0";
}

function animatePeel(from, to, ms, done) {
  const id = ++stickerAnim;
  const start = performance.now();
  const frame = (now) => {
    if (id !== stickerAnim) return;
    const t = Math.min(1, (now - start) / ms);
    const eased = 1 - Math.pow(1 - t, 3);
    applyPeel(from + (to - from) * eased);
    if (t < 1) {
      window.requestAnimationFrame(frame);
      return;
    }
    if (done) done();
  };
  window.requestAnimationFrame(frame);
}

function syncStickerHits() {
  [desktopSticker, mobileSticker].forEach((set) => {
    if (!set || !set.hit) return;
    const peeled = set === activeSticker && isStickerPeeled;
    set.hit.classList.toggle("is-disabled", peeled);
    if (peeled) set.hit.setAttribute("aria-disabled", "true");
    else set.hit.removeAttribute("aria-disabled");
    if (set !== activeSticker) set.hit.classList.remove("is-grabbing");
  });
}

function useStickerSet(set) {
  if (!set) return;
  const changed = set !== activeSticker;
  if (changed) {
    stickerAnim += 1;
    stickerDrag = null;
    pausePeelSound();
    clearStickerPeel(activeSticker);
    clearStickerPeel(set);
    peelProgress = 0;
  }
  activeSticker = set;
  stickerHit = set.hit;
  stickerFront = set.front;
  stickerBack = set.back;
  stickerCrease = set.crease;
  stickerBounds = set.bounds;
  syncStickerHits();
}

function selectStickerSet() {
  useStickerSet(stickerPortrait.matches && mobileSticker ? mobileSticker : desktopSticker);
}

function restickSticker() {
  if (!stage || !stickerHit || !isStickerPeeled) return;
  isStickerPeeled = false;
  stickerAnim += 1;
  stage.classList.remove("sticker-peeled");
  syncStickerHits();
  applyFlat();
}

function isOtherHeroInteraction(event) {
  if (event.target.closest(".hit-play, .hit-skip, .hit-glove, #glove-modal")) return false;
  const interactive = event.target.closest(".hit, a, button, [role='button'], [role='tab']");
  if (!interactive || interactive.classList.contains("hit-sticker")) return false;
  return true;
}

function finishStickerDrag(dist, speed) {
  const commit = peelProgress >= PEEL_COMMIT || (speed >= FLICK_SPEED && peelProgress >= 0.18 && dist >= 24);
  resetPeelSound();
  if (commit) {
    isStickerPeeled = true;
    syncStickerHits();
    animatePeel(peelProgress, 1, 340, () => {
      if (!isStickerPeeled || !stage || !stickerHit) return;
      stage.classList.add("sticker-peeled");
      stickerHit.classList.add("is-disabled");
      applyFlat();
    });
    return;
  }
  if (peelProgress <= 0.004) {
    applyFlat();
    return;
  }
  animatePeel(peelProgress, 0, 360, () => {
    if (!isStickerPeeled) applyFlat();
  });
}

function tightenStickerMask(set) {
  const maskTargets = [set && set.back, set && set.creaseMask].filter(Boolean);
  if (!set || !set.front || !maskTargets.length) return;
  const source = new Image();
  source.src = set.front.currentSrc || set.front.src;
  const paint = () => {
    if (!source.naturalWidth || !source.naturalHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(source, 0, 0);
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = image.data;
    const low = 120;
    const high = 156;
    for (let i = 3; i < pixels.length; i += 4) {
      const alpha = pixels[i];
      if (alpha <= low) pixels[i] = 0;
      else if (alpha >= high) pixels[i] = 255;
      else pixels[i] = Math.round(((alpha - low) / (high - low)) * 255);
    }
    ctx.putImageData(image, 0, 0);
    const mask = "url(\"" + canvas.toDataURL("image/png") + "\")";
    maskTargets.forEach((el) => {
      el.style.webkitMaskImage = mask;
      el.style.maskImage = mask;
      el.style.webkitMaskSize = "100% 100%";
      el.style.maskSize = "100% 100%";
      el.style.webkitMaskRepeat = "no-repeat";
      el.style.maskRepeat = "no-repeat";
      el.style.webkitMaskPosition = "0 0";
      el.style.maskPosition = "0 0";
      el.style.webkitMaskMode = "alpha";
      el.style.maskMode = "alpha";
    });
  };
  if (source.complete) paint();
  else source.addEventListener("load", paint, { once: true });
}

tightenStickerMask(desktopSticker);
tightenStickerMask(mobileSticker);
selectStickerSet();
if (typeof stickerPortrait.addEventListener === "function") {
  stickerPortrait.addEventListener("change", selectStickerSet);
}

function bindStickerHit(hit) {
  if (!hit || !stage) return;
  hit.addEventListener("pointerdown", (event) => {
    if (hit !== stickerHit || isStickerPeeled || stage.classList.contains("night")) return;
    if (event.button !== 0) return;
    event.preventDefault();
    stickerAnim += 1;
    applyFlat();
    try {
      hit.setPointerCapture(event.pointerId);
    } catch (error) {}
    stickerDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lx: event.clientX,
      ly: event.clientY,
      lt: performance.now(),
      speed: 0
    };
    hit.classList.add("is-grabbing");
  });

  hit.addEventListener("pointermove", (event) => {
    if (hit !== stickerHit || !stickerDrag || event.pointerId !== stickerDrag.id) return;
    const dx = event.clientX - stickerDrag.x;
    const dy = event.clientY - stickerDrag.y;
    const dist = Math.hypot(dx, dy);
    const now = performance.now();
    const dt = now - stickerDrag.lt;
    if (dt > 0) {
      stickerDrag.speed = Math.hypot(event.clientX - stickerDrag.lx, event.clientY - stickerDrag.ly) / dt;
      stickerDrag.lx = event.clientX;
      stickerDrag.ly = event.clientY;
      stickerDrag.lt = now;
    }
    if (dist < 2) return;
    playPeelSound(stickerDrag.speed);
    peelVector = { x: dx / dist, y: dy / dist };
    const box = stickerMetrics(peelVector.x, peelVector.y);
    applyPeel(Math.min(1, dist / box.span));
  });

  const endStickerDrag = (event) => {
    if (hit !== stickerHit || !stickerDrag || event.pointerId !== stickerDrag.id) return;
    const dx = event.clientX - stickerDrag.x;
    const dy = event.clientY - stickerDrag.y;
    const dist = Math.hypot(dx, dy);
    const speed = stickerDrag.speed;
    stickerDrag = null;
    hit.classList.remove("is-grabbing");
    pausePeelSound();
    finishStickerDrag(dist, speed);
  };

  hit.addEventListener("pointerup", endStickerDrag);
  hit.addEventListener("pointercancel", endStickerDrag);

  hit.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
}

if (stickerFront && stickerBack && stage) {
  if (desktopSticker) bindStickerHit(desktopSticker.hit);
  if (mobileSticker) bindStickerHit(mobileSticker.hit);
}

document.addEventListener("click", (event) => {
  if (!isStickerPeeled || !isOtherHeroInteraction(event)) return;
  restickSticker();
});

document.addEventListener("keydown", (event) => {
  if (!isStickerPeeled) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  if (!isOtherHeroInteraction(event)) return;
  restickSticker();
});

(function initEntryIntro() {
  const intro = document.getElementById("entry-intro");
  if (!intro) return;
  const mobileView = window.matchMedia("(max-width: 700px), (orientation: landscape) and (max-height: 520px)");
  if (mobileView.matches) {
    const mobileVideo = intro.querySelector(".entry-intro-video");
    if (mobileVideo) {
      mobileVideo.autoplay = false;
      try {
        mobileVideo.pause();
      } catch (error) {}
      mobileVideo.removeAttribute("src");
      mobileVideo.load();
    }
    intro.remove();
    return;
  }
  const video = intro.querySelector(".entry-intro-video");
  const veil = intro.querySelector(".entry-intro-veil");
  const skip = intro.querySelector(".entry-intro-skip");
  const BLOOM_MS = 750;
  const HOLD_MS = 400;
  const REVEAL_MS = 1150;
  const TAIL_S = 0.65;
  let phase = "play";
  let removed = false;

  function removeIntro() {
    if (removed) return;
    removed = true;
    phase = "done";
    if (intro.isConnected) intro.remove();
  }

  function hideVideo() {
    if (!video || !video.isConnected) return;
    try {
      video.pause();
    } catch (error) {}
    video.remove();
  }

  function startReveal() {
    if (phase !== "hold") return;
    phase = "reveal";
    intro.classList.remove("is-hold");
    intro.classList.add("is-reveal");
    intro.style.pointerEvents = "none";
    intro.setAttribute("aria-hidden", "true");
    if (veil) veil.style.pointerEvents = "none";
    intro.addEventListener("animationend", (event) => {
      if (event.target === intro && event.animationName === "entry-intro-fade") removeIntro();
    });
    window.setTimeout(removeIntro, REVEAL_MS + 180);
  }

  function startHold() {
    if (phase !== "bloom") return;
    phase = "hold";
    intro.classList.remove("is-bloom");
    intro.classList.add("is-hold");
    hideVideo();
    window.setTimeout(startReveal, HOLD_MS);
  }

  function startBloom(force) {
    if (phase !== "play") return;
    if (!force && video && video.isConnected && !video.ended) {
      const duration = video.duration;
      if (Number.isFinite(duration) && duration > 0 && video.currentTime < duration - TAIL_S) return;
    }
    phase = "bloom";
    intro.classList.add("is-bloom");
    if (skip) {
      skip.tabIndex = -1;
      skip.setAttribute("aria-hidden", "true");
    }
    if (veil) {
      veil.addEventListener("animationend", (event) => {
        if (event.target === veil && event.animationName === "entry-bloom") startHold();
      });
    }
    window.setTimeout(() => {
      if (phase === "bloom") startHold();
    }, BLOOM_MS + 80);
  }

  function watchTail() {
    if (phase !== "play" || !video || !video.isConnected) return;
    const duration = video.duration;
    if (Number.isFinite(duration) && duration > 0 && video.currentTime >= duration - TAIL_S) {
      startBloom();
      return;
    }
    window.requestAnimationFrame(watchTail);
  }

  if (skip) skip.addEventListener("click", () => startBloom(true));

  if (video) {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = "auto";
    video.setAttribute("autoplay", "");
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("preload", "auto");
    let watchingTail = false;

    function beginWatch() {
      if (watchingTail) return;
      watchingTail = true;
      window.requestAnimationFrame(watchTail);
    }

    function startPlay() {
      if (removed || phase !== "play" || !video.isConnected || document.hidden) return;
      video.muted = true;
      video.playsInline = true;
      if (!video.paused && !video.ended) {
        beginWatch();
        return;
      }
      const pending = video.play();
      if (pending && typeof pending.then === "function") {
        pending.then(() => {
          beginWatch();
        }).catch(() => {
          const retry = () => {
            window.removeEventListener("pointerdown", retry);
            startPlay();
          };
          window.addEventListener("pointerdown", retry, { once: true });
        });
      } else {
        beginWatch();
      }
    }

    video.addEventListener("playing", beginWatch);
    video.addEventListener("pause", () => {
      if (removed || phase !== "play" || video.ended || document.hidden) return;
      startPlay();
    });
    document.addEventListener("visibilitychange", () => {
      if (removed || phase !== "play" || !video.isConnected) return;
      if (document.hidden) {
        if (!video.paused && !video.ended) {
          try {
            video.pause();
          } catch (error) {}
        }
        return;
      }
      startPlay();
    });
    video.addEventListener("ended", () => {
      if (phase === "play") startBloom();
    });
    video.addEventListener("error", () => {
      if (phase === "play") startBloom(true);
    });
    if (!video.getAttribute("src") && video.dataset.src) video.src = video.dataset.src;
    video.muted = true;
    video.playsInline = true;
    startPlay();
  }
})();

(function initHeroGlowCue() {
  if (!stage) return;

  const FIRST_DELAY_MS = 1500;
  const IDLE_MS = 9000;
  const IN_MS = 280;
  const HOLD_MS = 180;
  const OUT_MS = 280;
  const GAP_MS = 80;
  const OVERLAYS = "#id-modal, #phone-modal, #resume-modal, #glove-modal, #laptop-modal, #aca-modal, #resume-view-modal, #photo-lightbox";
  const pulses = [...document.querySelectorAll(".intro-pulse")];
  if (!pulses.length) return;

  let timers = [];
  let idleTimer = null;
  let generation = 0;
  let running = false;
  let heroReady = false;

  function heroIsClear() {
    if (!heroReady || document.getElementById("entry-intro")) return false;
    if (stage.classList.contains("glove-open")) return false;
    return ![...document.querySelectorAll(OVERLAYS)].some((el) => el.classList.contains("is-open"));
  }

  function clearPulse(el) {
    el.classList.remove("is-on", "is-anim");
  }

  function clearIdle() {
    if (idleTimer === null) return;
    window.clearTimeout(idleTimer);
    idleTimer = null;
  }

  function stopSequence() {
    if (!running && timers.length === 0) return;
    generation += 1;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    pulses.forEach(clearPulse);
    running = false;
  }

  function scheduleIdle(delay) {
    clearIdle();
    if (!heroIsClear()) return;
    idleTimer = window.setTimeout(() => {
      idleTimer = null;
      if (!heroIsClear()) return;
      runSequence();
    }, delay);
  }

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      timers = timers.filter((timer) => timer !== id);
      fn();
    }, ms);
    timers.push(id);
  }

  function pulse(index, gen) {
    if (gen !== generation || !running || !heroIsClear()) {
      if (gen === generation) stopSequence();
      return;
    }
    if (index >= pulses.length) {
      running = false;
      scheduleIdle(IDLE_MS);
      return;
    }
    const el = pulses[index];
    el.classList.add("is-anim");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (gen !== generation || !running || !heroIsClear()) return;
        el.classList.add("is-on");
        later(() => {
          if (gen !== generation) return;
          el.classList.remove("is-on");
          later(() => {
            if (gen !== generation) return;
            el.classList.remove("is-anim");
          }, OUT_MS + 40);
        }, IN_MS + HOLD_MS);
        later(() => pulse(index + 1, gen), IN_MS + HOLD_MS + OUT_MS + GAP_MS);
      });
    });
  }

  function runSequence() {
    if (!heroIsClear()) return;
    stopSequence();
    running = true;
    const gen = generation;
    pulse(0, gen);
  }

  function onActivity(event) {
    if (!heroReady || !event.isTrusted) return;
    stopSequence();
    if (heroIsClear()) scheduleIdle(IDLE_MS);
    else clearIdle();
  }

  ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"].forEach((type) => {
    document.addEventListener(type, onActivity, true);
  });

  const gate = new MutationObserver(() => {
    if (!heroReady) return;
    if (!heroIsClear()) {
      if (running) stopSequence();
      clearIdle();
      return;
    }
    if (!running && idleTimer === null) scheduleIdle(IDLE_MS);
  });
  gate.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });

  function markHeroReady() {
    if (heroReady) return;
    heroReady = true;
    if (heroIsClear()) scheduleIdle(FIRST_DELAY_MS);
  }

  const intro = document.getElementById("entry-intro");
  if (!intro) {
    markHeroReady();
    return;
  }

  const introWatcher = new MutationObserver(() => {
    if (!intro.isConnected) {
      introWatcher.disconnect();
      markHeroReady();
    }
  });
  introWatcher.observe(document.body, { childList: true });
})();

(function initMobilePulses() {
  if (!stage) return;
  const pulses = [
    document.querySelector(".mobile-pulse-visor"),
    document.querySelector(".mobile-pulse-projects"),
    document.querySelector(".mobile-pulse-phone"),
    document.querySelector(".mobile-pulse-id")
  ].filter(Boolean);
  if (pulses.length !== 4) return;

  const portrait = window.matchMedia("(max-width: 700px) and (orientation: portrait)");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const START_MS = 1500;
  const PAUSE_MS = 8000;
  const IN_MS = 400;
  const HOLD_MS = 880;
  const OUT_MS = 400;
  const GAP_MS = 140;
  const BLOCKS = "#id-modal, #phone-modal, #resume-modal, #projects-modal";

  let timers = [];
  let generation = 0;
  let running = false;
  let idleTimer = null;
  let armed = false;
  let armTimer = null;
  let interacted = false;

  function sceneBusy() {
    const contact = document.querySelector(".mobile-contact");
    if (contact && contact.classList.contains("is-open")) return true;
    return [...document.querySelectorAll(BLOCKS)].some((el) => el.classList.contains("is-open"));
  }

  function blocked() {
    return !portrait.matches || reduced.matches || sceneBusy() || interacted;
  }

  function cueList() {
    return pulses.filter((el) => {
      return !(el.classList.contains("mobile-pulse-visor") && stage.classList.contains("night"));
    });
  }

  function clearPulses() {
    pulses.forEach((el) => el.classList.remove("is-on", "is-anim"));
  }

  function clearIdle() {
    if (idleTimer === null) return;
    window.clearTimeout(idleTimer);
    idleTimer = null;
  }

  function stop() {
    generation += 1;
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
    clearPulses();
    running = false;
  }

  function scheduleFollowUp() {
    clearIdle();
    if (blocked()) return;
    idleTimer = window.setTimeout(() => {
      idleTimer = null;
      if (blocked()) return;
      document.body.classList.add("mobile-pulses-live");
      start();
    }, PAUSE_MS);
  }

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      timers = timers.filter((timer) => timer !== id);
      fn();
    }, ms);
    timers.push(id);
  }

  function pulse(index, gen) {
    if (gen !== generation) return;
    if (blocked()) {
      stop();
      return;
    }
    const list = cueList();
    if (index >= list.length) {
      running = false;
      scheduleFollowUp();
      return;
    }
    const el = list[index];
    el.classList.add("is-anim");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (gen !== generation || blocked()) return;
        el.classList.add("is-on");
        later(() => {
          if (gen !== generation) return;
          el.classList.remove("is-on");
          later(() => {
            if (gen !== generation) return;
            el.classList.remove("is-anim");
          }, OUT_MS + 40);
        }, IN_MS + HOLD_MS);
        later(() => pulse(index + 1, gen), IN_MS + HOLD_MS + OUT_MS + GAP_MS);
      });
    });
  }

  function start() {
    if (running || blocked()) return;
    running = true;
    pulse(0, generation);
  }

  function noteInteraction() {
    if (interacted) {
      clearIdle();
      if (running) stop();
      return;
    }
    interacted = true;
    if (armTimer !== null) {
      window.clearTimeout(armTimer);
      armTimer = null;
    }
    clearIdle();
    stop();
  }

  function onInteract(event) {
    if (!event.isTrusted || !portrait.matches) return;
    noteInteraction();
  }

  function sync() {
    if (!portrait.matches) {
      clearIdle();
      stop();
      return;
    }
    if (sceneBusy()) noteInteraction();
  }

  function arm() {
    if (armed) return;
    armed = true;
    if (blocked()) return;
    document.body.classList.add("mobile-pulses-live");
    start();
  }

  function armAfterLoad() {
    if (armTimer !== null) window.clearTimeout(armTimer);
    const wait = () => {
      armTimer = window.setTimeout(() => {
        armTimer = null;
        arm();
      }, START_MS);
    };
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true });
  }

  const gate = new MutationObserver(sync);
  gate.observe(stage, { attributes: true, attributeFilter: ["class"] });
  const contact = document.querySelector(".mobile-contact");
  if (contact) gate.observe(contact, { attributes: true, attributeFilter: ["class"] });
  document.querySelectorAll(BLOCKS).forEach((el) => {
    gate.observe(el, { attributes: true, attributeFilter: ["class"] });
  });

  if (typeof portrait.addEventListener === "function") portrait.addEventListener("change", sync);
  else portrait.addListener(sync);

  ["pointerdown", "wheel", "scroll", "keydown"].forEach((type) => {
    document.addEventListener(type, onInteract, true);
  });

  [
    [".mobile-visor-hit", ".mobile-pulse-visor", ".mobile-pulse-visor-night"],
    [".mobile-id-hit", ".mobile-pulse-id"],
    [".mobile-phone-hit", ".mobile-pulse-phone"],
    [".mobile-projects-hit", ".mobile-pulse-projects"]
  ].forEach(([hitSelector, ...pulseSelectors]) => {
    const hit = document.querySelector(hitSelector);
    const targets = pulseSelectors.map((selector) => document.querySelector(selector)).filter(Boolean);
    if (!hit || !targets.length) return;
    const press = (event) => {
      if (!portrait.matches || (event.pointerType === "mouse" && event.button !== 0)) return;
      targets.forEach((el) => el.classList.add("is-pressed"));
    };
    const release = () => targets.forEach((el) => el.classList.remove("is-pressed"));
    hit.addEventListener("pointerdown", press);
    hit.addEventListener("pointerup", release);
    hit.addEventListener("pointercancel", release);
    hit.addEventListener("pointerleave", release);
    hit.addEventListener("blur", release);
  });

  clearPulses();
  armAfterLoad();
})();
