(function () {
  const modal = document.getElementById("projects-modal");
  const root = modal ? modal.querySelector(".project-exp") : null;
  const caseEl = document.getElementById("mac-case");
  if (!modal || !root || !caseEl) return;

  const nav = caseEl.querySelector(".mac-nav");
  const navItems = Array.prototype.slice.call(caseEl.querySelectorAll(".mac-nav-item"));
  const sections = Array.prototype.slice.call(caseEl.querySelectorAll(".mac-hero, .mac-section"));
  const VALUATION = 1220600;
  const MERGE_DURATION = 1000;
  const MERGE_STAGGER = 260;

  let lofiObserver = null;
  let hifiObserver = null;
  let mergeObserver = null;
  let mergeLayer = null;
  let mergePlayed = false;
  let mergeToken = 0;
  let scrollToken = 0;
  let onScroll = null;
  let activeNavId = "";
  let openGeneration = 0;

  function reduceMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function hydrate() {
    caseEl.querySelectorAll("img[data-src]").forEach((img) => {
      if (!img.getAttribute("src")) img.src = img.getAttribute("data-src");
    });
  }

  function formatMoney(value) {
    return "$" + Number(value).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function valuationEl() {
    return caseEl.querySelector(".mac-valuation");
  }

  function resetValuation() {
    const el = valuationEl();
    if (!el) return;
    el.textContent = formatMoney(0);
    el.classList.remove("is-live");
  }

  function settleValuation() {
    const el = valuationEl();
    if (!el) return;
    el.textContent = formatMoney(VALUATION);
    el.classList.add("is-live");
  }

  function playCount(durationMs, token) {
    const el = valuationEl();
    if (!el) return;
    el.classList.add("is-live");
    el.textContent = formatMoney(0);
    const start = performance.now();
    const ease = function (t) { return 1 - Math.pow(1 - t, 3.7); };
    const draw = function (now) {
      if (token !== mergeToken) return;
      const t = Math.min(1, (now - start) / durationMs);
      el.textContent = formatMoney(t >= 1 ? VALUATION : VALUATION * ease(t));
    };
    const step = function (now) {
      if (token !== mergeToken) return;
      draw(now);
      if (now - start < durationMs) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
    window.setTimeout(function () { draw(start + durationMs); }, durationMs);
  }

  function clearMerge() {
    mergeToken += 1;
    mergePlayed = false;
    if (mergeLayer) {
      mergeLayer.remove();
      mergeLayer = null;
    }
    resetValuation();
  }

  function disconnect() {
    if (lofiObserver) lofiObserver.disconnect();
    if (hifiObserver) hifiObserver.disconnect();
    if (mergeObserver) mergeObserver.disconnect();
    lofiObserver = null;
    hifiObserver = null;
    mergeObserver = null;
  }

  function navIdFor(section) {
    if (!section || section.id === "mac-hero" || section.id === "mac-overview") return "mac-overview";
    return section.id;
  }

  function setNavActive(id, animateNav) {
    navItems.forEach((item) => {
      const active = item.dataset.macTarget === id;
      item.classList.toggle("is-active", active);
      if (active) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    });
    if (activeNavId === id) return;
    activeNavId = id;
    const activeItem = navItems.filter((item) => item.dataset.macTarget === id)[0];
    if (!activeItem || !nav) return;
    const left = activeItem.offsetLeft - (nav.clientWidth - activeItem.offsetWidth) / 2;
    nav.scrollTo({
      left: Math.max(0, left),
      behavior: animateNav && !reduceMotion() ? "smooth" : "auto"
    });
  }

  function updateIndices(marker) {
    const steps = caseEl.querySelectorAll(".mac-step");
    let active = null;
    steps.forEach((step) => {
      if (step.getBoundingClientRect().top <= marker) active = step;
    });
    steps.forEach((step) => {
      const index = step.querySelector(".mac-index");
      if (!index) return;
      const rect = step.getBoundingClientRect();
      const isPassed = rect.bottom <= marker;
      index.classList.toggle("is-active", !isPassed && step === active);
      index.classList.toggle("is-passed", isPassed);
    });
  }

  function navHeight() {
    const bar = caseEl.querySelector(".mac-nav-bar");
    const el = bar || nav;
    return el ? el.getBoundingClientRect().height : 0;
  }

  function updateFromScroll() {
    if (modal.dataset.project !== "aca") return;
    const navH = navHeight();
    caseEl.style.setProperty("--mac-nav", navH + "px");
    const marker = root.getBoundingClientRect().top + navH + 8;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });
    if (current) setNavActive(navIdFor(current), false);
    updateIndices(marker);
    checkShots();
  }

  function viewMetrics(el) {
    const rootR = root.getBoundingClientRect();
    const navH = navHeight();
    const rect = el.getBoundingClientRect();
    const viewTop = rootR.top + navH;
    const viewBottom = rootR.bottom;
    const vis = Math.max(0, Math.min(rect.bottom, viewBottom) - Math.max(rect.top, viewTop));
    const height = rect.height || 0;
    const viewH = Math.max(1, viewBottom - viewTop);
    return {
      ratio: height ? vis / height : 0,
      fill: vis / viewH,
      passed: height > 2 && rect.bottom <= viewTop + 1
    };
  }

  function seenEnough(el, min) {
    const metrics = viewMetrics(el);
    return metrics.passed || metrics.ratio + 0.001 >= min || metrics.fill + 0.001 >= min;
  }

  function checkShots() {
    if (reduceMotion()) return;
    const lofi = shots("[data-mac-lofi]", ".mac-shots-lofi");
    if (lofi && seenEnough(lofi.step, 0.7)) playLofi(lofi.row);
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    if (hifi && seenEnough(hifi.step, 0.7)) playHifi(hifi.row);
    const merge = shots("[data-mac-merge]", ".mac-shots-single");
    if (merge && seenEnough(merge.step, 0.6)) playMerge();
  }

  function reached(entry, min) {
    if (entry.intersectionRatio + 0.001 >= min) return true;
    const rootH = entry.rootBounds && entry.rootBounds.height;
    if (!rootH) return false;
    return entry.intersectionRect.height / rootH >= min;
  }

  function shots(stepAttr, rowSel) {
    const step = caseEl.querySelector(stepAttr);
    if (!step) return null;
    const row = step.querySelector(rowSel);
    if (!row) return null;
    return { step: step, row: row };
  }

  function clearDeal(row) {
    Array.prototype.forEach.call(row.querySelectorAll("img"), (img) => {
      img.style.removeProperty("--deal-x");
      img.style.removeProperty("--deal-z");
    });
  }

  function prepareDeal(row) {
    const imgs = row.querySelectorAll("img");
    if (!imgs.length) return;
    const originLeft = imgs[0].offsetLeft;
    Array.prototype.forEach.call(imgs, (img, index) => {
      img.style.setProperty("--deal-x", (originLeft - img.offsetLeft) + "px");
      img.style.setProperty("--deal-z", String(imgs.length - index));
    });
  }

  function commitEntrance(row) {
    if (row.classList.contains("is-in")) return;
    row.classList.add("is-armed");
    void row.offsetWidth;
    row.classList.add("is-in");
  }

  function playLofi(row) {
    commitEntrance(row);
  }

  function playHifi(row) {
    if (row.classList.contains("is-in")) return;
    prepareDeal(row);
    commitEntrance(row);
  }

  function playMerge() {
    if (mergePlayed) return;
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    const merge = shots("[data-mac-merge]", ".mac-shots-single");
    if (!hifi || !merge) return;
    const sources = hifi.row.querySelectorAll("img");
    const target = merge.row.querySelector("img");
    if (!sources.length || !target) return;

    const rootRect = caseEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (targetRect.width < 2 || targetRect.height < 2) return;

    const targetCenterX = targetRect.left - rootRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top - rootRect.top + targetRect.height / 2;
    const token = ++mergeToken;
    if (mergeLayer) {
      mergeLayer.remove();
      mergeLayer = null;
    }

    const layer = document.createElement("div");
    layer.className = "mac-merge-layer";
    layer.setAttribute("aria-hidden", "true");
    caseEl.appendChild(layer);
    mergeLayer = layer;

    const countDuration = MERGE_DURATION + MERGE_STAGGER * Math.max(0, sources.length - 1);
    let remaining = 0;

    Array.prototype.forEach.call(sources, (src, index) => {
      const from = src.getBoundingClientRect();
      if (from.width < 2 || from.height < 2) return;
      const clone = src.cloneNode(true);
      clone.className = "mac-merge-clone";
      clone.removeAttribute("data-src");
      clone.alt = "";
      clone.setAttribute("aria-hidden", "true");
      clone.draggable = false;

      const fromLeft = from.left - rootRect.left;
      const fromTop = from.top - rootRect.top;
      const dx = targetCenterX - (fromLeft + from.width / 2);
      const dy = targetCenterY - (fromTop + from.height / 2);
      const scaleX = targetRect.width / from.width;
      const scaleY = targetRect.height / from.height;

      clone.style.left = fromLeft + "px";
      clone.style.top = fromTop + "px";
      clone.style.width = from.width + "px";
      clone.style.height = from.height + "px";
      clone.style.zIndex = String(40 - index);
      layer.appendChild(clone);
      remaining += 1;

      const finishClone = function () {
        if (token !== mergeToken) return;
        clone.remove();
        remaining -= 1;
        if (remaining <= 0 && mergeLayer === layer) {
          layer.remove();
          mergeLayer = null;
        }
      };

      if (typeof clone.animate !== "function") {
        finishClone();
        return;
      }

      const midScaleX = 1 + (scaleX - 1) * 0.5;
      const midScaleY = (1 + (scaleY - 1) * 0.5) * 0.88;
      const anim = clone.animate([
        { offset: 0, opacity: 1, transform: "translate3d(0, 0, 0) scale(1, 1)" },
        {
          offset: 0.4,
          opacity: 1,
          transform: "translate3d(" + (dx * 0.5) + "px, " + (dy * 0.5) + "px, 0) scale(" + midScaleX + ", " + midScaleY + ")"
        },
        {
          offset: 0.78,
          opacity: 0.7,
          transform: "translate3d(" + dx + "px, " + dy + "px, 0) scale(" + scaleX + ", " + scaleY + ")"
        },
        {
          offset: 1,
          opacity: 0,
          transform: "translate3d(" + dx + "px, " + dy + "px, 0) scale(" + scaleX + ", " + scaleY + ")"
        }
      ], {
        duration: MERGE_DURATION,
        delay: index * MERGE_STAGGER,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards"
      });
      anim.finished.then(finishClone).catch(finishClone);
    });

    if (remaining <= 0) {
      layer.remove();
      if (mergeLayer === layer) mergeLayer = null;
      return;
    }

    playCount(countDuration, token);
    mergePlayed = true;
  }

  function showFinalShots() {
    const lofi = shots("[data-mac-lofi]", ".mac-shots-lofi");
    if (lofi) {
      lofi.row.classList.remove("is-armed");
      lofi.row.classList.add("is-in");
    }
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    if (hifi) {
      hifi.row.classList.remove("is-armed");
      clearDeal(hifi.row);
      hifi.row.classList.add("is-in");
    }
    settleValuation();
  }

  function resetShots() {
    clearMerge();
    const lofi = shots("[data-mac-lofi]", ".mac-shots-lofi");
    if (lofi) lofi.row.classList.remove("is-in", "is-armed");
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    if (hifi) {
      hifi.row.classList.remove("is-in", "is-armed");
      clearDeal(hifi.row);
    }
  }

  function setupObservers() {
    disconnect();
    const lofi = shots("[data-mac-lofi]", ".mac-shots-lofi");
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    const merge = shots("[data-mac-merge]", ".mac-shots-single");
    const thresholds = [0, 0.2, 0.4, 0.6, 0.7, 0.85, 1];
    const navH = navHeight();
    const options = {
      root: root,
      rootMargin: "-" + Math.round(navH) + "px 0px 0px 0px",
      threshold: thresholds
    };

    if (reduceMotion()) {
      showFinalShots();
      return;
    }

    if (lofi) {
      lofi.row.classList.remove("is-in");
      lofi.row.classList.add("is-armed");
      lofiObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!reached(entry, 0.7)) return;
          playLofi(lofi.row);
          if (lofiObserver) lofiObserver.unobserve(entry.target);
        });
      }, options);
      lofiObserver.observe(lofi.step);
    }

    if (hifi) {
      prepareDeal(hifi.row);
      hifi.row.classList.remove("is-in");
      hifi.row.classList.add("is-armed");
      hifiObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!reached(entry, 0.7)) return;
          playHifi(hifi.row);
          if (hifiObserver) hifiObserver.unobserve(entry.target);
        });
      }, options);
      hifiObserver.observe(hifi.step);
    }

    if (merge) {
      resetValuation();
      mergeObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!reached(entry, 0.6)) return;
          playMerge();
          if (!mergePlayed || !mergeObserver) return;
          mergeObserver.unobserve(entry.target);
        });
      }, options);
      mergeObserver.observe(merge.step);
    }
  }

  function bindScroll() {
    if (onScroll) return;
    onScroll = function () { updateFromScroll(); };
    root.addEventListener("scroll", onScroll, { passive: true });
  }

  function unbindScroll() {
    if (!onScroll) return;
    root.removeEventListener("scroll", onScroll);
    onScroll = null;
  }

  function smoothScroll(targetTop) {
    const start = root.scrollTop;
    const delta = targetTop - start;
    if (Math.abs(delta) < 1) return;
    if (reduceMotion()) {
      root.scrollTop = targetTop;
      return;
    }
    const duration = Math.min(820, Math.max(320, Math.abs(delta) * 0.42));
    const startTime = performance.now();
    const token = ++scrollToken;
    const ease = function (t) { return 1 - Math.pow(1 - t, 3); };
    const step = function (now) {
      if (token !== scrollToken) return;
      const t = Math.min(1, (now - startTime) / duration);
      root.scrollTop = start + delta * ease(t);
      if (t < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  }

  function scrollToId(id) {
    const target = caseEl.querySelector("#" + (id === "mac-overview" ? "mac-hero" : id));
    if (!target) return;
    const navH = navHeight();
    const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - navH;
    smoothScroll(Math.max(0, top));
    setNavActive(id, true);
  }

  function open() {
    const generation = ++openGeneration;
    hydrate();
    caseEl.removeAttribute("aria-hidden");
    modal.setAttribute("aria-label", "Architectural Construction Alliance");
    activeNavId = "";
    bindScroll();
    setNavActive("mac-overview", false);
    if (reduceMotion()) showFinalShots();
    else resetShots();
    const start = function () {
      if (generation !== openGeneration || modal.dataset.project !== "aca") return;
      if (caseEl.dataset.macReady === String(generation)) return;
      caseEl.dataset.macReady = String(generation);
      caseEl.style.setProperty("--mac-nav", navHeight() + "px");
      setupObservers();
      updateFromScroll();
    };
    window.requestAnimationFrame(function () { window.requestAnimationFrame(start); });
    window.setTimeout(start, 60);
  }

  function close() {
    openGeneration += 1;
    delete caseEl.dataset.macReady;
    scrollToken += 1;
    disconnect();
    unbindScroll();
    clearMerge();
    caseEl.setAttribute("aria-hidden", "true");
    modal.setAttribute("aria-label", "Projects");
  }

  if (nav) {
    nav.addEventListener("click", (event) => {
      const item = event.target.closest(".mac-nav-item");
      if (!item || modal.dataset.project !== "aca") return;
      event.preventDefault();
      scrollToId(item.dataset.macTarget);
    });
  }

  caseEl.addEventListener("click", (event) => {
    const card = event.target.closest(".mac-card");
    if (!card || modal.dataset.project !== "aca") return;
    event.preventDefault();
    const next = card.dataset.macNext;
    if (next && typeof window.openProject === "function") window.openProject(next);
  });

  window.addEventListener("resize", () => {
    if (modal.dataset.project !== "aca") return;
    const hifi = shots("[data-mac-hifi]", ".mac-shots-hifi");
    if (hifi && !hifi.row.classList.contains("is-in")) prepareDeal(hifi.row);
    updateFromScroll();
  });

  window.macAca = { open: open, close: close };
})();
