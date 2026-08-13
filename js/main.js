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

  let ready = false;
  let playing = false;

  const setPlaying = (on) => {
    playing = on;
    audioBtn.classList.toggle("playing", on);
    vinyl.classList.toggle("spin", on);
    audioBtn.querySelector(".audio-label").textContent = on ? "pause" : "гимн";
  };

  const tryPlay = async () => {
    if (!ready) {
      hint.textContent = "положи трек в assets/anthem.mp3";
      hint.style.opacity = "1";
      return;
    }
    try {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        await audio.play();
        setPlaying(true);
      }
    } catch {
      hint.textContent = "нажми ещё раз, чтобы включить звук";
    }
  };

  if (cfg.audio) {
    audio.src = cfg.audio;
    const probe = new Audio();
    probe.src = cfg.audio;
    probe.addEventListener("canplaythrough", () => {
      ready = true;
      hint.textContent = "нажми на пластинку — включится гимн";
    });
    probe.addEventListener("error", () => {
      ready = false;
      hint.textContent = "скоро здесь будет наш трек";
    });
  } else {
    hint.textContent = "скоро здесь будет наш трек";
  }

  audio.addEventListener("ended", () => setPlaying(false));
  audioBtn.addEventListener("click", tryPlay);
  vinyl.addEventListener("click", tryPlay);
})();
