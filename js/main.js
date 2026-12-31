(function () {
  "use strict";

  const settings = {
    sequenceColor: "#ff69b4",
    sequence: ["HAPPY", "BIRTHDAY", "MY", "LOVE", "❤"],
    music: "",
    photos: [
      { src: "assets/images/main.jpg", alt: "A birthday cat holding pink flowers", message: "" },
      { src: "assets/images/image2.jpg", alt: "A couple taking a mirror selfie", message: "Happy Birthday! 🎂" },
      { src: "assets/images/image3.jpg", alt: "A couple lying together outdoors", message: "" },
      { src: "assets/images/image4.jpg", alt: "A couple embracing at night", message: "You make every day special ❤️" },
      { src: "assets/images/image5.jpg", alt: "A couple taking a selfie outdoors", message: "" },
      { src: "assets/images/image6.jpg", alt: "A couple smiling together at home", message: "Stay happy always, my love 💕" }
    ],
    timing: {
      matrixAt: 0,
      countdownAt: 0,
      countdownStep: 1400,
      textAt: 6100,
      textStep: 2100,
      stickerDuration: 3000
    }
  };

  window.birthdaySettings = settings;

  settings.photos.forEach(function (photo) {
    const image = new Image();
    image.src = photo.src;
  });

  const matrix = window.BirthdayMatrix.createMatrixRain(document.getElementById("matrixCanvas"));
  let book;
  book = window.BirthdayInteractions.createPhotoBook(settings, function () {
    window.BirthdayAnimations.startHeartCollage(settings, book);
  });

  window.BirthdayInteractions.setupOrientationAndFullscreen();
  window.BirthdayAnimations.startExperience(settings, matrix, book.show);
}());
