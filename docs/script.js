(() => {
  "use strict";

  let currentSpeed = 1.0;
  let globalPaused = false;

  const allVideos = Array.from(document.querySelectorAll("main video, #hero-video"));

  function applySpeed(rate) {
    currentSpeed = rate;
    allVideos.forEach((v) => {
      v.playbackRate = rate;
    });
  }

  // Lazy-attach & play videos cleanly as they enter viewport
  function attachSource(video) {
    const src = video.getAttribute("data-src");
    if (src && !video.getAttribute("src")) {
      video.setAttribute("src", src);
      video.load();
      video.playbackRate = currentSpeed;
    }
  }

  // A single 10 fps stream keeps the three views synchronized, including when stepping.
  const motion = document.getElementById("motion-video");
  if (motion) {
    const player = motion.closest(".motion-player");
    const choices = document.querySelectorAll(".motion-picker button");
    const tracks = document.getElementById("motion-tracks");
    const caption = document.getElementById("motion-caption");
    const toggle = document.getElementById("motion-play");
    const position = document.getElementById("motion-position");
    const time = document.getElementById("motion-time");
    const rate = document.getElementById("motion-rate");
    const fullscreen = document.getElementById("motion-fullscreen");
    const narrow = window.matchMedia("(max-width: 660px)");
    let selected = choices[0];

    // Phones show the original above the two reconstructions. Load only the chosen version.
    function selectSource() {
      const name = selected.dataset.clip.toUpperCase();
      const base = "assets/videos/" + selected.dataset.clip + (narrow.matches ? "-mobile" : "");
      motion.width = narrow.matches ? 640 : 1736;
      motion.height = narrow.matches ? 620 : 372;
      motion.poster = base + ".jpg";
      motion.dataset.src = base + (tracks.checked ? "-tracks.mp4" : ".mp4");
      caption.textContent = name + " · " + selected.dataset.caption;
      motion.setAttribute("aria-label", name + " — " +
        (tracks.checked ? "2D tracks" : "Original video") + ", Kirin 3D and Ours");
      document.getElementById("track-key").hidden = !tracks.checked;
    }

    function loadClip(start, play) {
      const speed = motion.playbackRate;
      selectSource();
      motion.preload = "auto";
      motion.src = motion.dataset.src;
      motion.load();
      motion.playbackRate = speed;
      motion.currentTime = start;
      if (play) motion.play().catch(() => {});
    }

    choices.forEach((button) => {
      button.addEventListener("click", () => {
        selected.setAttribute("aria-pressed", "false");
        selected = button;
        selected.setAttribute("aria-pressed", "true");
        loadClip(0, !globalPaused);
      });
    });
    tracks.addEventListener("change", () => loadClip(motion.currentTime, !motion.paused));
    narrow.addEventListener("change", () => {
      if (motion.hasAttribute("src")) loadClip(motion.currentTime, !motion.paused);
      else selectSource();
    });

    function updateProgress() {
      if (!Number.isFinite(motion.duration)) return;
      position.max = Math.round(motion.duration * 10) - 1;
      position.value = Math.floor(motion.currentTime * 10);
      time.textContent = (position.value / 10).toFixed(1) + " / " + motion.duration.toFixed(1) + " s";
    }

    function seekFrame(index) {
      if (!Number.isFinite(motion.duration)) return;
      motion.pause();
      // The center of the frame avoids rounding at presentation timestamp boundaries.
      motion.currentTime = (Math.max(0, Math.min(index, position.max)) + 0.5) / 10;
      updateProgress();
    }

    motion.addEventListener("loadedmetadata", updateProgress);
    motion.addEventListener("timeupdate", updateProgress);
    position.addEventListener("input", () => seekFrame(Number(position.value)));
    player.querySelectorAll("[data-step]").forEach((button) => {
      button.addEventListener("click", () => {
        seekFrame(Math.floor(motion.currentTime * 10) + Number(button.dataset.step));
      });
    });

    function togglePlayback() {
      if (motion.paused) motion.play().catch(() => {});
      else motion.pause();
    }
    function updatePlayback() {
      toggle.setAttribute("aria-label", motion.paused ? "Play" : "Pause");
      toggle.querySelector("path").setAttribute("d", motion.paused ? "M4 2v16l14-8Z" : "M3 2h5v16H3ZM12 2h5v16h-5Z");
    }
    motion.addEventListener("play", updatePlayback);
    motion.addEventListener("pause", updatePlayback);
    toggle.addEventListener("click", togglePlayback);
    motion.addEventListener("click", togglePlayback);
    rate.addEventListener("click", () => {
      motion.playbackRate = motion.playbackRate === 1 ? 0.5 : 1;
    });
    motion.addEventListener("ratechange", () => {
      rate.textContent = motion.playbackRate + "×";
      rate.setAttribute("aria-pressed", String(motion.playbackRate === 0.5));
    });

    fullscreen.hidden = !document.fullscreenEnabled && !motion.webkitEnterFullscreen;
    fullscreen.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.fullscreenEnabled) player.requestFullscreen();
      else motion.webkitEnterFullscreen();
    });
    player.addEventListener("fullscreenchange", () => {
      fullscreen.setAttribute("aria-label", document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen");
    });
    tracks.checked = false;
    selectSource();
    motion.controls = false;
    player.querySelector(".motion-transport").hidden = false;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const v = entry.target;
          if (entry.isIntersecting) {
            attachSource(v);
            if (!globalPaused) v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.1 }
    );
    allVideos.forEach((v) => observer.observe(v));
  } else {
    allVideos.forEach((v) => {
      attachSource(v);
      v.play().catch(() => {});
    });
  }

  // Speed toggle & global Pause/Play button
  const speedBtns = document.querySelectorAll(".speed-btn");
  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const rate = parseFloat(btn.dataset.speed || "1");
      speedBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      applySpeed(rate);
    });
  });

  const playBtn = document.getElementById("toggle-all-play");
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      globalPaused = !globalPaused;
      playBtn.textContent = globalPaused ? "Play" : "Pause";
      playBtn.setAttribute("aria-pressed", String(!globalPaused));
      allVideos.forEach((v) => {
        if (globalPaused) v.pause();
        else v.play().catch(() => {});
      });
    });
  }

  // Lightbox full-size inspection on card click (skip clicks directly on native controls bar)
  const lightbox = document.getElementById("lightbox");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");

  document.querySelectorAll(".video-card.clickable").forEach((card) => {
    card.addEventListener("click", (ev) => {
      const v = card.querySelector("video");
      if (!v) return;
      if (ev.target === v && v.hasAttribute("controls")) {
        const rect = v.getBoundingClientRect();
        if (ev.clientY > rect.bottom - 44) return;
      }
      const src = v.getAttribute("data-src") || (v.querySelector("source") && v.querySelector("source").getAttribute("src")) || v.getAttribute("src");
      if (!src || !lightbox || !lightboxVideo) return;
      lightboxTitle.textContent = card.dataset.title || "Clip Preview";
      lightboxVideo.src = src;
      lightboxVideo.playbackRate = currentSpeed;
      lightbox.hidden = false;
      lightboxVideo.play().catch(() => {});
    });
  });

  function closeLightbox() {
    if (!lightbox || !lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightbox.hidden = true;
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (ev) => {
      if (ev.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && lightbox && !lightbox.hidden) closeLightbox();
  });

  // BibTeX copy
  const copyBtn = document.getElementById("copy-bib");
  const bibCode = document.getElementById("bib-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(bibCode.textContent || "").then(() => {
        copyBtn.textContent = "Copied";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1800);
      }).catch(() => {});
    });
  }
})();
