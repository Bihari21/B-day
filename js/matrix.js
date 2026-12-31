(function () {
  "use strict";

  const CHARACTERS = "HAPPYBIRTHDAY";
  const COLORS = ["#ff69b4", "#ff1493", "#ff85c2", "#ffc3df"];

  function createMatrixRain(canvas) {
    const context = canvas.getContext("2d", { alpha: true });
    const state = {
      active: false,
      animationFrame: 0,
      lastFrame: 0,
      width: 0,
      height: 0,
      pixelRatio: 1,
      fontSize: 25,
      columns: [],
    };

    function resize() {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      state.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      state.fontSize = window.innerWidth < 768 ? 13 : 25;

      canvas.width = Math.round(state.width * state.pixelRatio);
      canvas.height = Math.round(state.height * state.pixelRatio);
      canvas.style.width = state.width + "px";
      canvas.style.height = state.height + "px";
      context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
      context.clearRect(0, 0, state.width, state.height);

      const count = Math.ceil(state.width / state.fontSize);
      const rows = Math.ceil(state.height / state.fontSize);
      state.columns = Array.from({ length: count }, () => ({
        y: Math.random() * rows,
        speed: 0.45 + Math.random() * 0.8,
        delay: Math.random() * 35,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    }

    function draw(timestamp) {
      if (!state.active) {
        return;
      }

      state.animationFrame = window.requestAnimationFrame(draw);
      if (timestamp - state.lastFrame < 42) {
        return;
      }
      state.lastFrame = timestamp;

      context.fillStyle = "rgba(0, 0, 0, 0.085)";
      context.fillRect(0, 0, state.width, state.height);
      context.font = "bold " + state.fontSize + "px Menlo, Consolas, monospace";
      context.textBaseline = "top";

      for (let index = 0; index < state.columns.length; index += 1) {
        const column = state.columns[index];
        if (column.delay > 0) {
          column.delay -= 1;
          continue;
        }

        const character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
        const x = index * state.fontSize;
        const y = column.y * state.fontSize;
        context.globalAlpha = 0.58 + Math.random() * 0.42;
        context.fillStyle = column.color;
        context.shadowColor = column.color;
        context.shadowBlur = 8;
        context.fillText(character, x, y);
        context.globalAlpha = 1;
        context.shadowBlur = 0;

        column.y += column.speed;
        if (y > state.height + state.fontSize * 2) {
          column.y = -Math.random() * (state.height / state.fontSize) * 0.55;
          column.speed = 0.45 + Math.random() * 0.8;
          column.delay = Math.random() * 35;
          column.color = COLORS[Math.floor(Math.random() * COLORS.length)];
        }
      }
    }

    function start() {
      if (state.active) {
        return;
      }
      state.active = true;
      state.lastFrame = 0;
      canvas.classList.add("is-visible");
      state.animationFrame = window.requestAnimationFrame(draw);
    }

    function stop() {
      if (!state.active) {
        return;
      }
      state.active = false;
      window.cancelAnimationFrame(state.animationFrame);
      context.clearRect(0, 0, state.width, state.height);
      canvas.classList.remove("is-visible");
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    return { start: start, stop: stop };
  }

  window.BirthdayMatrix = { createMatrixRain: createMatrixRain };
}());
