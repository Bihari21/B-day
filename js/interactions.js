(function () {
  "use strict";

  function createPhotoBook(settings, onFinished) {
    const container = document.getElementById("bookContainer");
    const book = document.getElementById("book");
    const contentDisplay = document.getElementById("contentDisplay");
    const contentText = document.getElementById("contentText");
    const audio = document.getElementById("birthdayAudio");
    const musicControl = document.getElementById("musicControl");
    const status = document.getElementById("screenReaderStatus");
    const physicalPageCount = Math.ceil(settings.photos.length / 2);
    let currentPage = 0;
    let isFlipping = false;
    let isFinished = false;
    let finishedTimer = 0;
    let contentTimer = 0;
    let suppressClickUntil = 0;
    let isPlaying = false;

    if (settings.music) {
      audio.src = settings.music;
      musicControl.hidden = false;
      musicControl.style.display = "grid";
    }

    function createFace(photo, faceName, pageIndex) {
      const face = document.createElement("div");
      face.className = "page-face page-face--" + faceName;
      if (photo) {
        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = photo.alt;
        image.draggable = false;
        face.appendChild(image);
      } else {
        face.classList.add("is-empty");
        face.textContent = pageIndex === settings.photos.length ? "The End ❤️" : "";
      }
      return face;
    }

    function buildPage(pageIndex) {
      const frontPhoto = settings.photos[pageIndex * 2];
      const backPhoto = settings.photos[pageIndex * 2 + 1];
      const page = document.createElement("div");
      page.className = "book-page";
      page.dataset.page = String(pageIndex);
      page.style.zIndex = String(physicalPageCount - pageIndex);
      page.setAttribute("role", "button");
      page.setAttribute("tabindex", "0");
      page.setAttribute("aria-label", "Photo book page " + (pageIndex + 1) + " of " + physicalPageCount + ". Use the right half to turn forward.");

      const front = createFace(frontPhoto, "front", pageIndex * 2);
      const back = createFace(backPhoto, "back", pageIndex * 2 + 1);
      page.appendChild(front);
      page.appendChild(back);
      book.appendChild(page);
    }

    function typeMessage(message) {
      window.clearTimeout(contentTimer);
      contentText.textContent = "";
      if (!message) {
        contentDisplay.classList.remove("is-visible");
        contentDisplay.setAttribute("aria-hidden", "true");
        return;
      }

      contentDisplay.classList.add("is-visible");
      contentDisplay.setAttribute("aria-hidden", "false");
      let index = 0;
      function writeNext() {
        if (index >= message.length) {
          return;
        }
        contentText.textContent += message.charAt(index);
        index += 1;
        contentTimer = window.setTimeout(writeNext, 30);
      }
      writeNext();
    }

    function showPageContent() {
      const page = book.querySelector('[data-page="' + currentPage + '"]');
      const logicalIndex = currentPage === 0 ? 0 : (page && page.classList.contains("is-flipped") ? currentPage * 2 + 1 : currentPage * 2);
      const photo = settings.photos[logicalIndex];
      typeMessage(photo ? photo.message : "");
    }

    function finishBook() {
      if (isFinished || !Array.from(book.querySelectorAll(".book-page")).every(function (page) {
        return page.classList.contains("is-flipped");
      })) {
        return;
      }
      isFinished = true;
      typeMessage("");
      finishedTimer = window.setTimeout(onFinished, 1000);
    }

    function turnForward() {
      if (isFlipping || isFinished || currentPage >= physicalPageCount) {
        return;
      }
      const page = book.querySelector('[data-page="' + currentPage + '"]');
      if (!page || page.classList.contains("is-flipped")) {
        return;
      }
      isFlipping = true;
      page.classList.add("is-flipping");
      window.setTimeout(function () {
        page.classList.remove("is-flipping");
        page.classList.add("is-flipped");
        page.style.zIndex = String(Number(page.dataset.page) + 1);
        isFlipping = false;
        showPageContent();
        if (currentPage < physicalPageCount - 1) {
          currentPage += 1;
        }
        finishBook();
      }, 800);
    }

    function turnBack() {
      if (isFlipping || currentPage <= 0) {
        return;
      }
      window.clearTimeout(finishedTimer);
      const pageIndex = isFinished ? currentPage : currentPage - 1;
      const page = book.querySelector('[data-page="' + pageIndex + '"]');
      if (!page || !page.classList.contains("is-flipped")) {
        return;
      }
      isFlipping = true;
      page.classList.add("is-unflipping");
      page.classList.remove("is-flipped");
      window.setTimeout(function () {
        page.classList.remove("is-unflipping");
        page.style.zIndex = String(physicalPageCount - pageIndex);
        isFlipping = false;
        isFinished = false;
        currentPage = pageIndex;
        showPageContent();
      }, 800);
    }

    function attemptMusic() {
      if (!settings.music) {
        return;
      }
      if (!audio.paused) {
        return;
      }
      audio.play().then(function () {
        isPlaying = true;
        musicControl.textContent = "⏸";
        musicControl.classList.add("is-playing");
        musicControl.setAttribute("aria-label", "Pause music");
        musicControl.title = "Pause music";
      }).catch(function () {
        status.textContent = "Music could not start. Use the music button to try again.";
      });
    }

    function onBookClick(event) {
      if (Date.now() < suppressClickUntil || isFlipping) {
        return;
      }
      const targetPage = event.target.closest(".book-page");
      if (!targetPage) {
        return;
      }
      attemptMusic();
      const bounds = targetPage.getBoundingClientRect();
      const clickX = event.clientX - bounds.left;
      if (clickX < bounds.width / 2 && targetPage.classList.contains("is-flipped")) {
        turnBack();
      } else if (clickX >= bounds.width / 2 && !targetPage.classList.contains("is-flipped")) {
        turnForward();
      }
    }

    let pointerStart = null;
    book.addEventListener("pointerdown", function (event) {
      pointerStart = { x: event.clientX, y: event.clientY };
    });
    book.addEventListener("pointerup", function (event) {
      if (!pointerStart) {
        return;
      }
      const deltaX = event.clientX - pointerStart.x;
      const deltaY = event.clientY - pointerStart.y;
      pointerStart = null;
      if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
        suppressClickUntil = Date.now() + 500;
        attemptMusic();
        if (deltaX < 0) {
          turnForward();
        } else {
          turnBack();
        }
      }
    });
    book.addEventListener("pointercancel", function () {
      pointerStart = null;
    });
    book.addEventListener("click", onBookClick);
    book.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        turnForward();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight" || event.key === " ") {
        event.preventDefault();
        turnForward();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        turnBack();
      }
    });

    settings.photos.forEach(function (photo, index) {
      if (index % 2 === 0) {
        buildPage(Math.floor(index / 2));
      }
    });

    function show() {
      currentPage = 0;
      isFlipping = false;
      isFinished = false;
      window.clearTimeout(finishedTimer);
      book.querySelectorAll(".book-page").forEach(function (page, index) {
        page.classList.remove("is-flipped", "is-flipping", "is-unflipping");
        page.style.zIndex = String(physicalPageCount - index);
      });
      container.classList.add("is-visible");
      container.setAttribute("aria-hidden", "false");
    }

    function hide() {
      container.classList.remove("is-visible");
      container.setAttribute("aria-hidden", "true");
      contentDisplay.classList.remove("is-visible");
      contentDisplay.setAttribute("aria-hidden", "true");
      window.clearTimeout(contentTimer);
    }

    musicControl.addEventListener("click", function () {
      if (isPlaying) {
        audio.pause();
        isPlaying = false;
        musicControl.textContent = "▶";
        musicControl.classList.remove("is-playing");
        musicControl.setAttribute("aria-label", "Play music");
        musicControl.title = "Play music";
        return;
      }
      audio.play().then(function () {
        isPlaying = true;
        status.textContent = "";
        musicControl.textContent = "⏸";
        musicControl.classList.add("is-playing");
        musicControl.setAttribute("aria-label", "Pause music");
        musicControl.title = "Pause music";
      }).catch(function () {
        status.textContent = "Music could not start. Check that the audio file is available, then try again.";
      });
    });

    audio.addEventListener("error", function () {
      musicControl.title = "Music file could not be loaded";
      status.textContent = "The birthday music file could not be loaded.";
    });

    return { show: show, hide: hide };
  }

  function setupOrientationAndFullscreen() {
    const fullscreenControl = document.getElementById("fullscreenControl");
    const userAgent = navigator.userAgent || "";
    const mobileUserAgent = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const android = /Android/i.test(userAgent);
    const orientationQuery = window.matchMedia("(orientation: portrait)");

    function updateOrientation() {
      const touchPortrait = mobileUserAgent && orientationQuery.matches;
      document.body.classList.toggle("is-portrait-mobile", touchPortrait);
    }

    updateOrientation();
    if (orientationQuery.addEventListener) {
      orientationQuery.addEventListener("change", updateOrientation);
    } else {
      orientationQuery.addListener(updateOrientation);
    }

    if (android) {
      fullscreenControl.style.display = "grid";
    }

    fullscreenControl.addEventListener("click", function () {
      const root = document.documentElement;
      const request = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!request) {
        document.getElementById("screenReaderStatus").textContent = "Full screen is not available in this browser.";
        return;
      }
      Promise.resolve(request.call(root)).catch(function () {
        document.getElementById("screenReaderStatus").textContent = "Full screen could not be enabled.";
      });
    });
  }

  window.BirthdayInteractions = {
    createPhotoBook: createPhotoBook,
    setupOrientationAndFullscreen: setupOrientationAndFullscreen
  };
}());
