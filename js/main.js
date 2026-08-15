(() => {
  const cfg = window.FAMCORE || { audio: "", members: [] };
  const audio = document.getElementById("anthemAudio");
  const audioBtn = document.getElementById("audioBtn");
  const vinyl = document.getElementById("vinyl");
  const hint = document.getElementById("audioHint");
  const loader = document.getElementById("loader");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  if (!isTouch) document.body.classList.add("has-cursor");

  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("done"), reduceMotion ? 0 : 900);
  });

  document.querySelectorAll(".reveal").forEach((el) => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    io.observe(el);
  });

  if (!isTouch && !reduceMotion) {
    const ring = document.querySelector(".cursor");
    const dot = document.querySelector(".cursor-dot");
    let x = 0;
    let y = 0;
    let rx = 0;
    let ry = 0;

    window.addEventListener("mousemove", (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.left = `${x}px`;
      dot.style.top = `${y}px`;
    });

    const tick = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(tick);
    };
    tick();

    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
    });
  }

  const albumRoot = document.getElementById("album");
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const album = Array.isArray(cfg.album) ? cfg.album.filter((s) => s && s.photo) : [];

  const openLightbox = (photo, name) => {
    lightboxImg.src = photo;
    lightboxImg.alt = name || "звезда fam core";
    lightboxCaption.textContent = name || "one of many stars";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
  };

  if (albumRoot && album.length) {
    albumRoot.innerHTML = album
      .map(
        (star, i) => `
        <figure class="album-pin reveal" data-photo="${star.photo}" data-name="${star.name || ""}" style="transition-delay:${(i % 6) * 0.05}s">
          <div class="album-split"><span>тогда</span><span>сейчас</span></div>
          <img src="${star.photo}" alt="${star.name || "звезда fam core"}" loading="lazy" />
          <figcaption>
            <span class="pin-name">${star.name || "xo"}</span>
            <span class="pin-meta">fam core</span>
          </figcaption>
        </figure>`
      )
      .join("");

    const pinIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            pinIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    albumRoot.querySelectorAll(".reveal").forEach((el) => pinIO.observe(el));

    albumRoot.addEventListener("click", (e) => {
      const pin = e.target.closest(".album-pin");
      if (!pin) return;
      openLightbox(pin.dataset.photo, pin.dataset.name);
    });
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox-close")) {
        closeLightbox();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !lightbox.hidden) closeLightbox();
    });
  }

  let playing = false;
  const hasTrack = Boolean(cfg.audio);

  const setPlaying = (on) => {
    playing = on;
    audioBtn.classList.toggle("playing", on);
    vinyl.classList.toggle("spin", on);
    audioBtn.querySelector(".audio-label").textContent = on ? "pause" : "гимн";
  };

  const tryPlay = async () => {
    if (!hasTrack) {
      hint.textContent = "скоро здесь будет наш трек";
      return;
    }

    // На iPhone звук можно стартовать только по тапу — грузим и играем сразу здесь
    if (!audio.src) {
      audio.src = cfg.audio;
    }

    try {
      if (playing) {
        audio.pause();
        setPlaying(false);
        hint.textContent = "нажми на пластинку — включится гимн";
        return;
      }

      hint.textContent = "включаем…";
      await audio.play();
      setPlaying(true);
      hint.textContent = "играет · нажми ещё раз, чтобы остановить";
    } catch (err) {
      setPlaying(false);
      hint.textContent = "нажми ещё раз — и гимн включится";
    }
  };

  if (hasTrack) {
    audio.preload = "metadata";
    audio.src = cfg.audio;
    hint.textContent = "нажми на пластинку — включится гимн";

    audio.addEventListener("playing", () => {
      setPlaying(true);
      hint.textContent = "играет · нажми ещё раз, чтобы остановить";
    });
    audio.addEventListener("pause", () => {
      if (!audio.ended) {
        setPlaying(false);
        hint.textContent = "нажми на пластинку — включится гимн";
      }
    });
    audio.addEventListener("error", () => {
      setPlaying(false);
      hint.textContent = "не удалось загрузить трек — обнови страницу";
    });
  } else {
    hint.textContent = "скоро здесь будет наш трек";
  }

  audio.addEventListener("ended", () => {
    setPlaying(false);
    hint.textContent = "нажми на пластинку — включится снова";
  });
  audioBtn.addEventListener("click", tryPlay);
  vinyl.addEventListener("click", tryPlay);
})();
