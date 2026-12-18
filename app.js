(function () {
  const { setSoundEnabled, isSoundEnabled, playPop } = window.PlayroomAudio;
  const Games = window.PlayroomGames;

  const SCREEN_TITLES = {
    home: "Playroom",
    bubbles: "Pop Bubbles",
    shapes: "Shapes & Colors",
    animals: "Animal Friends",
    xylophone: "Music Keys"
  };

  let stars = 0;

  function awardStar() {
    stars += 1;
    const countEl = document.getElementById("star-count");
    const jarEl = document.getElementById("star-jar");
    if (countEl) countEl.textContent = String(stars);
    if (jarEl) {
      jarEl.classList.remove("pop");
      void jarEl.offsetWidth;
      jarEl.classList.add("pop");
    }
  }

  function showScreen(name) {
    Games.stopBubbles();

    document.querySelectorAll(".screen").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `screen-${name}`);
    });

    const homeBtn = document.getElementById("home-btn");
    const headerText = document.getElementById("header-text");
    if (homeBtn) {
      homeBtn.classList.toggle("hidden", name === "home");
    }
    if (headerText) {
      headerText.textContent = SCREEN_TITLES[name] || "Playroom";
    }

    if (name === "bubbles") Games.startBubbles();
    if (name === "shapes") Games.startShapes();
    if (name === "animals") Games.startAnimals();
    if (name === "xylophone") Games.startXylophone();
  }

  document.addEventListener("DOMContentLoaded", () => {
    Games.setAwardStarCallback(awardStar);

    document.querySelectorAll(".game-card").forEach((card) => {
      card.addEventListener("click", () => {
        const game = card.getAttribute("data-game");
        if (game) {
          playPop(2);
          showScreen(game);
        }
      });
    });

    const homeBtn = document.getElementById("home-btn");
    if (homeBtn) {
      homeBtn.addEventListener("click", () => {
        playPop(0);
        showScreen("home");
      });
    }

    const soundBtn = document.getElementById("sound-btn");
    const soundIcon = document.getElementById("sound-icon");
    if (soundBtn && soundIcon) {
      soundBtn.addEventListener("click", () => {
        const next = !isSoundEnabled();
        setSoundEnabled(next);
        soundIcon.textContent = next ? "🔊" : "🔇";
        soundBtn.title = next ? "Sound On" : "Sound Off";
        if (next) playPop(3);
      });
    }
  });
})();
