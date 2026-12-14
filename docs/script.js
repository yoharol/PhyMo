(() => {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Hero synchronized video vs teaser overview toggle + play control
  const heroButtons = document.querySelectorAll("[data-hero-mode]");
  const heroVideoPane = document.getElementById("hero-video-pane");
  const heroTeaserPane = document.getElementById("hero-teaser-pane");
  const heroVideo = document.getElementById("hero-video");
  const heroPlayBtn = document.getElementById("hero-play");

  if (prefersReduced && heroVideo) {
    heroVideo.removeAttribute("autoplay");
    heroVideo.pause();
  }

  const syncHeroPlayUI = () => {
    if (!heroPlayBtn || !heroVideo) return;
    const playing = !heroVideo.paused;
    heroPlayBtn.textContent = playing ? "Pause" : "Play";
    heroPlayBtn.setAttribute("aria-pressed", String(playing));
  };

  if (heroVideo && heroPlayBtn) {
    heroVideo.addEventListener("play", syncHeroPlayUI);
    heroVideo.addEventListener("pause", syncHeroPlayUI);
    heroPlayBtn.addEventListener("click", () => {
      if (heroVideo.paused) heroVideo.play().catch(() => {});
      else heroVideo.pause();
    });
    syncHeroPlayUI();
  }

  heroButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.heroMode;
      heroButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (mode === "video") {
        heroVideoPane.hidden = false;
        heroTeaserPane.hidden = true;
        if (heroPlayBtn) heroPlayBtn.hidden = false;
        if (heroVideo && !prefersReduced) heroVideo.play().catch(() => {});
      } else {
        heroVideoPane.hidden = true;
        heroTeaserPane.hidden = false;
        if (heroPlayBtn) heroPlayBtn.hidden = true;
        if (heroVideo) heroVideo.pause();
      }
    });
  });

  // 2. Interactive Unseen Wildlife Comparison (with persistent playbackRate)
  const clipMeta = {
    tiger: {
      src: "assets/videos/compare_tiger.mp4",
      poster: "assets/videos/compare_tiger.jpg",
      caption:
        "<strong>Tiger (unseen test clip):</strong> Both feed-forward Gravity-View models match offline PhyMo's body proportions, world travel (green path), and stance foot contacts (red bars below) without any species label. Neural Regression runs in 3.1&nbsp;ms on GPU; Flow Matching DiT (Best-of-4) preserves richer swing excursion."
    },
    elephant: {
      src: "assets/videos/compare_elephant.mp4",
      poster: "assets/videos/compare_elephant.jpg",
      caption:
        "<strong>Elephant (unseen megafauna):</strong> Trained without species tags on scale-normalized skeletons, both Neural Regression and Flow Matching DiT (Best-of-4) reproduce massive-quadruped stride proportions and clean stance grounding over flat ground."
    },
    horse: {
      src: "assets/videos/compare_horse.mp4",
      poster: "assets/videos/compare_horse.jpg",
      caption:
        "<strong>Horse (unseen test clip):</strong> Neural Regression smooths high-frequency optimizer acceleration below Kirin while maintaining tight foot contact and constant bone lengths."
    },
    zebra: {
      src: "assets/videos/compare_zebra.mp4",
      poster: "assets/videos/compare_zebra.jpg",
      caption:
        "<strong>Zebra (unseen ungulate):</strong> Gravity-View feed-forward models transfer across wild equid proportions and recover clean world horizontal paths from 2D tracks and background camera rotations."
    },
    deer: {
      src: "assets/videos/compare_deer.mp4",
      poster: "assets/videos/compare_deer.jpg",
      caption:
        "<strong>Deer (unseen ungulate):</strong> Captures tall-limb proportions and clean four-foot contact phasing while keeping every limb length invariant across the clip."
    },
    dog: {
      src: "assets/videos/compare_dog.mp4",
      poster: "assets/videos/compare_dog.jpg",
      caption:
        "<strong>Dog (unseen test clip):</strong> Highlights neural robustness where single-clip offline fitting shows localized paw jitter; both neural networks regularize smooth, grounded trotting gaits."
    }
  };

  const compareVideo = document.getElementById("compare-video");
  const compareSource = document.getElementById("compare-source");
  const compareCaption = document.getElementById("compare-caption");
  const playBtn = document.getElementById("compare-play");
  const speedBtns = document.querySelectorAll(".speed-btn");
  let currentSpeed = 1.0;

  if (prefersReduced && compareVideo) {
    compareVideo.removeAttribute("autoplay");
    compareVideo.pause();
  }

  const syncComparePlayUI = () => {
    if (!playBtn || !compareVideo) return;
    const playing = !compareVideo.paused;
    playBtn.textContent = playing ? "Pause" : "Play";
    playBtn.setAttribute("aria-pressed", String(playing));
  };

  if (compareVideo) {
    compareVideo.addEventListener("loadedmetadata", () => {
      compareVideo.playbackRate = currentSpeed;
    });
    compareVideo.addEventListener("play", () => {
      compareVideo.playbackRate = currentSpeed;
      syncComparePlayUI();
    });
    compareVideo.addEventListener("pause", syncComparePlayUI);
    syncComparePlayUI();
  }

  document.querySelectorAll("[data-clip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.clip;
      const meta = clipMeta[key];
      if (!meta || !compareVideo) return;
      document.querySelectorAll("[data-clip]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      compareVideo.poster = meta.poster;
      compareSource.src = meta.src;
      compareCaption.innerHTML = meta.caption;
      compareVideo.load();
      if (!prefersReduced) compareVideo.play().catch(() => {});
    });
  });

  if (playBtn && compareVideo) {
    playBtn.addEventListener("click", () => {
      if (compareVideo.paused) compareVideo.play().catch(() => {});
      else compareVideo.pause();
    });
  }

  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentSpeed = parseFloat(btn.dataset.speed || "1");
      speedBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      if (compareVideo) compareVideo.playbackRate = currentSpeed;
    });
  });

  // 3. Multi-Species Gallery Filter + Lazy Playback + Lightbox Expand
  const galleryCards = document.querySelectorAll(".gallery-card");
  document.querySelectorAll("[data-family]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fam = btn.dataset.family;
      document.querySelectorAll("[data-family]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      galleryCards.forEach((card) => {
        const show = fam === "all" || card.dataset.family === fam;
        card.hidden = !show;
        const vid = card.querySelector("video");
        if (vid && !show) vid.pause();
      });
    });
  });

  const loadAndPlay = (vid) => {
    if (!vid.src && vid.dataset.src) vid.src = vid.dataset.src;
    if (!prefersReduced) vid.play().catch(() => {});
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const vid = entry.target;
          if (entry.isIntersecting && !vid.closest(".gallery-card").hidden) {
            loadAndPlay(vid);
          } else {
            vid.pause();
          }
        });
      },
      { rootMargin: "120px 0px", threshold: 0.15 }
    );
    document.querySelectorAll(".gallery-card video").forEach((v) => io.observe(v));
  } else {
    document.querySelectorAll(".gallery-card video").forEach(loadAndPlay);
  }

  // Lightbox Modal for full-width Gallery clip inspection
  const modal = document.getElementById("gallery-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalVideo = document.getElementById("modal-video");
  const modalClose = document.getElementById("modal-close");

  const closeModal = () => {
    if (!modal || !modalVideo) return;
    modalVideo.pause();
    modal.hidden = true;
  };

  galleryCards.forEach((card) => {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    const open = () => {
      const vid = card.querySelector("video");
      if (!vid || !modal || !modalVideo) return;
      modalTitle.textContent = card.dataset.title || "Gallery Clip";
      modalVideo.poster = vid.poster || "";
      modalVideo.src = vid.dataset.src || vid.src;
      modal.hidden = false;
      modalVideo.play().catch(() => {});
      modalClose.focus();
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  // 4. Generic ARIA Tab Switchers with Arrow Key Navigation
  const bindTabs = (attr, prefix) => {
    const buttons = Array.from(document.querySelectorAll(`[${attr}]`));
    buttons.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute(attr);
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        document.querySelectorAll(`[id^="${prefix}"]`).forEach((pane) => {
          pane.hidden = pane.id !== `${prefix}${key}`;
        });
      });
      btn.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const next = e.key === "ArrowRight" ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
          buttons[next].focus();
          buttons[next].click();
        }
      });
    });
  };
  bindTabs("data-method-tab", "method-pane-");
  bindTabs("data-bench-tab", "bench-pane-");

  // 5. Copy BibTeX button
  const copyBtn = document.getElementById("copy-bib");
  const bibCode = document.getElementById("bib-code");
  if (copyBtn && bibCode) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibCode.textContent);
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy BibTeX";
        }, 1800);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(bibCode);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyBtn.textContent = "Selected";
        setTimeout(() => {
          copyBtn.textContent = "Copy BibTeX";
        }, 1800);
      }
    });
  }
})();
