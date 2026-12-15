(function () {
  const hit = document.querySelector(".hit-laptop");
  if (!hit) return;
  if (window.matchMedia("(max-width: 700px) and (orientation: portrait)").matches) return;

  function xpAudio(name) {
    const audio = new Audio("sound/" + encodeURIComponent(name) + ".mp3");
    audio.preload = "none";
    return audio;
  }

  function parkImages(root) {
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll("img[src]"), (img) => {
      if (!img.getAttribute("data-src")) img.setAttribute("data-src", img.getAttribute("src"));
      img.removeAttribute("src");
    });
  }

  let laptopMediaReady = false;

  function setImageSrc(img, url) {
    if (!img || !url) return;
    img.setAttribute("data-src", url);
    if (laptopMediaReady) img.src = url;
  }

  function hydrateImages(root) {
    if (!root) return;
    if (root === modal) laptopMediaReady = true;
    Array.prototype.forEach.call(root.querySelectorAll("img[data-src]"), (img) => {
      if (!img.getAttribute("src")) img.src = img.getAttribute("data-src");
    });
    if (root === modal) preloadLaptopUi();
  }

  const xpStartSound = xpAudio("Windows XP Start");
  const xpMinimizeSound = xpAudio("Windows XP Minimize");
  const xpMenuSound = xpAudio("Windows XP Menu Command");

  function playXpSound(audio) {
    audio.currentTime = 0;
    const pending = audio.play();
    if (pending && typeof pending.catch === "function") pending.catch(function () {});
  }

  const TASKBAR_RATIO = 62 / 1786;
  const NOTE_SCALE = 1.4;
  const COL_ORIGIN = 3.634;
  const COL_PITCH = 11.8;
  const ROW_ORIGINS = [7.63, 28.713, 48.631, 68.95];

  function iconButton(kind, label, file, row) {
    return (
      '<button class="desktop-icon desktop-icon-' + kind + '" type="button" aria-label="' + label + '" data-col="0" data-row="' + row + '">' +
        '<img data-src="assets/laptop/' + file + '" alt="" draggable="false">' +
      "</button>"
    );
  }

  const PROJECT_W = 1272;
  const PROJECT_H = 788;
  const WIN_BTN = 32;
  const WIN_BTN_TOP = 9;

  function projectItem(kind, label, file) {
    return (
      '<button class="project-item project-item-' + kind + '" type="button" aria-label="' + label + '">' +
        '<img class="project-item-idle" data-src="assets/laptop/' + file + '.png" alt="" draggable="false">' +
        '<img class="project-item-hover" data-src="assets/laptop/' + file + '-hover.png" alt="" draggable="false">' +
      "</button>"
    );
  }

  function winButton(kind, label, x) {
    const left = (x / PROJECT_W) * 100;
    const top = (WIN_BTN_TOP / PROJECT_H) * 100;
    const width = (WIN_BTN / PROJECT_W) * 100;
    const height = (WIN_BTN / PROJECT_H) * 100;
    function stateImg(state) {
      return (
        '<img class="win-btn-state state-' + state + '" data-src="assets/laptop/win-' + kind + "-" + state +
        '.png" alt="" draggable="false">'
      );
    }
    return (
      '<button class="win-btn win-btn-' + kind + '" type="button" aria-label="' + label +
      '" style="left:' + left.toFixed(4) + "%;top:" + top.toFixed(4) + "%;width:" + width.toFixed(4) +
      "%;height:" + height.toFixed(4) + '%">' +
        stateImg("inactive") +
        stateImg("hover") +
        stateImg("active") +
      "</button>"
    );
  }

  const modal = document.createElement("div");
  modal.className = "laptop-modal";
  modal.id = "laptop-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "false");
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("aria-label", "Laptop");
  modal.innerHTML =
    '<div class="laptop-modal-scene">' +
      '<div class="laptop-modal-pop">' +
        '<button class="laptop-modal-close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
            '<path d="M7 7l14 14M21 7L7 21" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"></path>' +
          "</svg>" +
        "</button>" +
        '<div class="laptop-frame">' +
          '<img class="laptop-shell" data-src="assets/laptop/laptop-template.png" alt="" draggable="false">' +
          '<div class="laptop-screen">' +
            '<img class="laptop-wallpaper" data-src="assets/laptop/wallpaper-bkg.png" alt="" draggable="false">' +
            '<div class="laptop-desktop">' +
              '<div class="desktop-items">' +
                iconButton("projects", "My Projects", "folder-projects.png", 0) +
                iconButton("resume", "My Resume", "folder-resume.png", 1) +
                iconButton("contact", "Contact Me", "folder-contact.png", 2) +
                iconButton("website", "My Website", "internet-explorer.png", 3) +
                '<div class="desktop-note">' +
                  '<img data-src="assets/laptop/sticky-note.png" alt="" draggable="false">' +
                  '<div class="desktop-note-header"></div>' +
                  '<textarea class="desktop-note-body" aria-label="Sticky note" spellcheck="false"></textarea>' +
                  '<button class="desktop-note-close" type="button" aria-label="Close sticky note"></button>' +
                "</div>" +
              "</div>" +
              '<div class="laptop-window-clip">' +
                '<div class="projects-window" role="region" aria-label="My Projects" aria-hidden="true">' +
                  '<img class="projects-window-frame" data-src="assets/laptop/project-min.png" alt="" draggable="false">' +
                  '<div class="projects-titlebar"></div>' +
                  '<button class="win-menu-btn win-menu-btn-file" type="button" aria-label="File" aria-expanded="false"></button>' +
                  '<button class="win-menu-btn win-menu-btn-view" type="button" aria-label="View" aria-expanded="false"></button>' +
                  '<div class="win-menu win-menu-file" role="menu" aria-label="File">' +
                    '<img class="win-menu-image" data-src="assets/laptop/file-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-exit" type="button" role="menuitem" aria-label="Exit">' +
                      '<img data-src="assets/laptop/hover-selection-exit.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  '<div class="win-menu win-menu-view" role="menu" aria-label="View">' +
                    '<img class="win-menu-image" data-src="assets/laptop/view-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-max" type="button" role="menuitem" aria-label="Maximize">' +
                      '<img data-src="assets/laptop/hover-selection-max.png" alt="" draggable="false">' +
                    "</button>" +
                    '<button class="win-menu-row win-menu-min" type="button" role="menuitem" aria-label="Minimize">' +
                      '<img data-src="assets/laptop/hover-selection-min.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  projectItem("aca", "ACA", "folder-aca") +
                  projectItem("ogm", "Ocean Gate Ministries", "folder-ogm") +
                  projectItem("bd", "Blind Dog", "folder-bd") +
                  winButton("min", "Minimize", 1152) +
                  winButton("max", "Maximize", 1188) +
                  winButton("close", "Close", 1224) +
                "</div>" +
                '<div class="internet-website" role="region" aria-label="My Website" aria-hidden="true">' +
                  '<img class="internet-website-frame" data-src="assets/laptop/folder-website-min.png" alt="" draggable="false">' +
                  '<button class="internet-website-viewport" type="button" aria-label="Return to home"></button>' +
                  '<div class="projects-titlebar"></div>' +
                  '<button class="win-menu-btn win-menu-btn-file" type="button" aria-label="File" aria-expanded="false"></button>' +
                  '<button class="win-menu-btn win-menu-btn-view" type="button" aria-label="View" aria-expanded="false"></button>' +
                  '<div class="win-menu win-menu-file" role="menu" aria-label="File">' +
                    '<img class="win-menu-image" data-src="assets/laptop/file-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-exit" type="button" role="menuitem" aria-label="Exit">' +
                      '<img data-src="assets/laptop/hover-selection-exit.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  '<div class="win-menu win-menu-view" role="menu" aria-label="View">' +
                    '<img class="win-menu-image" data-src="assets/laptop/view-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-max" type="button" role="menuitem" aria-label="Maximize">' +
                      '<img data-src="assets/laptop/hover-selection-max.png" alt="" draggable="false">' +
                    "</button>" +
                    '<button class="win-menu-row win-menu-min" type="button" role="menuitem" aria-label="Minimize">' +
                      '<img data-src="assets/laptop/hover-selection-min.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  winButton("min", "Minimize", 2085) +
                  winButton("max", "Maximize", 2149) +
                  winButton("close", "Close", 2214) +
                "</div>" +
                '<div class="resume-window" role="region" aria-label="My Resume" aria-hidden="true">' +
                  '<img class="resume-window-frame" data-src="assets/laptop/folder-resume-min.png" alt="" draggable="false">' +
                  '<img class="resume-doc" data-src="assets/laptop/resume_pic.png" alt="" draggable="false">' +
                  '<div class="projects-titlebar"></div>' +
                  '<button class="win-menu-btn win-menu-btn-file" type="button" aria-label="File" aria-expanded="false"></button>' +
                  '<button class="win-menu-btn win-menu-btn-view" type="button" aria-label="View" aria-expanded="false"></button>' +
                  '<div class="win-menu win-menu-file" role="menu" aria-label="File">' +
                    '<img class="win-menu-image" data-src="assets/laptop/file-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-exit" type="button" role="menuitem" aria-label="Exit">' +
                      '<img data-src="assets/laptop/hover-selection-exit.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  '<div class="win-menu win-menu-view" role="menu" aria-label="View">' +
                    '<img class="win-menu-image" data-src="assets/laptop/view-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-max" type="button" role="menuitem" aria-label="Maximize">' +
                      '<img data-src="assets/laptop/hover-selection-max.png" alt="" draggable="false">' +
                    "</button>" +
                    '<button class="win-menu-row win-menu-min" type="button" role="menuitem" aria-label="Minimize">' +
                      '<img data-src="assets/laptop/hover-selection-min.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  winButton("min", "Minimize", 1051) +
                  winButton("max", "Maximize", 1117) +
                  winButton("close", "Close", 1183) +
                  '<span class="resume-zoom-flicker" aria-hidden="true">' +
                    '<img data-src="assets/laptop/zoom-flicker.png" alt="" draggable="false">' +
                  "</span>" +
                  '<button class="resume-tool resume-tool-zoom" type="button" aria-label="Zoom">' +
                    '<img data-src="assets/laptop/zoom-hover.png" alt="" draggable="false">' +
                  "</button>" +
                  '<button class="resume-tool resume-tool-save" type="button" aria-label="Save">' +
                    '<img data-src="assets/laptop/save-hover.png" alt="" draggable="false">' +
                  "</button>" +
                  '<button class="resume-tool resume-tool-contact" type="button" aria-label="Contact Me">' +
                    '<img data-src="assets/laptop/contact-hover.png" alt="" draggable="false">' +
                  "</button>" +
                "</div>" +
                '<div class="contact-window" role="region" aria-label="Contact Me" aria-hidden="true">' +
                  '<img class="contact-window-frame" data-src="assets/laptop/folder-contact-min.png" alt="" draggable="false">' +
                  '<form class="contact-form" novalidate>' +
                    '<input type="hidden" name="to" value="Beverly Li &lt;beverlyruanli@hotmail.com&gt;">' +
                    '<input class="contact-field contact-from" type="email" name="from" placeholder="Your email address" autocomplete="email" aria-label="From" spellcheck="false">' +
                    '<input class="contact-field contact-subject" type="text" name="subject" placeholder="Subject of your message" autocomplete="off" aria-label="Subject">' +
                    '<textarea class="contact-field contact-body" name="body" aria-label="Message" spellcheck="true"></textarea>' +
                    '<button class="contact-tool contact-tool-send" type="submit" aria-label="Send Message">' +
                      '<img data-src="assets/laptop/send-message-hover.png" alt="" draggable="false">' +
                    "</button>" +
                    '<button class="contact-tool contact-tool-new" type="button" aria-label="New Message">' +
                      '<img data-src="assets/laptop/new-message-hover.png" alt="" draggable="false">' +
                    "</button>" +
                  "</form>" +
                  '<div class="contact-chrome-mask" aria-hidden="true"></div>' +
                  '<div class="projects-titlebar"></div>' +
                  '<button class="win-menu-btn win-menu-btn-file" type="button" aria-label="File" aria-expanded="false"></button>' +
                  '<button class="win-menu-btn win-menu-btn-view" type="button" aria-label="View" aria-expanded="false"></button>' +
                  '<div class="win-menu win-menu-file" role="menu" aria-label="File">' +
                    '<img class="win-menu-image" data-src="assets/laptop/file-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-exit" type="button" role="menuitem" aria-label="Exit">' +
                      '<img data-src="assets/laptop/hover-selection-exit.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  '<div class="win-menu win-menu-view" role="menu" aria-label="View">' +
                    '<img class="win-menu-image" data-src="assets/laptop/view-options.png" alt="" draggable="false">' +
                    '<button class="win-menu-row win-menu-max" type="button" role="menuitem" aria-label="Maximize">' +
                      '<img data-src="assets/laptop/hover-selection-max.png" alt="" draggable="false">' +
                    "</button>" +
                    '<button class="win-menu-row win-menu-min" type="button" role="menuitem" aria-label="Minimize">' +
                      '<img data-src="assets/laptop/hover-selection-min.png" alt="" draggable="false">' +
                    "</button>" +
                  "</div>" +
                  winButton("min", "Minimize", 1286) +
                  winButton("max", "Maximize", 1352) +
                  winButton("close", "Close", 1417) +
                "</div>" +
              "</div>" +
            "</div>" +
            '<img class="laptop-taskbar" data-src="assets/laptop/taskbar.png" alt="" draggable="false">' +
            '<button class="tray-toggle" type="button" aria-label="Tray" aria-pressed="false">' +
              '<img data-src="assets/laptop/taskbar-inactive.png" alt="" draggable="false">' +
            "</button>" +
            '<div class="taskbar-clock"><span class="taskbar-clock-time"></span></div>' +
            '<button class="program-tab" type="button" aria-label="My Projects" aria-hidden="true" aria-pressed="false">' +
              '<img class="program-tab-state state-inactive" data-src="assets/laptop/program-tab-inactive.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-hover" data-src="assets/laptop/program-tab-hover.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-active" data-src="assets/laptop/program-tab-active.png" alt="" draggable="false">' +
            "</button>" +
            '<button class="program-tab program-tab-website" type="button" aria-label="My Website" aria-hidden="true" aria-pressed="false">' +
              '<img class="program-tab-state state-inactive" data-src="assets/laptop/ie-tab-inactive.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-hover" data-src="assets/laptop/ie-tab-hover.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-active" data-src="assets/laptop/ie-tab-active.png" alt="" draggable="false">' +
            "</button>" +
            '<button class="program-tab program-tab-resume" type="button" aria-label="My Resume" aria-hidden="true" aria-pressed="false">' +
              '<img class="program-tab-state state-inactive" data-src="assets/laptop/resume-start-inactive.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-hover" data-src="assets/laptop/resume-tab-hover.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-active" data-src="assets/laptop/resume-tab-active.png" alt="" draggable="false">' +
            "</button>" +
            '<button class="program-tab program-tab-contact" type="button" aria-label="Contact Me" aria-hidden="true" aria-pressed="false">' +
              '<img class="program-tab-state state-inactive" data-src="assets/laptop/contact-tab-inactive.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-hover" data-src="assets/laptop/contact-tab-hover.png" alt="" draggable="false">' +
              '<img class="program-tab-state state-active" data-src="assets/laptop/contact-tab-active.png" alt="" draggable="false">' +
            "</button>" +
            '<button class="start-button" type="button" aria-label="Start" aria-expanded="false"></button>' +
            '<div class="start-menu" role="menu" aria-label="Start menu"></div>' +
            '<div class="start-flyout" aria-hidden="true"></div>' +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>";
  parkImages(modal);
  document.body.appendChild(modal);

  if (!document.querySelector("link[data-aca-fonts]")) {
    const acaFonts = document.createElement("link");
    acaFonts.rel = "stylesheet";
    acaFonts.setAttribute("data-aca-fonts", "");
    acaFonts.href = "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;600;700&family=Libre+Bodoni:ital,wght@1,600&display=swap";
    document.head.appendChild(acaFonts);
  }

  const acaModal = document.createElement("div");
  acaModal.className = "aca-modal";
  acaModal.id = "aca-modal";
  acaModal.setAttribute("role", "dialog");
  acaModal.setAttribute("aria-modal", "false");
  acaModal.setAttribute("aria-hidden", "true");
  acaModal.setAttribute("aria-label", "ACA case study");
  function acaNavItem(id, label, active) {
    return (
      '<button class="aca-nav-item' + (active ? " is-active" : "") + '" type="button" data-aca-target="' + id + '">' +
        '<span class="aca-nav-dot" aria-hidden="true"></span>' +
        "<span>" + label + "</span>" +
      "</button>"
    );
  }

  function acaSection(id, title) {
    return (
      '<section class="aca-section" id="' + id + '">' +
        "<h2>" + title + "</h2>" +
      "</section>"
    );
  }

  acaModal.innerHTML =
    '<div class="aca-modal-scene">' +
      '<div class="aca-modal-pop">' +
        '<button class="aca-modal-close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
            '<path d="M7 7l14 14M21 7L7 21" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"></path>' +
          "</svg>" +
        "</button>" +
        '<div class="aca-viewer">' +
          '<nav class="aca-nav" aria-label="ACA case study sections" hidden>' +
            acaNavItem("aca-overview", "Overview", true) +
            acaNavItem("aca-problem", "Problem", false) +
            acaNavItem("aca-research", "Research", false) +
            acaNavItem("aca-process", "Process", false) +
            acaNavItem("aca-results", "Results", false) +
            acaNavItem("aca-reflections", "Reflections", false) +
          "</nav>" +
          '<article class="aca-case" hidden>' +
            '<section class="aca-hero" id="aca-overview">' +
              '<div class="aca-hero-copy">' +
                '<div class="aca-hero-brand">' +
                  '<img class="aca-hero-logo" data-src="assets/laptop/ACA/aca-logo.svg" alt="ACA" draggable="false">' +
                  "<p>Architectural Construction Alliance</p>" +
                "</div>" +
                "<h1>Bridging Speed &amp; Clarity</h1>" +
                '<ul class="aca-hero-badges">' +
                  '<li class="is-shipped"><span class="aca-badge-dot" aria-hidden="true"></span><span>SHIPPED</span></li>' +
                  "<li><span>PRODUCT DESIGNER</span></li>" +
                  "<li><span>CALCULATOR</span></li>" +
                "</ul>" +
                '<p class="aca-tldr-label">TL;DR</p>' +
                '<p class="aca-tldr">I designed a cost calculator to take the guesswork out of early renovation budgeting for Los Angeles homeowners. By cutting down estimation time for both homeowners and builders, the tool helped turn slow weeks into <strong>2–3 new qualified project leads per week</strong>.</p>' +
                '<dl class="aca-meta">' +
                  "<div><dt>MY ROLE</dt><dd>Product Designer</dd></div>" +
                  "<div><dt>TIMELINE</dt><dd>3 Months, Spring 2025</dd></div>" +
                  "<div><dt>TEAM</dt><dd>1 Product Manager<br>1 Software Developer<br>1 Content Designer</dd></div>" +
                  "<div><dt>TOOLS</dt><dd>Figma<br>Adobe Photoshop<br>ChatGPT<br>Wordpress</dd></div>" +
                "</dl>" +
              "</div>" +
              '<figure class="aca-hero-phone">' +
                '<img data-src="assets/laptop/ACA/mobile-sample.gif" alt="Select Desired Services, 0 of 7 Disciplines Selected" draggable="false">' +
              "</figure>" +
            "</section>" +
            '<section class="aca-section aca-problem" id="aca-problem">' +
              '<div class="aca-problem-header">' +
                '<p class="aca-problem-kicker">PROBLEM</p>' +
                '<div class="aca-problem-heading">' +
                  '<span class="aca-problem-rule" aria-hidden="true"></span>' +
                  "<h2>Homeowners &amp; Builders lacked a shared cost baseline</h2>" +
                "</div>" +
              "</div>" +
              '<div class="aca-problem-copy">' +
                "<p>In order to estimate a build or remodel, Los Angeles homeowners had to chase scattered contractor quotes creating a <strong>slow, confusing experience</strong> with inconsistent pricing.</p>" +
                "<p>I was tasked with designing a guided cost calculator where homeowners could get a fast, transparent base estimate and builders could connect with budget aligned leads.</p>" +
                '<p class="aca-problem-constraints">DESIGN CONSTRAINTS</p>' +
                '<ul class="aca-constraint-list">' +
                  "<li>" +
                    '<img data-src="assets/laptop/ACA/balance-icon.svg" alt="" draggable="false">' +
                    "<span>Balance simplicity for homeowners with accurate lead data for builders</span>" +
                  "</li>" +
                  "<li>" +
                    '<img data-src="assets/laptop/ACA/narrow-icon.svg" alt="" draggable="false">' +
                    "<span>Keep the questionnaire short so complex scopes don't overwhelm users</span>" +
                  "</li>" +
                "</ul>" +
              "</div>" +
            "</section>" +
            '<section class="aca-section aca-research" id="aca-research">' +
              '<div class="aca-research-header">' +
                '<p class="aca-research-kicker">RESEARCH</p>' +
                '<div class="aca-research-heading">' +
                  '<span class="aca-research-rule" aria-hidden="true"></span>' +
                  "<h2>Existing estimators felt either too vague or built only for contractors</h2>" +
                "</div>" +
              "</div>" +
              '<p class="aca-research-intro">I audited competing construction calculators and mapped out the experience of a typical Los Angeles homeowner. Most existing tools were either <strong>paid software built for pros</strong> or generic national calculators that ignored LA labor and material costs.</p>' +
              '<img class="aca-research-map" data-src="assets/laptop/ACA/user-journey-map.svg" alt="Michelle Tan user journey from opening the calculator to agreeing on a set number" draggable="false">' +
              '<p class="aca-research-transition">At the same time, interviews and early project scoping showed that homeowners weren\'t looking for a binding contract on day one, they wanted <strong>fast, trustworthy cost context</strong> so they could decide whether a project fit their budget before talking to a builder.</p>' +
              '<img class="aca-research-map aca-research-competitors" data-src="assets/laptop/ACA/competitors-map.svg" alt="Competitor comparison of ACA, STACK, Home-Cost, and Clear Estimates" draggable="false">' +
            "</section>" +
            '<section class="aca-section aca-process" id="aca-process">' +
              '<div class="aca-process-header">' +
                '<p class="aca-process-kicker">PROCESS</p>' +
                '<div class="aca-process-heading">' +
                  '<span class="aca-process-rule" aria-hidden="true"></span>' +
                  "<h2>Guiding estimate in 3 steps</h2>" +
                "</div>" +
              "</div>" +
              '<p class="aca-process-intro">Rather than building an overwhelming contractor takeoff form, I focused on the essential core loop guided project inputs, an itemized cost breakdown, and a low-friction lead capture step backed by three key UI decisions:</p>' +
              '<div class="aca-process-step" data-aca-lofi-stagger>' +
                '<p class="aca-process-index">01</p>' +
                '<div class="aca-process-main">' +
                  '<div class="aca-process-copy">' +
                    "<h3>Bite-Sized Inputs &amp; Quick Ranges</h3>" +
                    "<p>Broke project scoping into clear, progressive steps with quick-range presets so homeowners don't feel overwhelmed by technical jargon or long questionnaires.</p>" +
                  "</div>" +
                  '<div class="aca-process-shots aca-process-shots-lofi">' +
                    '<img data-src="assets/laptop/ACA/lofi 1.png" alt="Lo-fi Select Project Type screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/lofi 2.png" alt="Lo-fi lot size and quick range screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/lofi 3.png" alt="Lo-fi finish tier selection screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/lofi 4.png" alt="Lo-fi Select Desired Services screen" draggable="false">' +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="aca-process-step" data-aca-hifi-stagger>' +
                '<p class="aca-process-index">02</p>' +
                '<div class="aca-process-main">' +
                  '<div class="aca-process-copy">' +
                    "<h3>Visual Finish Tiers</h3>" +
                    "<p>Structured cards with plain language expectations so non experts can self select realistically without needing contractor experience.</p>" +
                  "</div>" +
                  '<div class="aca-process-shots aca-process-shots-hifi">' +
                    '<img data-src="assets/laptop/ACA/hifi 1.png" alt="Hi-fi project type screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/hifi 2.png" alt="Hi-fi lot size and quick size preset screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/hifi 3.png" alt="Hi-fi project style and finish tier screen" draggable="false">' +
                    '<img data-src="assets/laptop/ACA/hifi 4.png" alt="Hi-fi Select Desired Services screen" draggable="false">' +
                  "</div>" +
                "</div>" +
              "</div>" +
              '<div class="aca-process-step" data-aca-merge-stagger>' +
                '<p class="aca-process-index">03</p>' +
                '<div class="aca-process-main">' +
                  '<div class="aca-process-copy">' +
                    "<h3>Transparent Breakdown Before Lead Capture</h3>" +
                    "<p>Paired a clear preliminary estimate and cost-driver breakdown so users see genuine value before sharing contact details:</p>" +
                  "</div>" +
                  '<div class="aca-process-shots aca-process-shots-single">' +
                    '<div class="aca-hifi5-frame">' +
                      '<img data-src="assets/laptop/ACA/hifi 5.png" alt="Hi-fi estimate breakdown screen" draggable="false">' +
                      '<span class="aca-hifi5-valuation" aria-hidden="true">$0.00</span>' +
                    "</div>" +
                  "</div>" +
                "</div>" +
              "</div>" +
            "</section>" +
            '<section class="aca-section aca-metrics" id="aca-results">' +
              '<div class="aca-metrics-header">' +
                '<p class="aca-metrics-kicker">ROLLOUT &amp; METRICS</p>' +
                '<div class="aca-metrics-heading">' +
                  '<span class="aca-metrics-rule" aria-hidden="true"></span>' +
                  "<h2>Validating locally before scaling across ACA's channels</h2>" +
                "</div>" +
              "</div>" +
              '<p class="aca-metrics-intro">To test real world conversion without heavy upfront ad spend, we rolled out the calculator in phases, starting with a local QR-code pilot at Los Angeles rebuild events before launching on ACA’s site.</p>' +
              '<div class="aca-metrics-impact">' +
                '<div class="aca-metrics-stat">' +
                  '<p class="aca-metrics-value">2–3</p>' +
                  '<p class="aca-metrics-caption">New qualified leads / week</p>' +
                "</div>" +
                '<span class="aca-metrics-impact-rule" aria-hidden="true"></span>' +
                '<p class="aca-metrics-takeaway">Cutting down back-and-forth estimation time helped turn zero-inquiry weeks into consistent weekly consultation leads</p>' +
              "</div>" +
              '<div class="aca-metrics-framework">' +
                '<p class="aca-metrics-framework-kicker">MEASUREMENT FRAMEWORK</p>' +
                '<dl class="aca-metrics-rows">' +
                  "<div><dt>North Star</dt><dd>Completed calculator estimates that convert into booked consultation requests.</dd></div>" +
                  "<div><dt>Leading</dt><dd>QR Scans, calculator start rate, completion rate, ‘Book Consultation’ clicks</dd></div>" +
                  "<div><dt>Lagging</dt><dd>Weekly consultation requests, signed projects from calculator leads average project value</dd></div>" +
                  "<div><dt>Guardrails</dt><dd>Form drop-off before completion, error/loading rates, inaccurate estimate reports</dd></div>" +
                "</dl>" +
              "</div>" +
            "</section>" +
            '<section class="aca-section aca-reflections" id="aca-reflections">' +
              '<p class="aca-reflections-kicker">REFLECTIONS</p>' +
              '<div class="aca-reflections-list">' +
                '<div class="aca-reflection">' +
                  '<img class="aca-reflection-icon" data-src="assets/laptop/ACA/shape-icon.svg" alt="" draggable="false">' +
                  "<h3>Shared Language</h3>" +
                  "<p>Cutting down estimation time helped builders and homeowners align faster on real project needs without getting bogged down in early back and forth.</p>" +
                "</div>" +
                '<div class="aca-reflection">' +
                  '<img class="aca-reflection-icon" data-src="assets/laptop/ACA/room-icon.svg" alt="" draggable="false">' +
                  "<h3>Room to breath</h3>" +
                  "<p>Fewer upfront questions kept the flow lightweight and made renovation choices easier for homeowners to navigate with confidence.</p>" +
                "</div>" +
                '<div class="aca-reflection">' +
                  '<img class="aca-reflection-icon" data-src="assets/laptop/ACA/steady-icon.svg" alt="" draggable="false">' +
                  "<h3>Steady Iteration</h3>" +
                  "<p>Refining how information was paced through feedback helped turn slow weeks into 2 – 3 qualified project leads per week.</p>" +
                "</div>" +
              "</div>" +
            "</section>" +
            '<section class="aca-footer" id="aca-footer" aria-label="More projects">' +
              '<img class="aca-footer-thanks" data-src="assets/laptop/ACA/thankyou_text.svg" alt="thanks for making it this far" draggable="false">' +
              '<span class="aca-footer-rule" aria-hidden="true"></span>' +
              '<div class="aca-footer-cards">' +
                '<button class="aca-footer-card" type="button" data-aca-next="OGM-exp.png" aria-label="Ocean Gate Ministries">' +
                  '<img class="aca-footer-card-media" data-src="assets/laptop/ACA/ogm_card.png" alt="" draggable="false">' +
                  '<span class="aca-footer-card-meta">' +
                    '<span class="aca-footer-card-brand">' +
                      '<img class="aca-footer-card-icon" data-src="assets/laptop/ACA/ogm_icon.png" alt="" draggable="false">' +
                      "<span>Ocean Gate Ministries</span>" +
                    "</span>" +
                    '<span class="aca-footer-card-shipped"><span class="aca-footer-card-dot" aria-hidden="true"></span><span>SHIPPED</span></span>' +
                  "</span>" +
                "</button>" +
                '<button class="aca-footer-card" type="button" data-aca-next="BD-exp.png" aria-label="Blind Dog Coffee">' +
                  '<img class="aca-footer-card-media" data-src="assets/laptop/ACA/bd_card.png" alt="" draggable="false">' +
                  '<span class="aca-footer-card-meta">' +
                    '<span class="aca-footer-card-brand">' +
                      '<img class="aca-footer-card-icon" data-src="assets/laptop/ACA/bd_icon.png" alt="" draggable="false">' +
                      "<span>Blind Dog Coffee</span>" +
                    "</span>" +
                    '<span class="aca-footer-card-shipped"><span class="aca-footer-card-dot" aria-hidden="true"></span><span>SHIPPED</span></span>' +
                  "</span>" +
                "</button>" +
              "</div>" +
            "</section>" +
          "</article>" +
          '<img class="aca-sheet" data-file="OGM-exp.png" data-src="assets/laptop/OGM-exp.png" alt="" draggable="false" hidden>' +
          '<img class="aca-sheet" data-file="BD-exp.png" data-src="assets/laptop/BD-exp.png" alt="" draggable="false" hidden>' +
        "</div>" +
      "</div>" +
    "</div>";
  document.body.appendChild(acaModal);

  const resumeView = document.createElement("div");
  resumeView.className = "aca-modal resume-view-modal";
  resumeView.id = "resume-view-modal";
  resumeView.setAttribute("role", "dialog");
  resumeView.setAttribute("aria-modal", "false");
  resumeView.setAttribute("aria-hidden", "true");
  resumeView.setAttribute("aria-label", "My Resume");
  resumeView.innerHTML =
    '<div class="aca-modal-scene">' +
      '<div class="aca-modal-pop">' +
        '<button class="aca-modal-close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
            '<path d="M7 7l14 14M21 7L7 21" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round"></path>' +
          "</svg>" +
        "</button>" +
        '<a class="resume-view-download" href="assets/id/Beverly_Li_Resume.pdf" download="Beverly_Li_Resume.pdf" aria-label="Download resume">' +
          '<svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">' +
            '<path d="M14 5v12M8.5 12.5 14 18l5.5-5.5M6 22h16" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"></path>' +
          "</svg>" +
        "</a>" +
        '<div class="aca-viewer">' +
          '<img class="aca-sheet" data-src="assets/laptop/resume_pic.png" alt="My Resume" draggable="false">' +
        "</div>" +
      "</div>" +
    "</div>";
  parkImages(resumeView);
  document.body.appendChild(resumeView);
  const resumeViewClose = resumeView.querySelector(".aca-modal-close");
  const resumeViewScene = resumeView.querySelector(".aca-modal-scene");
  const resumeViewSheet = resumeView.querySelector(".aca-sheet");
  function warmResumeSheet() {
    if (!resumeViewSheet) return;
    hydrateImages(resumeView);
    if (resumeViewSheet.decode) resumeViewSheet.decode().catch(() => {});
  }
  const acaClose = acaModal.querySelector(".aca-modal-close");
  const acaScene = acaModal.querySelector(".aca-modal-scene");
  const acaSheets = Array.prototype.slice.call(acaModal.querySelectorAll(".aca-sheet"));
  const acaCase = acaModal.querySelector(".aca-case");
  const acaNav = acaModal.querySelector(".aca-nav");
  const acaNavItems = acaNav ? Array.prototype.slice.call(acaNav.querySelectorAll(".aca-nav-item")) : [];
  const acaSections = acaCase ? Array.prototype.slice.call(acaCase.querySelectorAll(".aca-hero, .aca-section")) : [];

  const closeButton = modal.querySelector(".laptop-modal-close");
  const desktop = modal.querySelector(".laptop-desktop");
  const note = modal.querySelector(".desktop-note");
  const noteClose = modal.querySelector(".desktop-note-close");
  const noteBody = modal.querySelector(".desktop-note-body");
  const NOTE_DEFAULT = "Welcome to my mini laptop!\n\nI've loaded up the essentials first, and I'm still building and adding more of my personality along the way.\n\n  ∧,,,∧\n(  • · • )\n /   づ♡\n\nI hope you enjoy it ~";
  if (noteBody) noteBody.value = NOTE_DEFAULT;
  const icons = Array.prototype.slice.call(modal.querySelectorAll(".desktop-icon"));
  const dragItems = modal.querySelectorAll(".desktop-icon, .desktop-note");
  let dragDepth = 3;

  if (desktop) desktop.style.setProperty("--note-scale", String(NOTE_SCALE));

  const startButton = modal.querySelector(".start-button");
  const startMenu = modal.querySelector(".start-menu");
  const startFlyout = modal.querySelector(".start-flyout");
  const taskbarClock = modal.querySelector(".taskbar-clock-time");
  const trayToggle = modal.querySelector(".tray-toggle");
  const trayIcon = trayToggle ? trayToggle.querySelector("img") : null;
  let trayOpen = false;
  let clockTimer = 0;

  function setTray(open) {
    trayOpen = open;
    if (!trayToggle || !trayIcon) return;
    setImageSrc(trayIcon, open ? "assets/laptop/taskbar-active.png" : "assets/laptop/taskbar-inactive.png");
    trayToggle.setAttribute("aria-pressed", open ? "true" : "false");
  }

  function renderClock() {
    if (!taskbarClock) return;
    const now = new Date();
    let hours = now.getHours();
    const suffix = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    if (hours === 0) hours = 12;
    const hh = (hours < 10 ? "0" : "") + hours;
    const mm = (now.getMinutes() < 10 ? "0" : "") + now.getMinutes();
    taskbarClock.textContent = hh + ":" + mm + " " + suffix;
  }

  function startClock() {
    renderClock();
    if (clockTimer) return;
    clockTimer = window.setInterval(renderClock, 1000);
  }

  function stopClock() {
    if (!clockTimer) return;
    window.clearInterval(clockTimer);
    clockTimer = 0;
  }

  renderClock();

  const MENU_W = 772;
  const MENU_H = 1116;

  function menuRow(x, y, w, h, action, file, label) {
    const left = (x / MENU_W) * 100;
    const top = (y / MENU_H) * 100;
    const width = (w / MENU_W) * 100;
    const height = (h / MENU_H) * 100;
    return (
      '<button class="menu-row" type="button" role="menuitem" data-action="' + action +
      '" aria-label="' + label + '" style="left:' + left.toFixed(3) + "%;top:" + top.toFixed(3) +
      "%;width:" + width.toFixed(3) + "%;height:" + height.toFixed(3) + '%">' +
      '<img class="menu-row-hover" data-src="assets/laptop/' + file + '" alt="" draggable="false">' +
      "</button>"
    );
  }

  if (startMenu) {
    startMenu.innerHTML =
      '<img class="start-menu-image" data-src="assets/laptop/start-menu.png" alt="" draggable="false">' +
      menuRow(20, 146, 360, 72, "internet", "internet-explorer-start-hover.png", "Internet") +
      menuRow(20, 218, 360, 72, "email", "mail-start-hover.png", "E-Mails") +
      menuRow(16, 302, 352, 80, "projects", "projects-start-hover.png", "My Projects") +
      menuRow(16, 383, 352, 76, "resume", "resume-start-hover.png", "My Resume") +
      menuRow(392, 148, 352, 52, "instagram", "instagram-start-hover.png", "Instagram") +
      menuRow(392, 213, 352, 52, "linkedin", "linkedin-start-hover.png", "Linkedin") +
      menuRow(392, 290, 352, 52, "recent", "recently-used-start-hover.png", "Recently Used");
  }

  if (startFlyout) {
    startFlyout.innerHTML =
      '<img class="start-flyout-image" data-src="assets/laptop/recently-used.png" alt="" draggable="false">';
  }

  function closeFlyout() {
    if (startFlyout) startFlyout.classList.remove("is-open");
  }

  function openFlyout() {
    if (startMenu && startMenu.classList.contains("is-open") && startFlyout) startFlyout.classList.add("is-open");
  }

  function closeStartMenu() {
    closeFlyout();
    if (!startMenu) return;
    startMenu.classList.remove("is-open");
    if (startButton) {
      startButton.classList.remove("is-open");
      startButton.setAttribute("aria-expanded", "false");
    }
  }

  function toggleStartMenu() {
    if (!startMenu || !startButton) return;
    const open = !startMenu.classList.contains("is-open");
    if (!open) closeFlyout();
    startMenu.classList.toggle("is-open", open);
    startButton.classList.toggle("is-open", open);
    startButton.setAttribute("aria-expanded", open ? "true" : "false");
  }

  const projectsWindow = modal.querySelector(".projects-window");
  const projectsIcon = modal.querySelector(".desktop-icon-projects");
  const projectsTab = modal.querySelector(".program-tab");

  function preloadLaptopUi() {
    if (preloadLaptopUi.done) return;
    preloadLaptopUi.done = true;
    [
    "project-min.png",
    "win-min-inactive.png",
    "win-min-hover.png",
    "win-min-active.png",
    "win-max-inactive.png",
    "win-max-hover.png",
    "win-max-active.png",
    "win-close-inactive.png",
    "win-close-hover.png",
    "win-close-active.png",
    "win-restore-inactive.png",
    "win-restore-hover.png",
    "win-restore-active.png",
    "project-max.png",
    "program-tab-inactive.png",
    "program-tab-hover.png",
    "program-tab-active.png",
    "ie-tab-inactive.png",
    "ie-tab-hover.png",
    "ie-tab-active.png",
    "folder-resume-min.png",
    "folder-resum-max.png",
    "resume-start-inactive.png",
    "resume-tab-hover.png",
    "resume-tab-active.png",
    "zoom-hover.png",
    "zoom-flicker.png",
    "resume_pic.png",
    "save-hover.png",
    "contact-hover.png",
    "file-options.png",
    "hover-selection-exit.png",
    "view-options.png",
    "hover-selection-max.png",
    "hover-selection-min.png",
    "folder-aca.png",
    "folder-aca-hover.png",
    "folder-ogm.png",
    "folder-ogm-hover.png",
    "folder-bd.png",
    "folder-bd-hover.png",
    "folder-website-min.png",
    "folder-website-max.png",
    "folder-contact-min.png",
    "folder-contact-max.png",
    "contact-tab-inactive.png",
    "contact-tab-hover.png",
    "contact-tab-active.png",
    "send-message-hover.png",
    "new-message-hover.png"
    ].forEach((file) => {
      const img = new Image();
      img.src = "assets/laptop/" + file;
    });
  }

  const projectsFrame = projectsWindow ? projectsWindow.querySelector(".projects-window-frame") : null;
  const projectsMinBtn = projectsWindow ? projectsWindow.querySelector(".win-btn-min") : null;
  const projectsMaxBtn = projectsWindow ? projectsWindow.querySelector(".win-btn-max") : null;
  const projectsCloseBtn = projectsWindow ? projectsWindow.querySelector(".win-btn-close") : null;
  const fileMenuBtn = projectsWindow ? projectsWindow.querySelector(".win-menu-btn-file") : null;
  const viewMenuBtn = projectsWindow ? projectsWindow.querySelector(".win-menu-btn-view") : null;
  const fileMenu = projectsWindow ? projectsWindow.querySelector(".win-menu-file") : null;
  const viewMenu = projectsWindow ? projectsWindow.querySelector(".win-menu-view") : null;
  const fileExitRow = projectsWindow ? projectsWindow.querySelector(".win-menu-exit") : null;
  const viewMaxRow = projectsWindow ? projectsWindow.querySelector(".win-menu-max") : null;
  const viewMinRow = projectsWindow ? projectsWindow.querySelector(".win-menu-min") : null;
  let projectsSavedLeft = "";
  let projectsSavedTop = "";

  function placeWindowButton(button, x, y, w, h, imageW, imageH) {
    if (!button) return;
    button.style.left = ((x / imageW) * 100).toFixed(4) + "%";
    button.style.top = ((y / imageH) * 100).toFixed(4) + "%";
    button.style.width = ((w / imageW) * 100).toFixed(4) + "%";
    button.style.height = ((h / imageH) * 100).toFixed(4) + "%";
  }

  function syncViewOptions(windowEl) {
    if (!windowEl) return;
    const menu = windowEl.querySelector(".win-menu-view");
    if (!menu) return;
    const maximized = windowEl.classList.contains("is-maximized");
    menu.classList.toggle("is-max-disabled", maximized);
    menu.classList.toggle("is-min-disabled", !maximized);
    const maxRow = menu.querySelector(".win-menu-max");
    const minRow = menu.querySelector(".win-menu-min");
    if (maxRow) {
      maxRow.disabled = maximized;
      maxRow.setAttribute("aria-disabled", maximized ? "true" : "false");
    }
    if (minRow) {
      minRow.disabled = !maximized;
      minRow.setAttribute("aria-disabled", !maximized ? "true" : "false");
    }
  }

  function installViewOptionTints() {
    if (!document.getElementById("view-option-disabled")) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.classList.add("view-option-filter");
      const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
      filter.id = "view-option-disabled";
      filter.setAttribute("color-interpolation-filters", "sRGB");
      const matrix = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
      matrix.setAttribute("type", "matrix");
      matrix.setAttribute("values", "0.10850 0.10850 0.10850 0 0.67451 0.11373 0.11373 0.11373 0 0.65882 0.13333 0.13333 0.13333 0 0.60000 0 0 0 1 0");
      filter.appendChild(matrix);
      svg.appendChild(filter);
      modal.appendChild(svg);
    }
    modal.querySelectorAll(".win-menu-view").forEach((menu) => {
      if (menu.querySelector(".view-option-tint")) return;
      const image = menu.querySelector(".win-menu-image");
      ["max", "min"].forEach((kind) => {
        const tint = document.createElement("img");
        tint.className = "view-option-tint view-option-tint-" + kind;
        setImageSrc(tint, "assets/laptop/view-options.png");
        tint.alt = "";
        tint.draggable = false;
        tint.setAttribute("aria-hidden", "true");
        if (image) image.after(tint);
        else menu.appendChild(tint);
      });
    });
  }

  installViewOptionTints();

  function setWindowButtonImages(button, kind) {
    if (!button) return;
    const inactive = button.querySelector(".state-inactive");
    const hover = button.querySelector(".state-hover");
    const active = button.querySelector(".state-active");
    if (inactive) setImageSrc(inactive, "assets/laptop/win-" + kind + "-inactive.png");
    if (hover) setImageSrc(hover, "assets/laptop/win-" + kind + "-hover.png");
    if (active) setImageSrc(active, "assets/laptop/win-" + kind + "-active.png");
  }

  const MENU_SCALE = 0.5;

  function layoutMenusOn(target, imageW, imageH, fileBtn, viewBtn, fileMenuBox, viewMenuBox, menuScale) {
    const scale = menuScale == null ? Math.min(imageW / PROJECT_W, imageH / PROJECT_H) * MENU_SCALE : menuScale;
    placeWindowButton(target.fileBtn, fileBtn[0], fileBtn[1], fileBtn[2], fileBtn[3], imageW, imageH);
    placeWindowButton(target.viewBtn, viewBtn[0], viewBtn[1], viewBtn[2], viewBtn[3], imageW, imageH);
    placeWindowButton(target.fileMenu, fileMenuBox[0], fileMenuBox[1], 484 * scale, 288 * scale, imageW, imageH);
    placeWindowButton(target.viewMenu, viewMenuBox[0], viewMenuBox[1], 491 * scale, 187 * scale, imageW, imageH);
  }

  function layoutWindowMenus(imageW, imageH, fileBtn, viewBtn, fileMenuBox, viewMenuBox) {
    layoutMenusOn(
      { fileBtn: fileMenuBtn, viewBtn: viewMenuBtn, fileMenu: fileMenu, viewMenu: viewMenu },
      imageW, imageH, fileBtn, viewBtn, fileMenuBox, viewMenuBox
    );
  }

  function layoutLargeControls() {
    placeWindowButton(projectsMinBtn, 2439, 15, 69, 68, 2694, 1700);
    placeWindowButton(projectsMaxBtn, 2516, 15, 68, 68, 2694, 1700);
    placeWindowButton(projectsCloseBtn, 2592, 15, 69, 68, 2694, 1700);
    layoutWindowMenus(2694, 1700, [16, 100, 120, 84], [140, 100, 120, 84], [16, 184], [140, 184]);
    const maximized = projectsWindow && projectsWindow.classList.contains("is-maximized");
    if (projectsMaxBtn) {
      projectsMaxBtn.classList.toggle("is-restore", maximized);
      projectsMaxBtn.setAttribute("aria-label", maximized ? "Restore" : "Maximize");
    }
    setWindowButtonImages(projectsMaxBtn, maximized ? "restore" : "max");
    if (projectsFrame) setImageSrc(projectsFrame, "assets/laptop/project-max.png");
    syncViewOptions(projectsWindow);
  }

  function layoutCompactControls() {
    placeWindowButton(projectsMinBtn, 1152, 9, 32, 32, PROJECT_W, PROJECT_H);
    placeWindowButton(projectsMaxBtn, 1188, 9, 32, 32, PROJECT_W, PROJECT_H);
    placeWindowButton(projectsCloseBtn, 1224, 9, 32, 32, PROJECT_W, PROJECT_H);
    layoutWindowMenus(PROJECT_W, PROJECT_H, [4, 49, 60, 30], [68, 49, 80, 30], [4, 80], [68, 80]);
    if (projectsMaxBtn) {
      projectsMaxBtn.classList.remove("is-restore");
      projectsMaxBtn.setAttribute("aria-label", "Maximize");
    }
    setWindowButtonImages(projectsMaxBtn, "max");
    if (projectsFrame) setImageSrc(projectsFrame, "assets/laptop/project-min.png");
    syncViewOptions(projectsWindow);
  }

  function layoutMaximizedControls() {
    layoutLargeControls();
  }

  placeWindowButton(fileExitRow, 4, 168, 456, 96, 484, 288);
  placeWindowButton(viewMaxRow, 4, 4, 462, 81, 491, 187);
  placeWindowButton(viewMinRow, 4, 83, 462, 80, 491, 187);
  layoutCompactControls();

  function setWindowMenu(name) {
    const fileOpen = name === "file";
    const viewOpen = name === "view";
    if (fileMenu) fileMenu.classList.toggle("is-open", fileOpen);
    if (viewMenu) viewMenu.classList.toggle("is-open", viewOpen);
    if (fileMenuBtn) fileMenuBtn.setAttribute("aria-expanded", fileOpen ? "true" : "false");
    if (viewMenuBtn) viewMenuBtn.setAttribute("aria-expanded", viewOpen ? "true" : "false");
    if (projectsWindow) {
      projectsWindow.querySelectorAll(".win-menu-row").forEach((row) => {
        if (document.activeElement === row) row.blur();
      });
    }
  }

  function toggleWindowMenu(name) {
    if (!projectsWindow || !projectsWindow.classList.contains("is-open")) return;
    const menu = name === "file" ? fileMenu : viewMenu;
    if (menu && menu.classList.contains("is-open")) setWindowMenu(null);
    else {
      closeStartMenu();
      setWebsiteMenu(null);
      setResumeMenu(null);
      setContactMenu(null);
      setWindowMenu(name);
    }
  }

  function maximizeProjectsWindow() {
    if (!projectsWindow || !projectsWindow.classList.contains("is-open")) return;
    if (projectsWindow.classList.contains("is-maximized")) return;
    projectsSavedLeft = projectsWindow.style.left;
    projectsSavedTop = projectsWindow.style.top;
    projectsWindow.style.left = "";
    projectsWindow.style.top = "";
    projectsWindow.classList.add("is-maximized");
    layoutMaximizedControls();
  }

  function restoreProjectsWindow() {
    if (!projectsWindow || !projectsWindow.classList.contains("is-maximized")) return;
    projectsWindow.classList.remove("is-maximized");
    projectsWindow.style.left = projectsSavedLeft;
    projectsWindow.style.top = projectsSavedTop;
    layoutCompactControls();
  }

  function shrinkProjectsWindow() {
    if (!projectsWindow || !projectsWindow.classList.contains("is-open")) return;
    setWindowMenu(null);
    projectsWindow.classList.remove("is-maximized");
    projectsWindow.style.left = "";
    projectsWindow.style.top = "";
    projectsSavedLeft = "";
    projectsSavedTop = "";
    layoutCompactControls();
  }
  function setProjectsTab(shown, focused) {
    if (!projectsTab) return;
    projectsTab.classList.toggle("is-shown", shown);
    projectsTab.classList.toggle("is-focused", shown && focused);
    projectsTab.setAttribute("aria-hidden", shown ? "false" : "true");
    projectsTab.setAttribute("aria-pressed", shown && focused ? "true" : "false");
  }

  function raiseWindow(windowEl) {
    if (projectsWindow) projectsWindow.style.zIndex = windowEl === projectsWindow ? "22" : "20";
    if (websiteWindow) websiteWindow.style.zIndex = windowEl === websiteWindow ? "22" : "20";
    if (resumeWindow) resumeWindow.style.zIndex = windowEl === resumeWindow ? "22" : "20";
    if (contactWindow) contactWindow.style.zIndex = windowEl === contactWindow ? "22" : "20";
  }

  function openProjectsWindow() {
    if (!projectsWindow) return;
    closeStartMenu();
    projectsWindow.classList.add("is-open");
    projectsWindow.setAttribute("aria-hidden", "false");
    setProjectsTab(true, true);
    if (websiteTab && websiteTab.classList.contains("is-shown")) setWebsiteTab(true, false);
    if (resumeTab && resumeTab.classList.contains("is-shown")) setResumeTab(true, false);
    if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
    raiseWindow(projectsWindow);
  }

  function minimizeProjectsWindow() {
    if (!projectsWindow || !projectsWindow.classList.contains("is-open")) return;
    clearProjectHover();
    setWindowMenu(null);
    projectsWindow.classList.remove("is-open");
    projectsWindow.setAttribute("aria-hidden", "true");
    setProjectsTab(true, false);
    if (websiteWindow && websiteWindow.classList.contains("is-open")) {
      setWebsiteTab(true, true);
      raiseWindow(websiteWindow);
    } else if (resumeWindow && resumeWindow.classList.contains("is-open")) {
      setResumeTab(true, true);
      raiseWindow(resumeWindow);
    } else if (contactWindow && contactWindow.classList.contains("is-open")) {
      setContactTab(true, true);
      raiseWindow(contactWindow);
    }
  }

  function closeProjectsWindow() {
    if (!projectsWindow) return;
    clearProjectHover();
    setWindowMenu(null);
    projectsWindow.classList.remove("is-open", "is-dragging", "is-maximized");
    projectsWindow.setAttribute("aria-hidden", "true");
    projectsWindow.style.left = "";
    projectsWindow.style.top = "";
    projectsSavedLeft = "";
    projectsSavedTop = "";
    layoutCompactControls();
    setProjectsTab(false, false);
  }

  function handleMenuAction(action) {
    if (action === "projects") openProjectsWindow();
    if (action === "internet") openWebsiteFromLauncher();
    if (action === "resume") openResumeFromLauncher();
    if (action === "email") openContactFromLauncher();
    if (action === "instagram") {
      window.open("https://www.instagram.com/bevy4/", "_blank", "noopener,noreferrer");
      closeStartMenu();
    }
    if (action === "linkedin") {
      window.open("https://www.linkedin.com/in/beverly-ruan-li-product-designer", "_blank", "noopener,noreferrer");
      closeStartMenu();
    }
  }

  if (projectsWindow) projectsWindow.querySelectorAll(".win-btn").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      setWindowMenu(null);
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (button.classList.contains("win-btn-min")) {
        if (projectsWindow.classList.contains("is-open")) playXpSound(xpMinimizeSound);
        minimizeProjectsWindow();
      }
      else if (button.classList.contains("win-btn-close")) closeProjectsWindow();
      else if (button.classList.contains("win-btn-max")) {
        if (projectsWindow && projectsWindow.classList.contains("is-maximized")) restoreProjectsWindow();
        else maximizeProjectsWindow();
      }
    });
  });

  [fileMenuBtn, viewMenuBtn, fileMenu, viewMenu].forEach((el) => {
    if (!el) return;
    el.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  if (fileMenuBtn) {
    fileMenuBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleWindowMenu("file");
    });
  }

  if (viewMenuBtn) {
    viewMenuBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleWindowMenu("view");
    });
  }

  if (fileExitRow) {
    fileExitRow.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeProjectsWindow();
    });
  }

  if (viewMaxRow) {
    viewMaxRow.addEventListener("click", (event) => {
      if (viewMaxRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      setWindowMenu(null);
      maximizeProjectsWindow();
    });
  }

  if (viewMinRow) {
    viewMinRow.addEventListener("click", (event) => {
      if (viewMinRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      shrinkProjectsWindow();
    });
  }

  document.addEventListener("pointerdown", (event) => {
    if (!fileMenu && !viewMenu) return;
    if (event.target.closest(".win-menu, .win-menu-btn")) return;
    setWindowMenu(null);
    setWebsiteMenu(null);
    setResumeMenu(null);
    setContactMenu(null);
  });

  if (projectsTab) {
    projectsTab.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    projectsTab.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!projectsTab.classList.contains("is-shown")) return;
      if (projectsWindow && projectsWindow.classList.contains("is-open")) minimizeProjectsWindow();
      else openProjectsWindow();
    });
  }

  if (projectsIcon) {
    let projectsDownX = 0;
    let projectsDownY = 0;
    let projectsMoved = false;
    projectsIcon.addEventListener("pointerdown", (event) => {
      projectsDownX = event.clientX;
      projectsDownY = event.clientY;
      projectsMoved = false;
    });
    projectsIcon.addEventListener("pointermove", (event) => {
      if (projectsMoved) return;
      const dx = event.clientX - projectsDownX;
      const dy = event.clientY - projectsDownY;
      if (dx * dx + dy * dy > 16) projectsMoved = true;
    });
    projectsIcon.addEventListener("click", (event) => {
      if (projectsMoved) return;
      event.preventDefault();
      event.stopPropagation();
      icons.forEach((icon) => icon.classList.remove("is-selected"));
      projectsIcon.classList.add("is-selected");
    });
    projectsIcon.addEventListener("dblclick", (event) => {
      event.preventDefault();
      event.stopPropagation();
      projectsIcon.classList.add("is-selected");
      openProjectsWindow();
    });
  }

  const projectsTitlebar = projectsWindow ? projectsWindow.querySelector(".projects-titlebar") : null;
  if (projectsTitlebar && projectsWindow && desktop) {
    const SCREEN_BLEED = 288;
    const DESKTOP_BOTTOM = 0.952968;
    let windowDragging = false;
    let windowStartX = 0;
    let windowStartY = 0;
    let windowOriginX = 0;
    let windowOriginY = 0;

    function clampWindow(x, y) {
      const bounds = desktop.getBoundingClientRect();
      const width = projectsWindow.offsetWidth;
      const reachable = Math.min(SCREEN_BLEED, width, bounds.width);
      let minX = Math.max(-SCREEN_BLEED, reachable - width);
      let maxX = Math.min(bounds.width - SCREEN_BLEED, bounds.width - reachable);
      if (minX > maxX) {
        minX = Math.min(0, bounds.width - width);
        maxX = Math.max(minX, bounds.width - reachable);
      }
      const maxY = Math.max(0, bounds.height * DESKTOP_BOTTOM - projectsWindow.offsetHeight);
      return {
        x: Math.min(maxX, Math.max(minX, x)),
        y: Math.min(maxY, Math.max(0, y))
      };
    }

    projectsTitlebar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (!projectsWindow.classList.contains("is-open")) return;
      event.stopPropagation();
      closeStartMenu();
      setWindowMenu(null);
      setWebsiteMenu(null);
      setResumeMenu(null);
      setContactMenu(null);
      raiseWindow(projectsWindow);
      setProjectsTab(true, true);
      if (websiteTab && websiteTab.classList.contains("is-shown")) setWebsiteTab(true, false);
      if (resumeTab && resumeTab.classList.contains("is-shown")) setResumeTab(true, false);
      if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
      if (projectsWindow.classList.contains("is-maximized")) return;
      event.preventDefault();
      windowDragging = true;
      try { projectsTitlebar.setPointerCapture(event.pointerId); } catch (error) {}
      projectsWindow.classList.add("is-dragging");
      const bounds = desktop.getBoundingClientRect();
      const rect = projectsWindow.getBoundingClientRect();
      windowOriginX = rect.left - bounds.left;
      windowOriginY = rect.top - bounds.top;
      windowStartX = event.clientX;
      windowStartY = event.clientY;
    });

    projectsTitlebar.addEventListener("pointermove", (event) => {
      if (!windowDragging) return;
      const next = clampWindow(
        windowOriginX + (event.clientX - windowStartX),
        windowOriginY + (event.clientY - windowStartY)
      );
      projectsWindow.style.left = next.x + "px";
      projectsWindow.style.top = next.y + "px";
    });

    function endWindowDrag(event) {
      if (!windowDragging) return;
      windowDragging = false;
      projectsWindow.classList.remove("is-dragging");
      try {
        if (projectsTitlebar.hasPointerCapture(event.pointerId)) projectsTitlebar.releasePointerCapture(event.pointerId);
      } catch (error) {}
    }

    projectsTitlebar.addEventListener("pointerup", endWindowDrag);
    projectsTitlebar.addEventListener("pointercancel", endWindowDrag);
  }

  const websiteWindow = modal.querySelector(".internet-website");
  const websiteIcon = modal.querySelector(".desktop-icon-website");
  const websiteTab = modal.querySelector(".program-tab-website");
  const websiteFrame = websiteWindow ? websiteWindow.querySelector(".internet-website-frame") : null;
  const websiteViewport = websiteWindow ? websiteWindow.querySelector(".internet-website-viewport") : null;
  const websiteMinBtn = websiteWindow ? websiteWindow.querySelector(".win-btn-min") : null;
  const websiteMaxBtn = websiteWindow ? websiteWindow.querySelector(".win-btn-max") : null;
  const websiteCloseBtn = websiteWindow ? websiteWindow.querySelector(".win-btn-close") : null;
  const websiteFileBtn = websiteWindow ? websiteWindow.querySelector(".win-menu-btn-file") : null;
  const websiteViewBtn = websiteWindow ? websiteWindow.querySelector(".win-menu-btn-view") : null;
  const websiteFileMenu = websiteWindow ? websiteWindow.querySelector(".win-menu-file") : null;
  const websiteViewMenu = websiteWindow ? websiteWindow.querySelector(".win-menu-view") : null;
  const websiteExitRow = websiteWindow ? websiteWindow.querySelector(".win-menu-exit") : null;
  const websiteMaxRow = websiteWindow ? websiteWindow.querySelector(".win-menu-max") : null;
  const websiteMinRow = websiteWindow ? websiteWindow.querySelector(".win-menu-min") : null;
  const websiteMenus = {
    fileBtn: websiteFileBtn,
    viewBtn: websiteViewBtn,
    fileMenu: websiteFileMenu,
    viewMenu: websiteViewMenu
  };
  let websiteSavedLeft = "";
  let websiteSavedTop = "";
  const WEB_W = 2302;
  const WEB_H = 1453;

  function layoutWebsiteLarge() {
    placeWindowButton(websiteMinBtn, 2439, 15, 69, 68, 2694, 1700);
    placeWindowButton(websiteMaxBtn, 2516, 15, 68, 68, 2694, 1700);
    placeWindowButton(websiteCloseBtn, 2592, 15, 69, 68, 2694, 1700);
    layoutMenusOn(websiteMenus, 2694, 1700, [16, 100, 120, 84], [140, 100, 120, 84], [16, 184], [140, 184]);
    const maximized = websiteWindow && websiteWindow.classList.contains("is-maximized");
    if (websiteMaxBtn) {
      websiteMaxBtn.classList.toggle("is-restore", maximized);
      websiteMaxBtn.setAttribute("aria-label", maximized ? "Restore" : "Maximize");
    }
    setWindowButtonImages(websiteMaxBtn, maximized ? "restore" : "max");
    if (websiteFrame) setImageSrc(websiteFrame, "assets/laptop/folder-website-max.png");
    placeWindowButton(websiteViewport, 6, 421, 2682, 1213, 2694, 1700);
    syncViewOptions(websiteWindow);
  }

  function layoutWebsiteCompact() {
    placeWindowButton(websiteMinBtn, 2085, 14, 56, 55, WEB_W, WEB_H);
    placeWindowButton(websiteMaxBtn, 2149, 14, 56, 55, WEB_W, WEB_H);
    placeWindowButton(websiteCloseBtn, 2214, 14, 58, 55, WEB_W, WEB_H);
    layoutMenusOn(websiteMenus, WEB_W, WEB_H, [16, 90, 110, 58], [128, 90, 108, 58], [16, 156], [128, 156]);
    if (websiteMaxBtn) {
      websiteMaxBtn.classList.remove("is-restore");
      websiteMaxBtn.setAttribute("aria-label", "Maximize");
    }
    setWindowButtonImages(websiteMaxBtn, "max");
    if (websiteFrame) setImageSrc(websiteFrame, "assets/laptop/folder-website-min.png");
    placeWindowButton(websiteViewport, 4, 360, 2294, 1036, WEB_W, WEB_H);
    syncViewOptions(websiteWindow);
  }

  placeWindowButton(websiteExitRow, 4, 168, 456, 96, 484, 288);
  placeWindowButton(websiteMaxRow, 4, 4, 462, 81, 491, 187);
  placeWindowButton(websiteMinRow, 4, 83, 462, 80, 491, 187);
  layoutWebsiteCompact();

  function setWebsiteMenu(name) {
    const fileOpen = name === "file";
    const viewOpen = name === "view";
    if (websiteFileMenu) websiteFileMenu.classList.toggle("is-open", fileOpen);
    if (websiteViewMenu) websiteViewMenu.classList.toggle("is-open", viewOpen);
    if (websiteFileBtn) websiteFileBtn.setAttribute("aria-expanded", fileOpen ? "true" : "false");
    if (websiteViewBtn) websiteViewBtn.setAttribute("aria-expanded", viewOpen ? "true" : "false");
    if (websiteWindow) {
      websiteWindow.querySelectorAll(".win-menu-row").forEach((row) => {
        if (document.activeElement === row) row.blur();
      });
    }
  }

  function toggleWebsiteMenu(name) {
    if (!websiteWindow || !websiteWindow.classList.contains("is-open")) return;
    const menu = name === "file" ? websiteFileMenu : websiteViewMenu;
    if (menu && menu.classList.contains("is-open")) setWebsiteMenu(null);
    else {
      closeStartMenu();
      setWindowMenu(null);
      setResumeMenu(null);
      setContactMenu(null);
      setWebsiteMenu(name);
    }
  }

  function setWebsiteTab(shown, focused) {
    if (!websiteTab) return;
    websiteTab.classList.toggle("is-shown", shown);
    websiteTab.classList.toggle("is-focused", shown && focused);
    websiteTab.setAttribute("aria-hidden", shown ? "false" : "true");
    websiteTab.setAttribute("aria-pressed", shown && focused ? "true" : "false");
  }

  function maximizeWebsiteWindow() {
    if (!websiteWindow || !websiteWindow.classList.contains("is-open")) return;
    if (websiteWindow.classList.contains("is-maximized")) return;
    websiteSavedLeft = websiteWindow.style.left;
    websiteSavedTop = websiteWindow.style.top;
    websiteWindow.style.left = "";
    websiteWindow.style.top = "";
    websiteWindow.classList.add("is-maximized");
    layoutWebsiteLarge();
  }

  function restoreWebsiteWindow() {
    if (!websiteWindow || !websiteWindow.classList.contains("is-maximized")) return;
    websiteWindow.classList.remove("is-maximized");
    websiteWindow.style.left = websiteSavedLeft;
    websiteWindow.style.top = websiteSavedTop;
    layoutWebsiteCompact();
  }

  function shrinkWebsiteWindow() {
    if (!websiteWindow || !websiteWindow.classList.contains("is-open")) return;
    setWebsiteMenu(null);
    websiteWindow.classList.remove("is-maximized");
    websiteWindow.style.left = "";
    websiteWindow.style.top = "";
    websiteSavedLeft = "";
    websiteSavedTop = "";
    layoutWebsiteCompact();
  }

  function openWebsiteWindow(forceCompact) {
    if (!websiteWindow) return;
    closeStartMenu();
    setWebsiteMenu(null);
    setWindowMenu(null);
    setResumeMenu(null);
    setContactMenu(null);
    if (forceCompact) {
      websiteWindow.classList.remove("is-maximized");
      websiteWindow.style.left = "";
      websiteWindow.style.top = "";
      websiteSavedLeft = "";
      websiteSavedTop = "";
      layoutWebsiteCompact();
    }
    websiteWindow.classList.add("is-open");
    websiteWindow.setAttribute("aria-hidden", "false");
    setWebsiteTab(true, true);
    if (projectsTab && projectsTab.classList.contains("is-shown")) setProjectsTab(true, false);
    if (resumeTab && resumeTab.classList.contains("is-shown")) setResumeTab(true, false);
    if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
    raiseWindow(websiteWindow);
  }

  function openWebsiteFromLauncher() {
    openWebsiteWindow(true);
  }

  function minimizeWebsiteWindow() {
    if (!websiteWindow || !websiteWindow.classList.contains("is-open")) return;
    setWebsiteMenu(null);
    websiteWindow.classList.remove("is-open");
    websiteWindow.setAttribute("aria-hidden", "true");
    setWebsiteTab(true, false);
    if (projectsWindow && projectsWindow.classList.contains("is-open")) {
      setProjectsTab(true, true);
      raiseWindow(projectsWindow);
    } else if (resumeWindow && resumeWindow.classList.contains("is-open")) {
      setResumeTab(true, true);
      raiseWindow(resumeWindow);
    } else if (contactWindow && contactWindow.classList.contains("is-open")) {
      setContactTab(true, true);
      raiseWindow(contactWindow);
    }
  }

  function closeWebsiteWindow() {
    if (!websiteWindow) return;
    setWebsiteMenu(null);
    websiteWindow.classList.remove("is-open", "is-dragging", "is-maximized");
    websiteWindow.setAttribute("aria-hidden", "true");
    websiteWindow.style.left = "";
    websiteWindow.style.top = "";
    websiteSavedLeft = "";
    websiteSavedTop = "";
    layoutWebsiteCompact();
    setWebsiteTab(false, false);
  }

  if (websiteViewport) {
    websiteViewport.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeLaptopModal();
    });
  }

  if (websiteWindow) {
    websiteWindow.querySelectorAll(".win-btn").forEach((button) => {
      button.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        setWebsiteMenu(null);
      });
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (button.classList.contains("win-btn-min")) {
          if (websiteWindow.classList.contains("is-open")) playXpSound(xpMinimizeSound);
          minimizeWebsiteWindow();
        }
        else if (button.classList.contains("win-btn-close")) closeWebsiteWindow();
        else if (button.classList.contains("win-btn-max")) {
          if (websiteWindow.classList.contains("is-maximized")) restoreWebsiteWindow();
          else maximizeWebsiteWindow();
        }
      });
    });
  }

  [websiteFileBtn, websiteViewBtn, websiteFileMenu, websiteViewMenu].forEach((el) => {
    if (!el) return;
    el.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  if (websiteFileBtn) {
    websiteFileBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleWebsiteMenu("file");
    });
  }

  if (websiteViewBtn) {
    websiteViewBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleWebsiteMenu("view");
    });
  }

  if (websiteExitRow) {
    websiteExitRow.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeWebsiteWindow();
    });
  }

  if (websiteMaxRow) {
    websiteMaxRow.addEventListener("click", (event) => {
      if (websiteMaxRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      setWebsiteMenu(null);
      maximizeWebsiteWindow();
    });
  }

  if (websiteMinRow) {
    websiteMinRow.addEventListener("click", (event) => {
      if (websiteMinRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      shrinkWebsiteWindow();
    });
  }

  if (websiteTab) {
    websiteTab.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    websiteTab.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!websiteTab.classList.contains("is-shown")) return;
      const websiteOpen = websiteWindow && websiteWindow.classList.contains("is-open");
      if (websiteOpen && websiteTab.classList.contains("is-focused")) minimizeWebsiteWindow();
      else openWebsiteWindow(false);
    });
  }

  if (websiteIcon) {
    let websiteDownX = 0;
    let websiteDownY = 0;
    let websiteMoved = false;
    websiteIcon.addEventListener("pointerdown", (event) => {
      websiteDownX = event.clientX;
      websiteDownY = event.clientY;
      websiteMoved = false;
    });
    websiteIcon.addEventListener("pointermove", (event) => {
      if (websiteMoved) return;
      const dx = event.clientX - websiteDownX;
      const dy = event.clientY - websiteDownY;
      if (dx * dx + dy * dy > 16) websiteMoved = true;
    });
    websiteIcon.addEventListener("click", (event) => {
      if (websiteMoved) return;
      event.preventDefault();
      event.stopPropagation();
      icons.forEach((icon) => icon.classList.remove("is-selected"));
      websiteIcon.classList.add("is-selected");
    });
    websiteIcon.addEventListener("dblclick", (event) => {
      event.preventDefault();
      event.stopPropagation();
      websiteIcon.classList.add("is-selected");
      openWebsiteFromLauncher();
    });
  }

  const websiteTitlebar = websiteWindow ? websiteWindow.querySelector(".projects-titlebar") : null;
  if (websiteTitlebar && websiteWindow && desktop) {
    const SCREEN_BLEED = 288;
    const DESKTOP_BOTTOM = 0.952968;
    let windowDragging = false;
    let windowStartX = 0;
    let windowStartY = 0;
    let windowOriginX = 0;
    let windowOriginY = 0;

    function clampWebsiteWindow(x, y) {
      const bounds = desktop.getBoundingClientRect();
      const width = websiteWindow.offsetWidth;
      const reachable = Math.min(SCREEN_BLEED, width, bounds.width);
      let minX = Math.max(-SCREEN_BLEED, reachable - width);
      let maxX = Math.min(bounds.width - SCREEN_BLEED, bounds.width - reachable);
      if (minX > maxX) {
        minX = Math.min(0, bounds.width - width);
        maxX = Math.max(minX, bounds.width - reachable);
      }
      const maxY = Math.max(0, bounds.height * DESKTOP_BOTTOM - websiteWindow.offsetHeight);
      return {
        x: Math.min(maxX, Math.max(minX, x)),
        y: Math.min(maxY, Math.max(0, y))
      };
    }

    websiteTitlebar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (!websiteWindow.classList.contains("is-open")) return;
      setWebsiteMenu(null);
      setWindowMenu(null);
      setResumeMenu(null);
      setContactMenu(null);
      raiseWindow(websiteWindow);
      setWebsiteTab(true, true);
      if (projectsTab && projectsTab.classList.contains("is-shown")) setProjectsTab(true, false);
      if (resumeTab && resumeTab.classList.contains("is-shown")) setResumeTab(true, false);
      if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
      if (websiteWindow.classList.contains("is-maximized")) return;
      event.preventDefault();
      event.stopPropagation();
      closeStartMenu();
      windowDragging = true;
      try { websiteTitlebar.setPointerCapture(event.pointerId); } catch (error) {}
      websiteWindow.classList.add("is-dragging");
      const bounds = desktop.getBoundingClientRect();
      const rect = websiteWindow.getBoundingClientRect();
      windowOriginX = rect.left - bounds.left;
      windowOriginY = rect.top - bounds.top;
      windowStartX = event.clientX;
      windowStartY = event.clientY;
    });

    websiteTitlebar.addEventListener("pointermove", (event) => {
      if (!windowDragging) return;
      const next = clampWebsiteWindow(
        windowOriginX + (event.clientX - windowStartX),
        windowOriginY + (event.clientY - windowStartY)
      );
      websiteWindow.style.left = next.x + "px";
      websiteWindow.style.top = next.y + "px";
    });

    function endWebsiteDrag(event) {
      if (!windowDragging) return;
      windowDragging = false;
      websiteWindow.classList.remove("is-dragging");
      try {
        if (websiteTitlebar.hasPointerCapture(event.pointerId)) websiteTitlebar.releasePointerCapture(event.pointerId);
      } catch (error) {}
    }

    websiteTitlebar.addEventListener("pointerup", endWebsiteDrag);
    websiteTitlebar.addEventListener("pointercancel", endWebsiteDrag);
  }

  const resumeWindow = modal.querySelector(".resume-window");
  const resumeIcon = modal.querySelector(".desktop-icon-resume");
  const resumeTab = modal.querySelector(".program-tab-resume");
  const resumeFrame = resumeWindow ? resumeWindow.querySelector(".resume-window-frame") : null;
  const resumeMinBtn = resumeWindow ? resumeWindow.querySelector(".win-btn-min") : null;
  const resumeMaxBtn = resumeWindow ? resumeWindow.querySelector(".win-btn-max") : null;
  const resumeCloseBtn = resumeWindow ? resumeWindow.querySelector(".win-btn-close") : null;
  const resumeFileBtn = resumeWindow ? resumeWindow.querySelector(".win-menu-btn-file") : null;
  const resumeViewBtn = resumeWindow ? resumeWindow.querySelector(".win-menu-btn-view") : null;
  const resumeFileMenu = resumeWindow ? resumeWindow.querySelector(".win-menu-file") : null;
  const resumeViewMenu = resumeWindow ? resumeWindow.querySelector(".win-menu-view") : null;
  const resumeExitRow = resumeWindow ? resumeWindow.querySelector(".win-menu-exit") : null;
  const resumeMaxRow = resumeWindow ? resumeWindow.querySelector(".win-menu-max") : null;
  const resumeMinRow = resumeWindow ? resumeWindow.querySelector(".win-menu-min") : null;
  const resumeZoom = resumeWindow ? resumeWindow.querySelector(".resume-tool-zoom") : null;
  const resumeZoomFlicker = resumeWindow ? resumeWindow.querySelector(".resume-zoom-flicker") : null;
  const resumeDoc = resumeWindow ? resumeWindow.querySelector(".resume-doc") : null;
  const resumeSave = resumeWindow ? resumeWindow.querySelector(".resume-tool-save") : null;
  const resumeContact = resumeWindow ? resumeWindow.querySelector(".resume-tool-contact") : null;
  const resumeMenus = {
    fileBtn: resumeFileBtn,
    viewBtn: resumeViewBtn,
    fileMenu: resumeFileMenu,
    viewMenu: resumeViewMenu
  };
  let resumeSavedLeft = "";
  let resumeSavedTop = "";
  const RESUME_W = 1284;
  const RESUME_H = 1606;

  function layoutResumeLarge() {
    placeWindowButton(resumeMinBtn, 2480, 17, 59, 58, 2694, 1700);
    placeWindowButton(resumeMaxBtn, 2546, 17, 59, 58, 2694, 1700);
    placeWindowButton(resumeCloseBtn, 2612, 17, 59, 58, 2694, 1700);
    layoutMenusOn(resumeMenus, 2694, 1700, [20, 92, 110, 52], [130, 92, 110, 52], [20, 148], [130, 148]);
    const maximized = resumeWindow && resumeWindow.classList.contains("is-maximized");
    if (resumeMaxBtn) {
      resumeMaxBtn.classList.toggle("is-restore", maximized);
      resumeMaxBtn.setAttribute("aria-label", maximized ? "Restore" : "Maximize");
    }
    setWindowButtonImages(resumeMaxBtn, maximized ? "restore" : "max");
    if (resumeFrame) setImageSrc(resumeFrame, "assets/laptop/folder-resum-max.png");
    placeWindowButton(resumeZoom, 22, 164, 210, 98, 2694, 1700);
    placeWindowButton(resumeZoomFlicker, 20, 162, 218, 106, 2694, 1700);
    placeWindowButton(resumeDoc, 842, 300, 1010, 1306, 2694, 1700);
    placeWindowButton(resumeSave, 248, 164, 210, 98, 2694, 1700);
    placeWindowButton(resumeContact, 754, 162, 306, 98, 2694, 1700);
    syncViewOptions(resumeWindow);
  }

  function layoutResumeCompact() {
    placeWindowButton(resumeMinBtn, 1072, 17, 59, 58, RESUME_W, RESUME_H);
    placeWindowButton(resumeMaxBtn, 1138, 17, 59, 58, RESUME_W, RESUME_H);
    placeWindowButton(resumeCloseBtn, 1204, 17, 59, 58, RESUME_W, RESUME_H);
    layoutMenusOn(resumeMenus, RESUME_W, RESUME_H, [20, 92, 110, 52], [130, 92, 110, 52], [20, 148], [130, 148], 0.96);
    if (resumeMaxBtn) {
      resumeMaxBtn.classList.remove("is-restore");
      resumeMaxBtn.setAttribute("aria-label", "Maximize");
    }
    setWindowButtonImages(resumeMaxBtn, "max");
    if (resumeFrame) setImageSrc(resumeFrame, "assets/laptop/folder-resume-min.png");
    placeWindowButton(resumeZoom, 22, 164, 210, 98, RESUME_W, RESUME_H);
    placeWindowButton(resumeZoomFlicker, 20, 162, 218, 106, RESUME_W, RESUME_H);
    placeWindowButton(resumeDoc, 170, 302, 940, 1216, RESUME_W, RESUME_H);
    placeWindowButton(resumeSave, 248, 164, 210, 98, RESUME_W, RESUME_H);
    placeWindowButton(resumeContact, 754, 162, 306, 98, RESUME_W, RESUME_H);
    syncViewOptions(resumeWindow);
  }

  placeWindowButton(resumeExitRow, 4, 168, 456, 96, 484, 288);
  placeWindowButton(resumeMaxRow, 4, 4, 462, 81, 491, 187);
  placeWindowButton(resumeMinRow, 4, 83, 462, 80, 491, 187);
  layoutResumeCompact();

  function setResumeMenu(name) {
    const fileOpen = name === "file";
    const viewOpen = name === "view";
    if (resumeFileMenu) resumeFileMenu.classList.toggle("is-open", fileOpen);
    if (resumeViewMenu) resumeViewMenu.classList.toggle("is-open", viewOpen);
    if (resumeFileBtn) resumeFileBtn.setAttribute("aria-expanded", fileOpen ? "true" : "false");
    if (resumeViewBtn) resumeViewBtn.setAttribute("aria-expanded", viewOpen ? "true" : "false");
    if (resumeWindow) {
      resumeWindow.querySelectorAll(".win-menu-row").forEach((row) => {
        if (document.activeElement === row) row.blur();
      });
    }
  }

  function toggleResumeMenu(name) {
    if (!resumeWindow || !resumeWindow.classList.contains("is-open")) return;
    const menu = name === "file" ? resumeFileMenu : resumeViewMenu;
    if (menu && menu.classList.contains("is-open")) setResumeMenu(null);
    else {
      closeStartMenu();
      setWindowMenu(null);
      setWebsiteMenu(null);
      setContactMenu(null);
      setResumeMenu(name);
    }
  }

  function setResumeTab(shown, focused) {
    if (!resumeTab) return;
    resumeTab.classList.toggle("is-shown", shown);
    resumeTab.classList.toggle("is-focused", shown && focused);
    resumeTab.setAttribute("aria-hidden", shown ? "false" : "true");
    resumeTab.setAttribute("aria-pressed", shown && focused ? "true" : "false");
  }

  function maximizeResumeWindow() {
    if (!resumeWindow || !resumeWindow.classList.contains("is-open")) return;
    if (resumeWindow.classList.contains("is-maximized")) return;
    resumeSavedLeft = resumeWindow.style.left;
    resumeSavedTop = resumeWindow.style.top;
    resumeWindow.style.left = "";
    resumeWindow.style.top = "";
    resumeWindow.classList.add("is-maximized");
    layoutResumeLarge();
  }

  function restoreResumeWindow() {
    if (!resumeWindow || !resumeWindow.classList.contains("is-maximized")) return;
    resumeWindow.classList.remove("is-maximized");
    resumeWindow.style.left = resumeSavedLeft;
    resumeWindow.style.top = resumeSavedTop;
    layoutResumeCompact();
  }

  function shrinkResumeWindow() {
    if (!resumeWindow || !resumeWindow.classList.contains("is-open")) return;
    setResumeMenu(null);
    resumeWindow.classList.remove("is-maximized");
    resumeWindow.style.left = "";
    resumeWindow.style.top = "";
    resumeSavedLeft = "";
    resumeSavedTop = "";
    layoutResumeCompact();
  }

  function startZoomCue() {
    if (!resumeWindow) return;
    resumeWindow.classList.remove("is-zoom-cue");
    void resumeWindow.offsetWidth;
    resumeWindow.classList.add("is-zoom-cue");
  }

  function stopZoomCue() {
    if (!resumeWindow) return;
    resumeWindow.classList.remove("is-zoom-cue");
  }

  function openResumeWindow(forceCompact) {
    if (!resumeWindow) return;
    closeStartMenu();
    setResumeMenu(null);
    setWindowMenu(null);
    setWebsiteMenu(null);
    setContactMenu(null);
    if (forceCompact) {
      resumeWindow.classList.remove("is-maximized");
      resumeWindow.style.left = "";
      resumeWindow.style.top = "";
      resumeSavedLeft = "";
      resumeSavedTop = "";
      layoutResumeCompact();
    }
    resumeWindow.classList.add("is-open");
    resumeWindow.setAttribute("aria-hidden", "false");
    setResumeTab(true, true);
    if (projectsTab && projectsTab.classList.contains("is-shown")) setProjectsTab(true, false);
    if (websiteTab && websiteTab.classList.contains("is-shown")) setWebsiteTab(true, false);
    if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
    raiseWindow(resumeWindow);
    startZoomCue();
  }

  function openResumeFromLauncher() {
    openResumeWindow(true);
  }

  function minimizeResumeWindow() {
    if (!resumeWindow || !resumeWindow.classList.contains("is-open")) return;
    setResumeMenu(null);
    resumeWindow.classList.remove("is-open");
    resumeWindow.setAttribute("aria-hidden", "true");
    setResumeTab(true, false);
    if (websiteWindow && websiteWindow.classList.contains("is-open")) {
      setWebsiteTab(true, true);
      raiseWindow(websiteWindow);
    } else if (projectsWindow && projectsWindow.classList.contains("is-open")) {
      setProjectsTab(true, true);
      raiseWindow(projectsWindow);
    } else if (contactWindow && contactWindow.classList.contains("is-open")) {
      setContactTab(true, true);
      raiseWindow(contactWindow);
    }
  }

  function closeResumeWindow() {
    if (!resumeWindow) return;
    setResumeMenu(null);
    resumeWindow.classList.remove("is-open", "is-dragging", "is-maximized");
    resumeWindow.setAttribute("aria-hidden", "true");
    resumeWindow.style.left = "";
    resumeWindow.style.top = "";
    resumeSavedLeft = "";
    resumeSavedTop = "";
    layoutResumeCompact();
    setResumeTab(false, false);
    stopZoomCue();
  }

  function downloadResume() {
    const source = resumeView.querySelector(".resume-view-download");
    if (!source) return;
    const link = document.createElement("a");
    link.href = source.href;
    link.download = source.getAttribute("download") || "";
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  [resumeZoom, resumeSave, resumeContact].forEach((button) => {
    if (!button) return;
    button.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (button === resumeZoom) {
        stopZoomCue();
        openResumeView();
      } else if (button === resumeSave) {
        downloadResume();
      } else if (button === resumeContact) {
        openContactFromLauncher();
      }
    });
  });

  if (resumeWindow) {
    resumeWindow.querySelectorAll(".win-btn").forEach((button) => {
      button.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        setResumeMenu(null);
      });
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (button.classList.contains("win-btn-min")) {
          if (resumeWindow.classList.contains("is-open")) playXpSound(xpMinimizeSound);
          minimizeResumeWindow();
        }
        else if (button.classList.contains("win-btn-close")) closeResumeWindow();
        else if (button.classList.contains("win-btn-max")) {
          if (resumeWindow.classList.contains("is-maximized")) restoreResumeWindow();
          else maximizeResumeWindow();
        }
      });
    });
  }

  [resumeFileBtn, resumeViewBtn, resumeFileMenu, resumeViewMenu].forEach((el) => {
    if (!el) return;
    el.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  if (resumeFileBtn) {
    resumeFileBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleResumeMenu("file");
    });
  }

  if (resumeViewBtn) {
    resumeViewBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleResumeMenu("view");
    });
  }

  if (resumeExitRow) {
    resumeExitRow.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeResumeWindow();
    });
  }

  if (resumeMaxRow) {
    resumeMaxRow.addEventListener("click", (event) => {
      if (resumeMaxRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      setResumeMenu(null);
      maximizeResumeWindow();
    });
  }

  if (resumeMinRow) {
    resumeMinRow.addEventListener("click", (event) => {
      if (resumeMinRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      shrinkResumeWindow();
    });
  }

  if (resumeTab) {
    resumeTab.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    resumeTab.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!resumeTab.classList.contains("is-shown")) return;
      const resumeOpen = resumeWindow && resumeWindow.classList.contains("is-open");
      if (resumeOpen && resumeTab.classList.contains("is-focused")) minimizeResumeWindow();
      else openResumeWindow(false);
    });
  }

  if (resumeIcon) {
    let resumeDownX = 0;
    let resumeDownY = 0;
    let resumeMoved = false;
    resumeIcon.addEventListener("pointerdown", (event) => {
      resumeDownX = event.clientX;
      resumeDownY = event.clientY;
      resumeMoved = false;
    });
    resumeIcon.addEventListener("pointermove", (event) => {
      if (resumeMoved) return;
      const dx = event.clientX - resumeDownX;
      const dy = event.clientY - resumeDownY;
      if (dx * dx + dy * dy > 16) resumeMoved = true;
    });
    resumeIcon.addEventListener("click", (event) => {
      if (resumeMoved) return;
      event.preventDefault();
      event.stopPropagation();
      icons.forEach((icon) => icon.classList.remove("is-selected"));
      resumeIcon.classList.add("is-selected");
    });
    resumeIcon.addEventListener("dblclick", (event) => {
      event.preventDefault();
      event.stopPropagation();
      resumeIcon.classList.add("is-selected");
      openResumeFromLauncher();
    });
  }

  const resumeTitlebar = resumeWindow ? resumeWindow.querySelector(".projects-titlebar") : null;
  if (resumeTitlebar && resumeWindow && desktop) {
    const SCREEN_BLEED = 288;
    const DESKTOP_BOTTOM = 0.952968;
    let windowDragging = false;
    let windowStartX = 0;
    let windowStartY = 0;
    let windowOriginX = 0;
    let windowOriginY = 0;

    function clampResumeWindow(x, y) {
      const bounds = desktop.getBoundingClientRect();
      const width = resumeWindow.offsetWidth;
      const reachable = Math.min(SCREEN_BLEED, width, bounds.width);
      let minX = Math.max(-SCREEN_BLEED, reachable - width);
      let maxX = Math.min(bounds.width - SCREEN_BLEED, bounds.width - reachable);
      if (minX > maxX) {
        minX = Math.min(0, bounds.width - width);
        maxX = Math.max(minX, bounds.width - reachable);
      }
      const maxY = Math.max(0, bounds.height * DESKTOP_BOTTOM - resumeWindow.offsetHeight);
      return {
        x: Math.min(maxX, Math.max(minX, x)),
        y: Math.min(maxY, Math.max(0, y))
      };
    }

    resumeTitlebar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (!resumeWindow.classList.contains("is-open")) return;
      setResumeMenu(null);
      setWindowMenu(null);
      setWebsiteMenu(null);
      setContactMenu(null);
      raiseWindow(resumeWindow);
      setResumeTab(true, true);
      if (projectsTab && projectsTab.classList.contains("is-shown")) setProjectsTab(true, false);
      if (websiteTab && websiteTab.classList.contains("is-shown")) setWebsiteTab(true, false);
      if (contactTab && contactTab.classList.contains("is-shown")) setContactTab(true, false);
      if (resumeWindow.classList.contains("is-maximized")) return;
      event.preventDefault();
      event.stopPropagation();
      closeStartMenu();
      windowDragging = true;
      try { resumeTitlebar.setPointerCapture(event.pointerId); } catch (error) {}
      resumeWindow.classList.add("is-dragging");
      const bounds = desktop.getBoundingClientRect();
      const rect = resumeWindow.getBoundingClientRect();
      windowOriginX = rect.left - bounds.left;
      windowOriginY = rect.top - bounds.top;
      windowStartX = event.clientX;
      windowStartY = event.clientY;
    });

    resumeTitlebar.addEventListener("pointermove", (event) => {
      if (!windowDragging) return;
      const next = clampResumeWindow(
        windowOriginX + (event.clientX - windowStartX),
        windowOriginY + (event.clientY - windowStartY)
      );
      resumeWindow.style.left = next.x + "px";
      resumeWindow.style.top = next.y + "px";
    });

    function endResumeDrag(event) {
      if (!windowDragging) return;
      windowDragging = false;
      resumeWindow.classList.remove("is-dragging");
      try {
        if (resumeTitlebar.hasPointerCapture(event.pointerId)) resumeTitlebar.releasePointerCapture(event.pointerId);
      } catch (error) {}
    }

    resumeTitlebar.addEventListener("pointerup", endResumeDrag);
    resumeTitlebar.addEventListener("pointercancel", endResumeDrag);
  }

  const contactWindow = modal.querySelector(".contact-window");
  const contactIcon = modal.querySelector(".desktop-icon-contact");
  const contactTab = modal.querySelector(".program-tab-contact");
  const contactFrame = contactWindow ? contactWindow.querySelector(".contact-window-frame") : null;
  const contactFrom = contactWindow ? contactWindow.querySelector(".contact-from") : null;
  const contactSubject = contactWindow ? contactWindow.querySelector(".contact-subject") : null;
  const contactBody = contactWindow ? contactWindow.querySelector(".contact-body") : null;
  const contactSend = contactWindow ? contactWindow.querySelector(".contact-tool-send") : null;
  const contactNew = contactWindow ? contactWindow.querySelector(".contact-tool-new") : null;
  const contactChromeMask = contactWindow ? contactWindow.querySelector(".contact-chrome-mask") : null;
  const contactMinBtn = contactWindow ? contactWindow.querySelector(".win-btn-min") : null;
  const contactMaxBtn = contactWindow ? contactWindow.querySelector(".win-btn-max") : null;
  const contactCloseBtn = contactWindow ? contactWindow.querySelector(".win-btn-close") : null;
  const contactFileBtn = contactWindow ? contactWindow.querySelector(".win-menu-btn-file") : null;
  const contactViewBtn = contactWindow ? contactWindow.querySelector(".win-menu-btn-view") : null;
  const contactFileMenu = contactWindow ? contactWindow.querySelector(".win-menu-file") : null;
  const contactViewMenu = contactWindow ? contactWindow.querySelector(".win-menu-view") : null;
  const contactExitRow = contactWindow ? contactWindow.querySelector(".win-menu-exit") : null;
  const contactMaxRow = contactWindow ? contactWindow.querySelector(".win-menu-max") : null;
  const contactMinRow = contactWindow ? contactWindow.querySelector(".win-menu-min") : null;
  const contactMenus = {
    fileBtn: contactFileBtn,
    viewBtn: contactViewBtn,
    fileMenu: contactFileMenu,
    viewMenu: contactViewMenu
  };
  let contactSavedLeft = "";
  let contactSavedTop = "";
  const CONTACT_W = 1502;
  const CONTACT_H = 1456;
  const CONTACT_MAX_W = 2694;
  const CONTACT_MAX_H = 1700;

  function layoutContactLarge() {
    placeWindowButton(contactMinBtn, 2442, 16, 67, 67, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactMaxBtn, 2518, 16, 67, 67, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactCloseBtn, 2594, 16, 67, 67, CONTACT_MAX_W, CONTACT_MAX_H);
    layoutMenusOn(contactMenus, CONTACT_MAX_W, CONTACT_MAX_H, [30, 108, 140, 60], [300, 108, 160, 60], [30, 172], [300, 172]);
    const maximized = contactWindow && contactWindow.classList.contains("is-maximized");
    if (contactMaxBtn) {
      contactMaxBtn.classList.toggle("is-restore", maximized);
      contactMaxBtn.setAttribute("aria-label", maximized ? "Restore" : "Maximize");
    }
    setWindowButtonImages(contactMaxBtn, maximized ? "restore" : "max");
    if (contactFrame) setImageSrc(contactFrame, "assets/laptop/folder-contact-max.png");
    placeWindowButton(contactFrom, 237, 429, 2400, 62, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactSubject, 237, 529, 2400, 62, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactBody, 43, 665, 2594, 946, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactSend, 31, 187, 373, 113, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactNew, 459, 187, 383, 116, CONTACT_MAX_W, CONTACT_MAX_H);
    placeWindowButton(contactChromeMask, 28, 1646, 120, 48, CONTACT_MAX_W, CONTACT_MAX_H);
    syncViewOptions(contactWindow);
  }

  function layoutContactCompact() {
    placeWindowButton(contactMinBtn, 1286, 13, 58, 57, CONTACT_W, CONTACT_H);
    placeWindowButton(contactMaxBtn, 1352, 13, 57, 57, CONTACT_W, CONTACT_H);
    placeWindowButton(contactCloseBtn, 1417, 13, 57, 57, CONTACT_W, CONTACT_H);
    layoutMenusOn(contactMenus, CONTACT_W, CONTACT_H, [20, 96, 112, 52], [258, 96, 130, 52], [20, 148], [258, 148], 1);
    if (contactMaxBtn) {
      contactMaxBtn.classList.remove("is-restore");
      contactMaxBtn.setAttribute("aria-label", "Maximize");
    }
    setWindowButtonImages(contactMaxBtn, "max");
    if (contactFrame) setImageSrc(contactFrame, "assets/laptop/folder-contact-min.png");
    placeWindowButton(contactFrom, 203, 367, 1268, 53, CONTACT_W, CONTACT_H);
    placeWindowButton(contactSubject, 203, 453, 1268, 53, CONTACT_W, CONTACT_H);
    placeWindowButton(contactBody, 37, 569, 1432, 810, CONTACT_W, CONTACT_H);
    placeWindowButton(contactSend, 26, 160, 324, 98, CONTACT_W, CONTACT_H);
    placeWindowButton(contactNew, 394, 160, 324, 98, CONTACT_W, CONTACT_H);
    placeWindowButton(contactChromeMask, 24, 1408, 100, 42, CONTACT_W, CONTACT_H);
    syncViewOptions(contactWindow);
  }

  placeWindowButton(contactExitRow, 4, 168, 456, 96, 484, 288);
  placeWindowButton(contactMaxRow, 4, 4, 462, 81, 491, 187);
  placeWindowButton(contactMinRow, 4, 83, 462, 80, 491, 187);
  layoutContactCompact();

  function setContactMenu(name) {
    const fileOpen = name === "file";
    const viewOpen = name === "view";
    if (contactFileMenu) contactFileMenu.classList.toggle("is-open", fileOpen);
    if (contactViewMenu) contactViewMenu.classList.toggle("is-open", viewOpen);
    if (contactFileBtn) contactFileBtn.setAttribute("aria-expanded", fileOpen ? "true" : "false");
    if (contactViewBtn) contactViewBtn.setAttribute("aria-expanded", viewOpen ? "true" : "false");
    if (contactWindow) {
      contactWindow.querySelectorAll(".win-menu-row").forEach((row) => {
        if (document.activeElement === row) row.blur();
      });
    }
  }

  function toggleContactMenu(name) {
    if (!contactWindow || !contactWindow.classList.contains("is-open")) return;
    const menu = name === "file" ? contactFileMenu : contactViewMenu;
    if (menu && menu.classList.contains("is-open")) setContactMenu(null);
    else {
      closeStartMenu();
      setWindowMenu(null);
      setWebsiteMenu(null);
      setResumeMenu(null);
      setContactMenu(name);
    }
  }

  function setContactTab(shown, focused) {
    if (!contactTab) return;
    contactTab.classList.toggle("is-shown", shown);
    contactTab.classList.toggle("is-focused", shown && focused);
    contactTab.setAttribute("aria-hidden", shown ? "false" : "true");
    contactTab.setAttribute("aria-pressed", shown && focused ? "true" : "false");
  }

  function focusContactWindow() {
    setContactTab(true, true);
    if (projectsTab && projectsTab.classList.contains("is-shown")) setProjectsTab(true, false);
    if (websiteTab && websiteTab.classList.contains("is-shown")) setWebsiteTab(true, false);
    if (resumeTab && resumeTab.classList.contains("is-shown")) setResumeTab(true, false);
    raiseWindow(contactWindow);
  }

  function maximizeContactWindow() {
    if (!contactWindow || !contactWindow.classList.contains("is-open")) return;
    if (contactWindow.classList.contains("is-maximized")) return;
    contactSavedLeft = contactWindow.style.left;
    contactSavedTop = contactWindow.style.top;
    contactWindow.style.left = "";
    contactWindow.style.top = "";
    contactWindow.classList.add("is-maximized");
    layoutContactLarge();
  }

  function restoreContactWindow() {
    if (!contactWindow || !contactWindow.classList.contains("is-maximized")) return;
    contactWindow.classList.remove("is-maximized");
    contactWindow.style.left = contactSavedLeft;
    contactWindow.style.top = contactSavedTop;
    layoutContactCompact();
  }

  function shrinkContactWindow() {
    if (!contactWindow || !contactWindow.classList.contains("is-open")) return;
    setContactMenu(null);
    contactWindow.classList.remove("is-maximized");
    contactWindow.style.left = "";
    contactWindow.style.top = "";
    contactSavedLeft = "";
    contactSavedTop = "";
    layoutContactCompact();
  }

  function openContactWindow(forceCompact) {
    if (!contactWindow) return;
    closeStartMenu();
    setContactMenu(null);
    setWindowMenu(null);
    setWebsiteMenu(null);
    setResumeMenu(null);
    if (forceCompact) {
      contactWindow.classList.remove("is-maximized");
      contactWindow.style.left = "";
      contactWindow.style.top = "";
      contactSavedLeft = "";
      contactSavedTop = "";
      layoutContactCompact();
    }
    contactWindow.classList.add("is-open");
    contactWindow.setAttribute("aria-hidden", "false");
    focusContactWindow();
  }

  function openContactFromLauncher() {
    openContactWindow(true);
  }

  function minimizeContactWindow() {
    if (!contactWindow || !contactWindow.classList.contains("is-open")) return;
    setContactMenu(null);
    contactWindow.classList.remove("is-open");
    contactWindow.setAttribute("aria-hidden", "true");
    setContactTab(true, false);
    if (websiteWindow && websiteWindow.classList.contains("is-open")) {
      setWebsiteTab(true, true);
      raiseWindow(websiteWindow);
    } else if (projectsWindow && projectsWindow.classList.contains("is-open")) {
      setProjectsTab(true, true);
      raiseWindow(projectsWindow);
    } else if (resumeWindow && resumeWindow.classList.contains("is-open")) {
      setResumeTab(true, true);
      raiseWindow(resumeWindow);
    }
  }

  function closeContactWindow() {
    if (!contactWindow) return;
    setContactMenu(null);
    contactWindow.classList.remove("is-open", "is-dragging", "is-maximized");
    contactWindow.setAttribute("aria-hidden", "true");
    contactWindow.style.left = "";
    contactWindow.style.top = "";
    contactSavedLeft = "";
    contactSavedTop = "";
    layoutContactCompact();
    setContactTab(false, false);
  }

  function resetContactForm() {
    if (contactFrom) contactFrom.value = "";
    if (contactSubject) contactSubject.value = "";
    if (contactBody) contactBody.value = "";
    if (contactFrom && contactWindow && contactWindow.classList.contains("is-open")) contactFrom.focus();
  }

  function sendContactMessage(event) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const subject = contactSubject ? contactSubject.value : "";
    const body = contactBody ? contactBody.value : "";
    window.location.href = "mailto:beverlyruanli@hotmail.com" +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  }

  if (contactSend) {
    contactSend.addEventListener("click", sendContactMessage);
  }

  if (contactNew) {
    contactNew.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      focusContactWindow();
    });
    contactNew.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      resetContactForm();
    });
  }

  [contactFrom, contactSubject, contactBody].forEach((field) => {
    if (!field) return;
    field.addEventListener("pointerdown", () => {
      setContactMenu(null);
      focusContactWindow();
    });
  });

  if (contactWindow) {
    contactWindow.addEventListener("pointerdown", () => {
      if (!contactWindow.classList.contains("is-open")) return;
      focusContactWindow();
    });
    contactWindow.querySelectorAll(".win-btn").forEach((button) => {
      button.addEventListener("pointerdown", (event) => {
        event.stopPropagation();
        setContactMenu(null);
      });
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (button.classList.contains("win-btn-min")) {
          if (contactWindow.classList.contains("is-open")) playXpSound(xpMinimizeSound);
          minimizeContactWindow();
        }
        else if (button.classList.contains("win-btn-close")) closeContactWindow();
        else if (button.classList.contains("win-btn-max")) {
          if (contactWindow.classList.contains("is-maximized")) restoreContactWindow();
          else maximizeContactWindow();
        }
      });
    });
  }

  [contactFileBtn, contactViewBtn, contactFileMenu, contactViewMenu].forEach((el) => {
    if (!el) return;
    el.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  if (contactFileBtn) {
    contactFileBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleContactMenu("file");
    });
  }

  if (contactViewBtn) {
    contactViewBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggleContactMenu("view");
    });
  }

  if (contactExitRow) {
    contactExitRow.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      closeContactWindow();
    });
  }

  if (contactMaxRow) {
    contactMaxRow.addEventListener("click", (event) => {
      if (contactMaxRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      setContactMenu(null);
      maximizeContactWindow();
    });
  }

  if (contactMinRow) {
    contactMinRow.addEventListener("click", (event) => {
      if (contactMinRow.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      shrinkContactWindow();
    });
  }

  if (contactTab) {
    contactTab.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    contactTab.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!contactTab.classList.contains("is-shown")) return;
      const contactOpen = contactWindow && contactWindow.classList.contains("is-open");
      if (contactOpen && contactTab.classList.contains("is-focused")) minimizeContactWindow();
      else openContactWindow(false);
    });
  }

  if (contactIcon) {
    let contactDownX = 0;
    let contactDownY = 0;
    let contactMoved = false;
    contactIcon.addEventListener("pointerdown", (event) => {
      contactDownX = event.clientX;
      contactDownY = event.clientY;
      contactMoved = false;
    });
    contactIcon.addEventListener("pointermove", (event) => {
      if (contactMoved) return;
      const dx = event.clientX - contactDownX;
      const dy = event.clientY - contactDownY;
      if (dx * dx + dy * dy > 16) contactMoved = true;
    });
    contactIcon.addEventListener("click", (event) => {
      if (contactMoved) return;
      event.preventDefault();
      event.stopPropagation();
      icons.forEach((icon) => icon.classList.remove("is-selected"));
      contactIcon.classList.add("is-selected");
      openContactFromLauncher();
    });
  }

  const contactTitlebar = contactWindow ? contactWindow.querySelector(".projects-titlebar") : null;
  if (contactTitlebar && contactWindow && desktop) {
    const SCREEN_BLEED = 288;
    const DESKTOP_BOTTOM = 0.952968;
    let windowDragging = false;
    let windowStartX = 0;
    let windowStartY = 0;
    let windowOriginX = 0;
    let windowOriginY = 0;

    function clampContactWindow(x, y) {
      const bounds = desktop.getBoundingClientRect();
      const width = contactWindow.offsetWidth;
      const reachable = Math.min(SCREEN_BLEED, width, bounds.width);
      let minX = Math.max(-SCREEN_BLEED, reachable - width);
      let maxX = Math.min(bounds.width - SCREEN_BLEED, bounds.width - reachable);
      if (minX > maxX) {
        minX = Math.min(0, bounds.width - width);
        maxX = Math.max(minX, bounds.width - reachable);
      }
      const maxY = Math.max(0, bounds.height * DESKTOP_BOTTOM - contactWindow.offsetHeight);
      return {
        x: Math.min(maxX, Math.max(minX, x)),
        y: Math.min(maxY, Math.max(0, y))
      };
    }

    contactTitlebar.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (!contactWindow.classList.contains("is-open")) return;
      setContactMenu(null);
      setWindowMenu(null);
      setWebsiteMenu(null);
      setResumeMenu(null);
      focusContactWindow();
      if (contactWindow.classList.contains("is-maximized")) return;
      event.preventDefault();
      event.stopPropagation();
      closeStartMenu();
      windowDragging = true;
      try { contactTitlebar.setPointerCapture(event.pointerId); } catch (error) {}
      contactWindow.classList.add("is-dragging");
      const bounds = desktop.getBoundingClientRect();
      const rect = contactWindow.getBoundingClientRect();
      windowOriginX = rect.left - bounds.left;
      windowOriginY = rect.top - bounds.top;
      windowStartX = event.clientX;
      windowStartY = event.clientY;
    });

    contactTitlebar.addEventListener("pointermove", (event) => {
      if (!windowDragging) return;
      const next = clampContactWindow(
        windowOriginX + (event.clientX - windowStartX),
        windowOriginY + (event.clientY - windowStartY)
      );
      contactWindow.style.left = next.x + "px";
      contactWindow.style.top = next.y + "px";
    });

    function endContactDrag(event) {
      if (!windowDragging) return;
      windowDragging = false;
      contactWindow.classList.remove("is-dragging");
      try {
        if (contactTitlebar.hasPointerCapture(event.pointerId)) contactTitlebar.releasePointerCapture(event.pointerId);
      } catch (error) {}
    }

    contactTitlebar.addEventListener("pointerup", endContactDrag);
    contactTitlebar.addEventListener("pointercancel", endContactDrag);
  }

  modal.querySelectorAll(".menu-row").forEach((row) => {
    if (row.dataset.action === "logoff" || row.dataset.action === "turnoff") return;
    row.addEventListener("pointerenter", () => {
      row.classList.add("is-hover");
      if (row.dataset.action === "recent") openFlyout();
    });
    row.addEventListener("pointerleave", () => {
      row.classList.remove("is-hover");
      if (row.dataset.action === "recent") closeFlyout();
    });
    row.addEventListener("focus", () => {
      if (row.dataset.action === "recent") openFlyout();
    });
    row.addEventListener("blur", () => {
      if (row.dataset.action === "recent") closeFlyout();
    });
    row.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (row.dataset.action === "recent") openFlyout();
      else playXpSound(xpMenuSound);
      handleMenuAction(row.dataset.action);
    });
  });

  if (trayToggle) {
    trayToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setTray(!trayOpen);
    });
  }

  if (startButton) {
    startButton.addEventListener("click", (event) => {
      event.stopPropagation();
      playXpSound(xpStartSound);
      toggleStartMenu();
    });
  }

  function selectProject(item) {
    modal.querySelectorAll(".project-item.is-selected").forEach((other) => {
      if (other !== item) other.classList.remove("is-selected");
    });
    item.classList.add("is-selected");
  }

  function clearProjectSelection() {
    modal.querySelectorAll(".project-item.is-selected").forEach((item) => {
      item.classList.remove("is-selected");
    });
  }

  modal.querySelectorAll(".project-item").forEach((item) => {
    item.addEventListener("pointerenter", () => {
      item.classList.add("is-hover");
    });
    item.addEventListener("pointerleave", () => {
      item.classList.remove("is-hover");
    });
  });

  [
    [".project-item-aca", "ACA-exp.png", "ACA case study"],
    [".project-item-ogm", "OGM-exp.png", "Ocean Gate Ministries case study"],
    [".project-item-bd", "BD-exp.png", "Blind Dog case study"]
  ].forEach(([selector, file, label]) => {
    const item = modal.querySelector(selector);
    if (!item) return;
    item.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      selectProject(item);
      openCaseStudy(file, label);
    });
  });

  if (projectsWindow) {
    projectsWindow.addEventListener("click", (event) => {
      if (event.target.closest(".project-item, .win-btn, .win-menu-btn, .win-menu")) return;
      clearProjectSelection();
    });
  }

  function clearProjectHover() {
    modal.querySelectorAll(".project-item.is-hover, .project-item.is-selected").forEach((item) => {
      item.classList.remove("is-hover", "is-selected");
    });
  }

  function clearIconHighlight() {
    icons.forEach((icon) => {
      icon.classList.remove("is-hover", "is-dragging", "is-selected");
    });
  }

  function resetDesktop() {
    icons.forEach((icon, index) => {
      icon.dataset.col = "0";
      icon.dataset.row = String(index);
      icon.style.left = "";
      icon.style.top = "";
      icon.style.zIndex = "";
      icon.classList.remove("is-hover", "is-dragging", "is-selected");
    });
    if (note) {
      note.style.left = "";
      note.style.top = "";
      note.style.zIndex = "";
      note.classList.remove("is-dragging", "is-hidden");
    }
    if (noteBody) noteBody.value = NOTE_DEFAULT;
    closeStartMenu();
    closeProjectsWindow();
    closeWebsiteWindow();
    closeResumeWindow();
    setTray(false);
  }

  function columnCount(bounds, icon) {
    const maxLeft = Math.max(0, bounds.width - icon.offsetWidth);
    let count = 0;
    while (count < 24) {
      const x = ((COL_ORIGIN + count * COL_PITCH) / 100) * bounds.width;
      if (x > maxLeft + 0.5) break;
      count += 1;
    }
    return Math.max(1, count);
  }

  function snapIcon(icon) {
    const bounds = desktop.getBoundingClientRect();
    const rect = icon.getBoundingClientRect();
    const x = rect.left - bounds.left;
    const y = rect.top - bounds.top;
    const taken = {};
    icons.forEach((other) => {
      if (other === icon) return;
      taken[other.dataset.col + ":" + other.dataset.row] = true;
    });
    const cols = columnCount(bounds, icon);
    let best = null;
    for (let row = 0; row < ROW_ORIGINS.length; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        if (taken[col + ":" + row]) continue;
        const origin = clampDrag(
          icon,
          ((COL_ORIGIN + col * COL_PITCH) / 100) * bounds.width,
          (ROW_ORIGINS[row] / 100) * bounds.height
        );
        const dx = origin.x - x;
        const dy = origin.y - y;
        const dist = dx * dx + dy * dy;
        if (!best || dist < best.dist) best = { col: col, row: row, x: origin.x, y: origin.y, dist: dist };
      }
    }
    if (!best) return;
    icon.dataset.col = String(best.col);
    icon.dataset.row = String(best.row);
    icon.style.left = best.x + "px";
    icon.style.top = best.y + "px";
  }

  function clampDrag(item, x, y) {
    const bounds = desktop.getBoundingClientRect();
    const maxX = Math.max(0, bounds.width - item.offsetWidth);
    const maxY = Math.max(0, bounds.height * (1 - TASKBAR_RATIO) - item.offsetHeight);
    return {
      x: Math.min(maxX, Math.max(0, x)),
      y: Math.min(maxY, Math.max(0, y))
    };
  }

  dragItems.forEach((item) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;

    item.addEventListener("pointerenter", () => {
      if (item.classList.contains("desktop-icon")) item.classList.add("is-hover");
    });

    item.addEventListener("pointerleave", () => {
      if (!item.classList.contains("desktop-icon") || dragging) return;
      item.classList.remove("is-hover");
    });

    item.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      if (event.target.closest(".desktop-note-close")) return;
      if (item.classList.contains("desktop-note") && !event.target.closest(".desktop-note-header")) return;
      dragging = true;
      try { item.setPointerCapture(event.pointerId); } catch (error) {}
      item.classList.add("is-dragging");
      dragDepth += 1;
      item.style.zIndex = String(dragDepth);
      const bounds = desktop.getBoundingClientRect();
      const rect = item.getBoundingClientRect();
      originX = rect.left - bounds.left;
      originY = rect.top - bounds.top;
      startX = event.clientX;
      startY = event.clientY;
    });

    item.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const next = clampDrag(
        item,
        originX + (event.clientX - startX),
        originY + (event.clientY - startY)
      );
      item.style.left = next.x + "px";
      item.style.top = next.y + "px";
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      item.classList.remove("is-dragging", "is-selected");
      if (item.classList.contains("desktop-icon")) snapIcon(item);
      try {
        if (item.hasPointerCapture(event.pointerId)) item.releasePointerCapture(event.pointerId);
      } catch (error) {}
      if (!item.classList.contains("desktop-icon")) return;
      const under = document.elementFromPoint(event.clientX, event.clientY);
      if (!under || !item.contains(under)) item.classList.remove("is-hover");
    }

    item.addEventListener("pointerup", endDrag);
    item.addEventListener("pointercancel", endDrag);
  });

  if (desktop) {
    desktop.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".desktop-icon")) clearIconHighlight();
      closeStartMenu();
    });
  }

  if (noteClose && note) {
    noteClose.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    noteClose.addEventListener("click", (event) => {
      event.stopPropagation();
      note.classList.add("is-hidden");
    });
  }

  let caseStudyToken = 0;

  function whenCaseStudyHidden() {
    if (acaModal.classList.contains("is-open") || acaModal.classList.contains("is-prep")) hideCaseStudy();
    if (!acaModal.classList.contains("is-closing")) return Promise.resolve();
    const viewer = acaModal.querySelector(".aca-viewer");
    return new Promise((resolve) => {
      const finish = () => {
        clearTimeout(timer);
        if (viewer) viewer.removeEventListener("animationend", onEnd);
        resolve();
      };
      const onEnd = (event) => {
        if (event.target !== viewer || event.animationName !== "aca-sheet-out") return;
        finish();
      };
      const timer = setTimeout(finish, 340);
      if (viewer) viewer.addEventListener("animationend", onEnd);
    });
  }

  function nextFrame() {
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      requestAnimationFrame(finish);
      window.setTimeout(finish, 32);
    });
  }

  function alignAcaProblemText() {
    if (!acaCase || acaCase.hidden || !acaModal.classList.contains("is-aca")) return;
    const tldr = acaCase.querySelector(".aca-tldr-label");
    const header = acaCase.querySelector(".aca-problem-header");
    const copy = acaCase.querySelector(".aca-problem-copy");
    const bodies = acaCase.querySelectorAll(".aca-problem-copy > p:not(.aca-problem-constraints)");
    if (!tldr || !header || !copy || !bodies.length) return;
    const cardLeft = acaCase.getBoundingClientRect().left;
    const target = Math.max(0, tldr.getBoundingClientRect().left - cardLeft);
    header.style.marginLeft = target + "px";
    header.style.maxWidth = "calc(100% - " + target + "px)";
    const heading = acaCase.querySelector(".aca-problem h2");
    const constraints = acaCase.querySelector(".aca-problem-constraints");
    if (!heading || !constraints) return;
    const copyLeft = copy.getBoundingClientRect().left - cardLeft;
    const headingLeft = heading.getBoundingClientRect().left - cardLeft;
    const bodyShift = headingLeft - copyLeft;
    bodies.forEach((paragraph) => {
      paragraph.style.marginLeft = bodyShift + "px";
    });
    constraints.style.paddingLeft = "0px";
    constraints.style.marginLeft = bodyShift + "px";
    const list = acaCase.querySelector(".aca-constraint-list");
    const pill = list && list.querySelector("li");
    if (list && pill) {
      list.style.marginLeft = "0px";
      const pillShift = constraints.getBoundingClientRect().left + 50 - pill.getBoundingClientRect().left;
      list.style.marginLeft = pillShift + "px";
    }
    alignAcaResearchText();
    alignAcaProcessText();
    alignAcaMetricsText();
  }

  function alignAcaResearchText() {
    if (!acaCase || acaCase.hidden || !acaModal.classList.contains("is-aca")) return;
    const tldr = acaCase.querySelector(".aca-tldr-label");
    const header = acaCase.querySelector(".aca-research-header");
    const heading = acaCase.querySelector(".aca-research h2");
    const texts = acaCase.querySelectorAll(".aca-research-intro, .aca-research-transition");
    const maps = acaCase.querySelectorAll(".aca-research-map");
    if (!tldr || !header || !heading || !texts.length) return;
    const section = acaCase.querySelector(".aca-research");
    const cardLeft = acaCase.getBoundingClientRect().left;
    const target = Math.max(0, tldr.getBoundingClientRect().left - cardLeft);
    header.style.marginLeft = target + "px";
    header.style.maxWidth = "calc(100% - " + target + "px)";
    const sectionLeft = section.getBoundingClientRect().left - cardLeft;
    const headingLeft = heading.getBoundingClientRect().left - cardLeft;
    texts.forEach((paragraph) => {
      paragraph.style.marginLeft = (headingLeft - sectionLeft) + "px";
    });
    const intro = acaCase.querySelector(".aca-research-intro");
    const bodyLeft = intro.getBoundingClientRect().left - section.getBoundingClientRect().left;
    const bodyWidth = heading.getBoundingClientRect().width;
    maps.forEach((map) => {
      map.style.marginLeft = bodyLeft + "px";
      map.style.marginRight = "0px";
      map.style.width = bodyWidth + "px";
      map.style.maxWidth = "100%";
      map.style.height = "auto";
    });
    alignAcaProcessText();
  }

  function alignAcaProcessText() {
    if (!acaCase || acaCase.hidden || !acaModal.classList.contains("is-aca")) return;
    const tldr = acaCase.querySelector(".aca-tldr-label");
    const header = acaCase.querySelector(".aca-process-header");
    const heading = acaCase.querySelector(".aca-process h2");
    const intro = acaCase.querySelector(".aca-process-intro");
    const steps = acaCase.querySelectorAll(".aca-process-step");
    const shots = acaCase.querySelectorAll(".aca-process-shots");
    if (!tldr || !header || !heading || !intro || !steps.length) return;
    const section = acaCase.querySelector(".aca-process");
    const cardLeft = acaCase.getBoundingClientRect().left;
    const target = Math.max(0, tldr.getBoundingClientRect().left - cardLeft);
    header.style.marginLeft = target + "px";
    header.style.maxWidth = "calc(100% - " + target + "px)";
    const sectionLeft = section.getBoundingClientRect().left - cardLeft;
    const headingLeft = heading.getBoundingClientRect().left - cardLeft;
    const bodyShift = headingLeft - sectionLeft;
    const researchHeading = acaCase.querySelector(".aca-research h2");
    const measure = Math.max(0, researchHeading ? researchHeading.getBoundingClientRect().width : heading.getBoundingClientRect().width);
    const indexColumn = Math.max(0, headingLeft - target);
    intro.style.marginLeft = bodyShift + "px";
    intro.style.maxWidth = measure + "px";
    steps.forEach((step) => {
      step.style.marginLeft = target + "px";
      step.style.width = "calc(100% - " + target + "px)";
      step.style.maxWidth = "calc(100% - " + target + "px)";
      step.style.gridTemplateColumns = indexColumn + "px minmax(0, 1fr)";
      step.style.columnGap = "0px";
    });
    shots.forEach((row) => {
      row.style.marginLeft = "0px";
      row.style.width = measure + "px";
      row.style.maxWidth = "100%";
    });
    alignAcaMetricsText();
  }

  function alignAcaMetricsText() {
    if (!acaCase || acaCase.hidden || !acaModal.classList.contains("is-aca")) return;
    const tldr = acaCase.querySelector(".aca-tldr-label");
    const header = acaCase.querySelector(".aca-metrics-header");
    const heading = acaCase.querySelector(".aca-metrics h2");
    const intro = acaCase.querySelector(".aca-metrics-intro");
    const impact = acaCase.querySelector(".aca-metrics-impact");
    const framework = acaCase.querySelector(".aca-metrics-framework");
    if (!tldr || !header || !heading || !intro || !impact || !framework) return;
    const section = acaCase.querySelector(".aca-metrics");
    const cardLeft = acaCase.getBoundingClientRect().left;
    const target = Math.max(0, tldr.getBoundingClientRect().left - cardLeft);
    header.style.marginLeft = target + "px";
    header.style.maxWidth = "calc(100% - " + target + "px)";
    const sectionLeft = section.getBoundingClientRect().left - cardLeft;
    const headingLeft = heading.getBoundingClientRect().left - cardLeft;
    const bodyShift = headingLeft - sectionLeft;
    const researchHeading = acaCase.querySelector(".aca-research h2");
    const measure = Math.max(0, researchHeading ? researchHeading.getBoundingClientRect().width : heading.getBoundingClientRect().width);
    const caseWidth = acaCase.getBoundingClientRect().width;
    const cardWidth = Math.max(measure, Math.max(0, caseWidth - bodyShift - target));
    intro.style.marginLeft = bodyShift + "px";
    intro.style.maxWidth = measure + "px";
    [impact, framework].forEach((block) => {
      block.style.marginLeft = bodyShift + "px";
      block.style.width = cardWidth + "px";
      block.style.maxWidth = "100%";
    });
    alignAcaReflectionsText();
  }

  function alignAcaReflectionsText() {
    if (!acaCase || acaCase.hidden || !acaModal.classList.contains("is-aca")) return;
    const tldr = acaCase.querySelector(".aca-tldr-label");
    const kicker = acaCase.querySelector(".aca-reflections-kicker");
    const list = acaCase.querySelector(".aca-reflections-list");
    if (!tldr || !kicker || !list) return;
    const section = acaCase.querySelector(".aca-reflections");
    const cardLeft = acaCase.getBoundingClientRect().left;
    const target = Math.max(0, tldr.getBoundingClientRect().left - cardLeft);
    kicker.style.marginLeft = target + "px";
    const metricsHeading = acaCase.querySelector(".aca-metrics h2");
    const researchHeading = acaCase.querySelector(".aca-research h2");
    const guide = metricsHeading || researchHeading;
    if (!guide || !section) return;
    const bodyShift = guide.getBoundingClientRect().left - section.getBoundingClientRect().left;
    const caseWidth = acaCase.getBoundingClientRect().width;
    const width = Math.max(0, caseWidth - (guide.getBoundingClientRect().left - cardLeft) - target);
    list.style.marginLeft = bodyShift + "px";
    list.style.width = width + "px";
    list.style.maxWidth = "100%";
  }

  function setAcaNavActive(id) {
    acaNavItems.forEach((item) => {
      const active = item.dataset.acaTarget === id;
      item.classList.toggle("is-active", active);
      if (active) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    });
  }

  function updateAcaNavFromScroll() {
    if (!acaModal.classList.contains("is-aca") || !acaScene || !acaSections.length) return;
    const marker = acaScene.getBoundingClientRect().top + 120;
    let current = acaSections[0];
    acaSections.forEach((section) => {
      if (section.getBoundingClientRect().top <= marker) current = section;
    });
    if (current) setAcaNavActive(current.id);
    updateAcaProcessIndices();
  }

  function updateAcaProcessIndices() {
    if (!acaModal.classList.contains("is-aca") || !acaCase || !acaScene) return;
    const steps = acaCase.querySelectorAll(".aca-process-step");
    if (!steps.length) return;
    const marker = acaScene.getBoundingClientRect().top + 48;
    let active = null;
    steps.forEach((step) => {
      if (step.getBoundingClientRect().top <= marker) active = step;
    });
    steps.forEach((step) => {
      const index = step.querySelector(".aca-process-index");
      if (!index) return;
      const rect = step.getBoundingClientRect();
      const isPassed = rect.bottom <= marker;
      const isActive = !isPassed && step === active;
      index.classList.toggle("is-active", !!isActive);
      index.classList.toggle("is-passed", isPassed);
    });
  }

  let acaLofiStaggerObserver = null;
  let acaHifiStaggerObserver = null;
  let acaMergeStaggerObserver = null;
  let acaMergeLayer = null;
  let acaMergePlayed = false;
  let acaMergeToken = 0;

  function getAcaProcessShotEls(stepAttr, rowSelector) {
    if (!acaCase) return null;
    const step = acaCase.querySelector(stepAttr);
    if (!step) return null;
    const row = step.querySelector(rowSelector);
    if (!row) return null;
    return { step, row };
  }

  function clearAcaHifiDealVars(row) {
    Array.prototype.forEach.call(row.querySelectorAll("img"), (img) => {
      img.style.removeProperty("--deal-x");
      img.style.removeProperty("--deal-z");
    });
  }

  function prepareAcaHifiDeal(row) {
    const imgs = row.querySelectorAll("img");
    if (!imgs.length) return;
    // offsetLeft ignores CSS transforms, so stacked cards still measure true layout slots
    const originLeft = imgs[0].offsetLeft;
    Array.prototype.forEach.call(imgs, (img, index) => {
      const dealX = originLeft - img.offsetLeft;
      img.style.setProperty("--deal-x", dealX + "px");
      img.style.setProperty("--deal-z", String(imgs.length - index));
    });
  }

  const ACA_HIFI5_VALUATION = 1220600;
  const ACA_HIFI_MERGE_DURATION = 1000;
  const ACA_HIFI_MERGE_STAGGER = 260;

  function formatAcaHifi5Valuation(value) {
    return (
      "$" +
      Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }

  function getAcaHifi5ValuationEl() {
    return acaCase ? acaCase.querySelector(".aca-hifi5-valuation") : null;
  }

  function resetAcaHifi5Valuation() {
    const el = getAcaHifi5ValuationEl();
    if (!el) return;
    el.textContent = formatAcaHifi5Valuation(0);
    el.classList.remove("is-live");
  }

  function settleAcaHifi5Valuation() {
    const el = getAcaHifi5ValuationEl();
    if (!el) return;
    el.textContent = formatAcaHifi5Valuation(ACA_HIFI5_VALUATION);
    el.classList.add("is-live");
  }

  function playAcaHifi5ValuationCount(durationMs, token) {
    const el = getAcaHifi5ValuationEl();
    if (!el) return;
    el.classList.add("is-live");
    el.textContent = formatAcaHifi5Valuation(0);
    const start = performance.now();
    // Ease close to cubic-bezier(0.22, 1, 0.36, 1)
    const ease = (t) => 1 - Math.pow(1 - t, 3.7);
    const step = (now) => {
      if (token !== acaMergeToken) return;
      const t = Math.min(1, (now - start) / durationMs);
      el.textContent = formatAcaHifi5Valuation(ACA_HIFI5_VALUATION * ease(t));
      if (t < 1) {
        window.requestAnimationFrame(step);
        return;
      }
      el.textContent = formatAcaHifi5Valuation(ACA_HIFI5_VALUATION);
    };
    window.requestAnimationFrame(step);
  }

  function clearAcaHifiMerge() {
    acaMergeToken += 1;
    acaMergePlayed = false;
    if (acaMergeLayer) {
      acaMergeLayer.remove();
      acaMergeLayer = null;
    }
    resetAcaHifi5Valuation();
  }

  function playAcaLofiRise(row) {
    if (row.classList.contains("is-in")) return;
    row.classList.add("is-armed");
    window.requestAnimationFrame(() => {
      row.classList.add("is-in");
    });
  }

  function playAcaHifiDeal(row) {
    if (row.classList.contains("is-in")) return;
    prepareAcaHifiDeal(row);
    row.classList.add("is-armed");
    window.requestAnimationFrame(() => {
      row.classList.add("is-in");
    });
  }

  function playAcaHifiMerge() {
    if (acaMergePlayed || !acaCase) return;
    const hifi = getAcaProcessShotEls("[data-aca-hifi-stagger]", ".aca-process-shots-hifi");
    const merge = getAcaProcessShotEls("[data-aca-merge-stagger]", ".aca-process-shots-single");
    if (!hifi || !merge) return;
    const sources = hifi.row.querySelectorAll("img");
    const target = merge.row.querySelector("img");
    if (!sources.length || !target) return;

    const rootRect = acaCase.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    if (targetRect.width < 2 || targetRect.height < 2) return;

    // Centers in acaCase space so clones scroll with hifi 5 and land on its frame
    const targetCenterX = targetRect.left - rootRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top - rootRect.top + targetRect.height / 2;

    const token = ++acaMergeToken;
    if (acaMergeLayer) {
      acaMergeLayer.remove();
      acaMergeLayer = null;
    }

    const layer = document.createElement("div");
    layer.className = "aca-hifi-merge-layer";
    layer.setAttribute("aria-hidden", "true");
    acaCase.appendChild(layer);
    acaMergeLayer = layer;

    const duration = ACA_HIFI_MERGE_DURATION;
    const stagger = ACA_HIFI_MERGE_STAGGER;
    const countDuration = duration + stagger * Math.max(0, sources.length - 1);
    let remaining = 0;

    Array.prototype.forEach.call(sources, (src, index) => {
      const from = src.getBoundingClientRect();
      if (from.width < 2 || from.height < 2) return;

      const clone = src.cloneNode(true);
      clone.className = "aca-hifi-merge-clone";
      clone.removeAttribute("data-src");
      clone.alt = "";
      clone.setAttribute("aria-hidden", "true");
      clone.draggable = false;

      const fromLeft = from.left - rootRect.left;
      const fromTop = from.top - rootRect.top;
      const sourceCenterX = fromLeft + from.width / 2;
      const sourceCenterY = fromTop + from.height / 2;
      const scaleX = targetRect.width / from.width;
      const scaleY = targetRect.height / from.height;
      const dx = targetCenterX - sourceCenterX;
      const dy = targetCenterY - sourceCenterY;

      Object.assign(clone.style, {
        left: fromLeft + "px",
        top: fromTop + "px",
        width: from.width + "px",
        height: from.height + "px",
        zIndex: String(40 - index),
      });

      layer.appendChild(clone);
      remaining += 1;

      const finishClone = () => {
        if (token !== acaMergeToken) return;
        clone.remove();
        remaining -= 1;
        if (remaining <= 0 && acaMergeLayer === layer) {
          layer.remove();
          acaMergeLayer = null;
        }
      };

      if (typeof clone.animate !== "function") {
        finishClone();
        return;
      }

      const anim = clone.animate(
        [
          {
            offset: 0,
            opacity: 1,
            transform: "translate3d(0, 0, 0) scale(1, 1)",
          },
          {
            offset: 0.4,
            opacity: 1,
            transform:
              "translate3d(" +
              dx * 0.5 +
              "px, " +
              dy * 0.5 +
              "px, 0) scale(" +
              (1 + (scaleX - 1) * 0.5) +
              ", " +
              (1 + (scaleY - 1) * 0.5) * 0.88 +
              ")",
          },
          {
            offset: 0.78,
            opacity: 0.7,
            transform:
              "translate3d(" +
              dx +
              "px, " +
              dy +
              "px, 0) scale(" +
              scaleX +
              ", " +
              scaleY +
              ")",
          },
          {
            offset: 1,
            opacity: 0,
            transform:
              "translate3d(" +
              dx +
              "px, " +
              dy +
              "px, 0) scale(" +
              scaleX +
              ", " +
              scaleY +
              ")",
          },
        ],
        {
          duration: duration,
          delay: index * stagger,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        }
      );

      anim.finished.then(finishClone).catch(finishClone);
    });

    if (remaining <= 0) {
      layer.remove();
      if (acaMergeLayer === layer) acaMergeLayer = null;
      return;
    }

    playAcaHifi5ValuationCount(countDuration, token);
    acaMergePlayed = true;
  }

  function resetAcaProcessShotStaggers() {
    clearAcaHifiMerge();
    const lofi = getAcaProcessShotEls("[data-aca-lofi-stagger]", ".aca-process-shots-lofi");
    if (lofi) lofi.row.classList.remove("is-in", "is-armed");
    const hifi = getAcaProcessShotEls("[data-aca-hifi-stagger]", ".aca-process-shots-hifi");
    if (hifi) {
      hifi.row.classList.remove("is-in", "is-armed");
      clearAcaHifiDealVars(hifi.row);
    }
  }

  function setupAcaProcessShotStaggers() {
    if (!acaCase || !acaScene || !acaModal.classList.contains("is-aca")) return;
    if (acaLofiStaggerObserver) {
      acaLofiStaggerObserver.disconnect();
      acaLofiStaggerObserver = null;
    }
    if (acaHifiStaggerObserver) {
      acaHifiStaggerObserver.disconnect();
      acaHifiStaggerObserver = null;
    }
    if (acaMergeStaggerObserver) {
      acaMergeStaggerObserver.disconnect();
      acaMergeStaggerObserver = null;
    }

    const lofi = getAcaProcessShotEls("[data-aca-lofi-stagger]", ".aca-process-shots-lofi");
    const hifi = getAcaProcessShotEls("[data-aca-hifi-stagger]", ".aca-process-shots-hifi");
    const merge = getAcaProcessShotEls("[data-aca-merge-stagger]", ".aca-process-shots-single");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (lofi) {
      if (reduceMotion) {
        lofi.row.classList.remove("is-armed");
        lofi.row.classList.add("is-in");
      } else {
        lofi.row.classList.remove("is-in");
        lofi.row.classList.add("is-armed");
        acaLofiStaggerObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.intersectionRatio < 0.7) return;
              playAcaLofiRise(lofi.row);
              if (acaLofiStaggerObserver) acaLofiStaggerObserver.unobserve(entry.target);
            });
          },
          {
            root: acaScene,
            threshold: 0.7,
          }
        );
        acaLofiStaggerObserver.observe(lofi.step);
      }
    }

    if (hifi) {
      if (reduceMotion) {
        hifi.row.classList.remove("is-armed");
        clearAcaHifiDealVars(hifi.row);
        hifi.row.classList.add("is-in");
      } else {
        prepareAcaHifiDeal(hifi.row);
        hifi.row.classList.remove("is-in");
        hifi.row.classList.add("is-armed");
        acaHifiStaggerObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.intersectionRatio < 0.7) return;
              playAcaHifiDeal(hifi.row);
              if (acaHifiStaggerObserver) acaHifiStaggerObserver.unobserve(entry.target);
            });
          },
          {
            root: acaScene,
            threshold: 0.7,
          }
        );
        acaHifiStaggerObserver.observe(hifi.step);
      }
    }

    if (merge) {
      if (reduceMotion) {
        settleAcaHifi5Valuation();
      } else {
        resetAcaHifi5Valuation();
        acaMergeStaggerObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.intersectionRatio < 0.6) return;
              playAcaHifiMerge();
              if (!acaMergePlayed) return;
              if (acaMergeStaggerObserver) acaMergeStaggerObserver.unobserve(entry.target);
            });
          },
          {
            root: acaScene,
            threshold: 0.6,
          }
        );
        acaMergeStaggerObserver.observe(merge.step);
      }
    }
  }

  let acaSectionScrollToken = 0;

  function smoothScrollAcaScene(targetTop) {
    const start = acaScene.scrollTop;
    const delta = targetTop - start;
    if (Math.abs(delta) < 1) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      acaScene.scrollTop = targetTop;
      return;
    }
    const duration = Math.min(820, Math.max(320, Math.abs(delta) * 0.42));
    const startTime = performance.now();
    const token = ++acaSectionScrollToken;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const step = (now) => {
      if (token !== acaSectionScrollToken || !acaScene) return;
      const t = Math.min(1, (now - startTime) / duration);
      acaScene.scrollTop = start + delta * ease(t);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function scrollAcaSection(id) {
    const section = acaCase ? acaCase.querySelector("#" + id) : null;
    if (!section || !acaScene) return;
    const top = section.getBoundingClientRect().top - acaScene.getBoundingClientRect().top + acaScene.scrollTop - 28;
    smoothScrollAcaScene(Math.max(0, top));
    setAcaNavActive(id);
  }

  function hydrateAcaCase() {
    if (!acaCase) return;
    Array.prototype.forEach.call(acaCase.querySelectorAll("img[data-src]"), (img) => {
      if (!img.getAttribute("src")) img.src = img.getAttribute("data-src");
    });
  }

  function openCaseStudy(file, label) {
    const token = ++caseStudyToken;
    const isAca = file === "ACA-exp.png";
    const next = isAca ? acaCase : acaSheets.filter((img) => img.dataset.file === file)[0];
    whenCaseStudyHidden().then(() => {
      if (token !== caseStudyToken || !next) return;
      acaSheets.forEach((img) => {
        if (img !== next) img.removeAttribute("src");
      });
      if (isAca) {
        hydrateAcaCase();
        return Promise.resolve();
      }
      if (next.dataset.src && next.getAttribute("src") !== next.dataset.src) next.src = next.dataset.src;
      const ready = next.complete && next.naturalWidth ? Promise.resolve() : (next.decode ? next.decode() : Promise.resolve());
      return ready.catch(() => {});
    }).then(() => {
      if (token !== caseStudyToken || !next) return;
      acaModal.classList.toggle("is-aca", isAca);
      if (acaCase) acaCase.hidden = !isAca;
      if (acaNav) acaNav.hidden = !isAca;
      acaSheets.forEach((img) => {
        const active = !isAca && img === next;
        img.hidden = !active;
        img.alt = active ? label : "";
      });
      if (acaScene) acaScene.scrollTop = 0;
      if (isAca) {
        setAcaNavActive("aca-overview");
        alignAcaProblemText();
        updateAcaProcessIndices();
        resetAcaProcessShotStaggers();
        setupAcaProcessShotStaggers();
      }
      acaModal.setAttribute("aria-label", label);
      acaModal.classList.remove("is-open", "is-settled", "is-closing");
      void acaModal.offsetHeight;
      return nextFrame().then(nextFrame).then(() => {
        if (token !== caseStudyToken) return;
        acaModal.dataset.openedAt = String(performance.now());
        acaModal.setAttribute("aria-modal", "true");
        acaModal.classList.add("is-open");
        acaModal.setAttribute("aria-hidden", "false");
        if (isAca) alignAcaProblemText();
        const revealScroll = () => {
          if (token !== caseStudyToken || !acaModal.classList.contains("is-open")) return;
          acaModal.classList.add("is-settled");
        };
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          revealScroll();
        } else {
          const viewer = acaModal.querySelector(".aca-viewer");
          const settle = (event) => {
            if (!viewer || event.target !== viewer || event.animationName !== "aca-sheet-in") return;
            viewer.removeEventListener("animationend", settle);
            revealScroll();
          };
          if (viewer) viewer.addEventListener("animationend", settle);
          const anim = viewer && viewer.getAnimations().find((entry) => entry.animationName === "aca-sheet-in");
          if (anim) anim.finished.then(revealScroll).catch(() => {});
          window.setTimeout(revealScroll, 560);
        }
        if (acaClose) acaClose.focus();
      });
    });
  }

  function hideCaseStudy() {
    const token = caseStudyToken;
    const wasOpen = acaModal.classList.contains("is-open") || acaModal.classList.contains("is-prep");
    clearAcaHifiMerge();
    if (acaMergeStaggerObserver) {
      acaMergeStaggerObserver.disconnect();
      acaMergeStaggerObserver = null;
    }
    acaModal.classList.remove("is-open", "is-prep", "is-settled");
    acaModal.setAttribute("aria-hidden", "true");
    acaModal.setAttribute("aria-modal", "false");
    acaModal.removeAttribute("data-opened-at");
    if (!wasOpen) {
      acaModal.classList.remove("is-closing");
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      acaModal.classList.remove("is-closing");
      return;
    }
    acaModal.classList.add("is-closing");
    const viewer = acaModal.querySelector(".aca-viewer");
    const done = () => {
      if (token !== caseStudyToken || acaModal.classList.contains("is-open")) return;
      acaModal.classList.remove("is-closing");
    };
    if (viewer) {
      const onEnd = (event) => {
        if (event.target !== viewer || event.animationName !== "aca-sheet-out") return;
        viewer.removeEventListener("animationend", onEnd);
        done();
      };
      viewer.addEventListener("animationend", onEnd);
    }
    window.setTimeout(done, 340);
  }

  function closeAcaModal() {
    caseStudyToken += 1;
    hideCaseStudy();
  }

  let resumeViewToken = 0;

  function openResumeView() {
    if (!resumeView) return;
    warmResumeSheet();
    const token = ++resumeViewToken;
    const ready = resumeViewSheet && resumeViewSheet.complete && resumeViewSheet.naturalWidth
      ? Promise.resolve()
      : (resumeViewSheet && resumeViewSheet.decode ? resumeViewSheet.decode() : Promise.resolve());
    ready.catch(() => {}).then(() => {
      if (token !== resumeViewToken) return;
      if (resumeViewScene) resumeViewScene.scrollTop = 0;
      resumeView.classList.remove("is-closing");
      resumeView.dataset.openedAt = String(performance.now());
      resumeView.setAttribute("aria-modal", "true");
      resumeView.classList.add("is-open");
      resumeView.setAttribute("aria-hidden", "false");
      if (resumeViewClose) resumeViewClose.focus({ preventScroll: true });
    });
  }

  function closeResumeView() {
    if (!resumeView || !resumeView.classList.contains("is-open")) return;
    resumeViewToken += 1;
    resumeView.classList.remove("is-open", "is-settled", "is-closing");
    resumeView.setAttribute("aria-hidden", "true");
    resumeView.setAttribute("aria-modal", "false");
    resumeView.removeAttribute("data-opened-at");
  }

  let laptopCloseToken = 0;

  function openLaptopModal() {
    if (modal.classList.contains("is-shown")) return;
    hydrateImages(modal);
    if (typeof window.stopRadioOnOverlayOpen === "function") window.stopRadioOnOverlayOpen();
    laptopCloseToken += 1;
    startClock();
    modal.dataset.openedAt = String(performance.now());
    modal.setAttribute("aria-modal", "true");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(() => {
      if (modal.classList.contains("is-open")) modal.classList.add("is-shown");
    });
  }

  function closeLaptopModal() {
    if (!modal.classList.contains("is-open")) return;
    closeAcaModal();
    closeResumeView();
    const token = ++laptopCloseToken;
    modal.classList.remove("is-open", "is-shown");
    modal.setAttribute("aria-hidden", "true");
    modal.setAttribute("aria-modal", "false");
    modal.removeAttribute("data-opened-at");
    const pop = modal.querySelector(".laptop-modal-pop");
    let finished = false;
    const done = (event) => {
      if (finished) return;
      if (event && event.target !== pop) return;
      if (event && event.propertyName !== "opacity" && event.propertyName !== "transform") return;
      finished = true;
      if (pop) pop.removeEventListener("transitionend", done);
      if (token !== laptopCloseToken || modal.classList.contains("is-open")) return;
      resetDesktop();
      stopClock();
    };
    if (pop && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pop.addEventListener("transitionend", done);
      window.setTimeout(done, 500);
    } else {
      done();
    }
  }

  hit.addEventListener("pointerenter", () => hydrateImages(modal), { once: true });
  hit.addEventListener("click", openLaptopModal);
  hit.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLaptopModal();
    }
  });

  const projectsTabHit = document.querySelector(".hit-tab-project");
  if (projectsTabHit) {
    const openLaptopProjects = () => {
      openLaptopModal();
      openProjectsWindow();
    };
    projectsTabHit.addEventListener("click", openLaptopProjects);
    projectsTabHit.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      openLaptopProjects();
    });
  }

  if (acaClose) {
    acaClose.addEventListener("click", (event) => {
      event.stopPropagation();
      closeAcaModal();
    });
  }

  if (resumeViewClose) {
    resumeViewClose.addEventListener("click", (event) => {
      event.stopPropagation();
      closeResumeView();
    });
  }

  resumeView.addEventListener("click", (event) => {
    if (event.target.closest(".aca-viewer") || event.target.closest(".aca-modal-close") || event.target.closest(".resume-view-download")) return;
    if (resumeViewScene && (event.target === resumeViewScene || event.target === resumeView)) {
      const gutter = resumeViewScene.offsetWidth - resumeViewScene.clientWidth;
      const rect = resumeViewScene.getBoundingClientRect();
      if (gutter > 0 && event.clientX >= rect.right - gutter - 1) return;
    }
    closeResumeView();
  });

  if (acaNav) {
    acaNav.addEventListener("click", (event) => {
      const item = event.target.closest(".aca-nav-item");
      if (!item) return;
      event.preventDefault();
      event.stopPropagation();
      scrollAcaSection(item.dataset.acaTarget);
    });
  }

  if (acaCase) {
    acaCase.addEventListener("click", (event) => {
      const card = event.target.closest(".aca-footer-card");
      if (!card) return;
      event.preventDefault();
      event.stopPropagation();
      const file = card.dataset.acaNext;
      if (!file) return;
      const label = file === "OGM-exp.png" ? "Ocean Gate Ministries case study" : "Blind Dog case study";
      openCaseStudy(file, label);
    });
  }

  if (acaScene) {
    acaScene.addEventListener("scroll", updateAcaNavFromScroll, { passive: true });
  }

  window.addEventListener("resize", alignAcaProblemText);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignAcaProblemText);

  acaModal.addEventListener("click", (event) => {
    if (event.target.closest(".aca-viewer") || event.target.closest(".aca-modal-close") || event.target.closest(".aca-nav") || event.target.closest(".aca-footer-card")) return;
    if (acaScene && (event.target === acaScene || event.target === acaModal)) {
      const gutter = acaScene.offsetWidth - acaScene.clientWidth;
      const rect = acaScene.getBoundingClientRect();
      if (gutter > 0 && event.clientX >= rect.right - gutter - 1) return;
    }
    closeAcaModal();
  });

  if (closeButton) {
    closeButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.setTimeout(closeLaptopModal, 0);
    });
  }

  modal.addEventListener("click", (event) => {
    if (performance.now() - Number(modal.dataset.openedAt || 0) < 450) return;
    if (event.target.closest(".laptop-frame")) return;
    closeLaptopModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!modal.classList.contains("is-open")) return;
    if (
      (fileMenu && fileMenu.classList.contains("is-open")) ||
      (viewMenu && viewMenu.classList.contains("is-open")) ||
      (websiteFileMenu && websiteFileMenu.classList.contains("is-open")) ||
      (websiteViewMenu && websiteViewMenu.classList.contains("is-open")) ||
      (resumeFileMenu && resumeFileMenu.classList.contains("is-open")) ||
      (resumeViewMenu && resumeViewMenu.classList.contains("is-open")) ||
      (contactFileMenu && contactFileMenu.classList.contains("is-open")) ||
      (contactViewMenu && contactViewMenu.classList.contains("is-open"))
    ) {
      setWindowMenu(null);
      setWebsiteMenu(null);
      setResumeMenu(null);
      setContactMenu(null);
      return;
    }
    if (startMenu && startMenu.classList.contains("is-open")) {
      closeStartMenu();
      return;
    }
    if (resumeView.classList.contains("is-open")) {
      closeResumeView();
      return;
    }
    if (acaModal.classList.contains("is-open")) {
      closeAcaModal();
      return;
    }
    closeLaptopModal();
  });
})();
