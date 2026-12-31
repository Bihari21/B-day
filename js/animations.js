(function () {
  "use strict";

  const STAR_COUNT = 100;
  const HEART_SYMBOLS = ["❤️", "💕", "💖", "💗", "💓", "💞"];
  const CONFETTI_COLORS = ["#ff6f91", "#ff9671", "#ffc75f", "#f9f871", "#ff3c78"];
  const FIREWORK_COLORS = ["#ff69b4", "#ffb6d9", "#ff1493", "#ffd1e7"];

  function createStars(container) {
    const fragment = document.createDocumentFragment();
    const sizes = ["small", "medium", "large"];

    for (let index = 0; index < STAR_COUNT; index += 1) {
      const star = document.createElement("span");
      star.className = "star star--" + sizes[Math.floor(Math.random() * sizes.length)];
      star.style.left = Math.random() * 100 + "%";
      star.style.top = Math.random() * 100 + "%";
      star.style.animationDuration = 1 + Math.random() * 3 + "s";
      star.style.animationDelay = Math.random() * 2 + "s";
      fragment.appendChild(star);
    }

    container.appendChild(fragment);
  }

  function createParticleText(canvas, color) {
    const context = canvas.getContext("2d");
    const shapeCanvas = document.createElement("canvas");
    const shapeContext = shapeCanvas.getContext("2d", { willReadFrequently: true });
    const state = {
      width: 0,
      height: 0,
      pixelRatio: 1,
      particles: [],
      targets: [],
      currentText: "",
      active: false,
      animationFrame: 0,
      lastFrame: 0,
      gap: 8
    };

    function resize() {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      state.gap = state.width < 768 ? 5 : 8;
      canvas.width = Math.round(state.width * state.pixelRatio);
      canvas.height = Math.round(state.height * state.pixelRatio);
      canvas.style.width = state.width + "px";
      canvas.style.height = state.height + "px";
      context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
      shapeCanvas.width = Math.max(1, Math.floor(state.width));
      shapeCanvas.height = Math.max(1, Math.floor(state.height));
      if (state.currentText) {
        setText(state.currentText);
      }
    }

    function findTargets(text) {
      if (!text) {
        return [];
      }

      const isSmallScreen = state.width < 768;
      const baseSize = isSmallScreen ? 250 : 500;
      const fontFamily = "Avenir, Helvetica Neue, Arial, sans-serif";
      let fontSize = baseSize;
      shapeContext.textAlign = "center";
      shapeContext.textBaseline = "middle";
      shapeContext.font = "bold " + fontSize + "px " + fontFamily;
      const textWidth = Math.max(1, shapeContext.measureText(text).width);
      const heightLimit = text.length < 4 ? 0.78 : 0.35;
      fontSize = Math.min(
        baseSize,
        (state.width / textWidth) * 0.8 * baseSize,
        state.height * heightLimit
      );
      shapeContext.font = "bold " + fontSize + "px " + fontFamily;
      shapeContext.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
      shapeContext.fillStyle = "#fff";
      shapeContext.fillText(text, state.width / 2, state.height / 2);

      const pixels = shapeContext.getImageData(0, 0, shapeCanvas.width, shapeCanvas.height).data;
      const points = [];
      const gap = state.gap;
      for (let y = 0; y < shapeCanvas.height; y += gap) {
        for (let x = 0; x < shapeCanvas.width; x += gap) {
          const alpha = pixels[(y * shapeCanvas.width + x) * 4 + 3];
          if (alpha > 80) {
            points.push({ x: x, y: y });
          }
        }
      }

      const stride = Math.max(1, Math.ceil(points.length / 6500));
      const reduced = [];
      for (let index = 0; index < points.length; index += stride) {
        reduced.push(points[index]);
      }
      return reduced;
    }

    function setText(text) {
      state.currentText = text;
      state.targets = findTargets(text);
      const targets = state.targets.slice();
      for (let index = targets.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        const current = targets[index];
        targets[index] = targets[swapIndex];
        targets[swapIndex] = current;
      }

      while (state.particles.length < targets.length) {
        state.particles.push({
          x: Math.random() * state.width,
          y: Math.random() * state.height,
          size: 1.3 + Math.random() * 1.4,
          alpha: 0,
          target: null
        });
      }

      state.particles.forEach(function (particle, index) {
        particle.target = targets[index] || null;
        particle.alpha = particle.target ? Math.max(particle.alpha, 0.24) : particle.alpha;
      });

      if (state.targets.length > 0) {
        canvas.classList.add("is-visible");
      }
      if (!state.active && state.targets.length > 0) {
        state.active = true;
        state.animationFrame = window.requestAnimationFrame(draw);
      }
    }

    function draw(timestamp) {
      if (!state.active) {
        return;
      }
      state.animationFrame = window.requestAnimationFrame(draw);
      if (timestamp - state.lastFrame < 28) {
        return;
      }
      state.lastFrame = timestamp;
      context.clearRect(0, 0, state.width, state.height);
      context.save();
      context.globalCompositeOperation = "source-over";

      let visibleParticles = 0;
      state.particles.forEach(function (particle) {
        if (particle.target) {
          particle.x += (particle.target.x - particle.x) * 0.17;
          particle.y += (particle.target.y - particle.y) * 0.17;
          particle.alpha += (0.96 - particle.alpha) * 0.08;
        } else {
          particle.alpha *= 0.78;
        }

        if (particle.alpha < 0.025) {
          return;
        }
        visibleParticles += 1;
        context.globalAlpha = Math.min(1, particle.alpha);
        context.fillStyle = color;
        context.shadowColor = color;
        context.shadowBlur = 3;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      });

      context.restore();
      if (state.targets.length === 0 && visibleParticles === 0) {
        state.active = false;
        canvas.classList.remove("is-visible");
        context.clearRect(0, 0, state.width, state.height);
      }
    }

    function clear() {
      state.currentText = "";
      state.targets = [];
      state.particles.forEach(function (particle) {
        particle.target = null;
      });
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    return { setText: setText, clear: clear };
  }

  function createFloatingHeart(container) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = HEART_SYMBOLS[Math.floor(Math.random() * HEART_SYMBOLS.length)];
    heart.style.left = Math.random() * 100 + "%";
    heart.style.fontSize = 15 + Math.random() * 20 + "px";
    container.appendChild(heart);
    window.setTimeout(function () {
      heart.remove();
    }, 5200);
  }

  function createConfetti(container) {
    for (let index = 0; index < 50; index += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.style.left = window.innerWidth / 2 + "px";
      piece.style.top = window.innerHeight / 2 + "px";
      piece.style.backgroundColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      piece.style.setProperty("--confetti-x", Math.random() * 400 - 200 + "px");
      piece.style.setProperty("--confetti-y", Math.random() * -400 + "px");
      piece.style.animationDelay = Math.random() * 180 + "ms";
      container.appendChild(piece);
      window.setTimeout(function () {
        piece.remove();
      }, 1800);
    }
  }

  function createFirework(container) {
    for (let index = 0; index < 24; index += 1) {
      const spark = document.createElement("span");
      const angle = (index / 24) * Math.PI * 2;
      const distance = 55 + Math.random() * 65;
      spark.className = "firework";
      spark.style.setProperty("--burst-x", Math.cos(angle) * distance + "px");
      spark.style.setProperty("--burst-y", Math.sin(angle) * distance + "px");
      spark.style.setProperty("--firework-color", FIREWORK_COLORS[index % FIREWORK_COLORS.length]);
      spark.style.animationDelay = Math.random() * 120 + "ms";
      container.appendChild(spark);
      window.setTimeout(function () {
        spark.remove();
      }, 1300);
    }
  }

  function heartPosition(index, total, scale, width, height) {
    const angle = (index / total) * Math.PI * 2;
    const sine = Math.sin(angle);
    const cosine = Math.cos(angle);
    const x = scale * 16 * Math.pow(sine, 3);
    const y = -scale * (13 * cosine - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle));
    return { x: width * 0.5 + x, y: height * 0.5 + y };
  }

  function startHeartCollage(settings, book) {
    const heartContainer = document.getElementById("floatingHearts");
    const fireworkContainer = document.getElementById("fireworkContainer");
    const confettiContainer = document.getElementById("confettiContainer");
    const photos = settings.photos;
    const photoCount = 30;
    const photoElements = [];
    let active = true;

    book.hide();
    createConfetti(confettiContainer);
    createFirework(fireworkContainer);

    let floatingCount = 0;
    const floatingTimer = window.setInterval(function () {
      if (!active || floatingCount >= 25) {
        window.clearInterval(floatingTimer);
        return;
      }
      createFloatingHeart(heartContainer);
      floatingCount += 1;
    }, 1600);
    createFloatingHeart(heartContainer);
    floatingCount += 1;

    function currentScale() {
      return window.innerHeight <= 500 && window.innerWidth > window.innerHeight ? 8 : 16;
    }

    function positionPhoto(photo, index) {
      const point = heartPosition(index, photoCount, currentScale(), window.innerWidth, window.innerHeight);
      photo.style.left = point.x + "px";
      photo.style.top = point.y + "px";
    }

    function addPhoto(index) {
      if (!active) {
        return;
      }
      const photo = document.createElement("img");
      photo.className = "photo";
      photo.alt = "Birthday photo " + (index + 1);
      photo.src = photos[index % photos.length].src;
      photo.dataset.heartIndex = String(index);
      photo.style.left = window.innerWidth / 2 + "px";
      photo.style.top = window.innerHeight / 2 + "px";
      document.body.appendChild(photo);
      photoElements.push(photo);

      window.requestAnimationFrame(function () {
        positionPhoto(photo, index);
        photo.style.opacity = "1";
        photo.style.transform = "translate(-50%, -50%) scale(1)";
      });
    }

    for (let index = 0; index < photoCount; index += 1) {
      window.setTimeout(function () {
        addPhoto(index);
      }, index * 80 + 300);
    }

    window.addEventListener("resize", function repositionPhotos() {
      if (!active) {
        window.removeEventListener("resize", repositionPhotos);
        return;
      }
      photoElements.forEach(function (photo) {
        positionPhoto(photo, Number(photo.dataset.heartIndex));
      });
    }, { passive: true });
  }

  function startExperience(settings, matrix, showBook) {
    const openingCard = document.getElementById("openingCard");
    const giftSticker = document.getElementById("giftSticker");
    const particles = createParticleText(document.getElementById("particleCanvas"), settings.sequenceColor);
    const stars = document.getElementById("stars");
    const timers = [];

    createStars(stars);

    function schedule(delay, callback) {
      timers.push(window.setTimeout(callback, delay));
    }

    schedule(settings.timing.matrixAt, function () {
      openingCard.classList.add("is-leaving");
      matrix.start();
    });

    [3, 2, 1].forEach(function (number, index) {
      schedule(settings.timing.countdownAt + index * settings.timing.countdownStep, function () {
        particles.setText(String(number));
      });
    });

    settings.sequence.forEach(function (text, index) {
      schedule(settings.timing.textAt + index * settings.timing.textStep, function () {
        particles.setText(text);
      });
    });

    const giftAt = settings.timing.textAt + settings.sequence.length * settings.timing.textStep;
    schedule(giftAt, function () {
      particles.clear();
      matrix.stop();
      giftSticker.classList.add("is-visible");
      let heartCount = 0;
      const heartTimer = window.setInterval(function () {
        if (heartCount >= 25) {
          window.clearInterval(heartTimer);
          return;
        }
        createFloatingHeart(document.getElementById("floatingHearts"));
        heartCount += 1;
      }, 1600);
      createFloatingHeart(document.getElementById("floatingHearts"));
      heartCount += 1;
    });

    schedule(giftAt + settings.timing.stickerDuration, function () {
      giftSticker.classList.remove("is-visible");
      giftSticker.classList.add("is-leaving");
      showBook();
    });

    return function stopExperience() {
      timers.forEach(window.clearTimeout);
      matrix.stop();
    };
  }

  window.BirthdayAnimations = {
    startExperience: startExperience,
    startHeartCollage: startHeartCollage
  };
}());
