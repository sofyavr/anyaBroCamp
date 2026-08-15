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
