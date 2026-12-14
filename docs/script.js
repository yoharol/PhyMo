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
    }
    video.playbackRate = currentSpeed;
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
