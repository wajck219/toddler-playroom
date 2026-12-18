(function () {
  const { playTone, playPop, playBoop, playCelebrate, speak, spawnCelebration } = window.PlayroomAudio;

  let awardStarFn = () => {};

  function setAwardStarCallback(fn) {
    awardStarFn = fn;
  }

  /* =========================================================
     1. POP BUBBLES
     ========================================================= */
  const BUBBLE_COLORS = [
    "#74C0FC", "#FF8787", "#FFE066", "#8CE99A", "#D0BFFF", "#FFA94D", "#FAA2C1"
  ];
  const BUBBLE_ICONS = ["⭐", "🦋", "🌸", "🍓", "🐢", "🌈", "🎈", "🫧"];
  let bubbleActive = false;
  let bubbleTimers = [];

  function clearBubbleTimers() {
    bubbleTimers.forEach((id) => clearTimeout(id));
    bubbleTimers = [];
  }

  function spawnOneBubble(arena) {
    if (!bubbleActive || !arena) return;

    const rect = arena.getBoundingClientRect();
    const width = Math.max(rect.width, 300);
    const height = Math.max(rect.height, 360);
    const size = 86 + Math.floor(Math.random() * 34);

    const maxLeft = Math.max(12, width - size - 16);
    const maxTop = Math.max(12, height - size - 16);

    const btn = document.createElement("button");
    btn.className = "bubble-btn";
    btn.setAttribute("aria-label", "Pop bubble");
    btn.style.width = size + "px";
    btn.style.height = size + "px";
    btn.style.left = (10 + Math.random() * maxLeft) + "px";
    btn.style.top = (10 + Math.random() * maxTop) + "px";
    btn.style.backgroundColor = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    btn.style.animationDelay = (Math.random() * 1.8).toFixed(2) + "s";
    btn.textContent = BUBBLE_ICONS[Math.floor(Math.random() * BUBBLE_ICONS.length)];

    btn.addEventListener("click", (e) => {
      if (!bubbleActive) return;
      const box = btn.getBoundingClientRect();
      const cx = e.clientX || box.left + box.width / 2;
      const cy = e.clientY || box.top + box.height / 2;

      playPop(Math.floor(Math.random() * 5));
      spawnCelebration(cx, cy, ["🫧", "✨", "⭐", "🎈"]);
      awardStarFn();
      btn.remove();

      const t = setTimeout(() => spawnOneBubble(arena), 450);
      bubbleTimers.push(t);
    });

    arena.appendChild(btn);
  }

  function startBubbles() {
    stopBubbles();
    bubbleActive = true;
    const arena = document.getElementById("bubble-arena");
    if (!arena) return;
    arena.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      spawnOneBubble(arena);
    }
    speak("Pop the bubbles!");
  }

  function stopBubbles() {
    bubbleActive = false;
    clearBubbleTimers();
  }

  /* =========================================================
     2. SHAPES & COLORS
     ========================================================= */
  const SHAPES = [
    { id: "circle", label: "Circle" },
    { id: "square", label: "Square" },
    { id: "triangle", label: "Triangle" },
    { id: "star", label: "Star" },
    { id: "heart", label: "Heart" }
  ];

  const COLORS = [
    { id: "red", label: "Red", hex: "#FF6B6B" },
    { id: "blue", label: "Blue", hex: "#4DABF7" },
    { id: "yellow", label: "Yellow", hex: "#FFD43B" },
    { id: "green", label: "Green", hex: "#51CF66" },
    { id: "purple", label: "Purple", hex: "#B197FC" },
    { id: "orange", label: "Orange", hex: "#FF922B" }
  ];

  let shapeRoundLocked = false;
  let currentShapeTarget = null;

  function renderShapeSVG(shapeId, colorHex, size = 110) {
    const stroke = "#5A3E2B";
    let inner = "";
    if (shapeId === "circle") {
      inner = `<circle cx="60" cy="60" r="44" fill="${colorHex}" stroke="${stroke}" stroke-width="6"/>`;
    } else if (shapeId === "square") {
      inner = `<rect x="18" y="18" width="84" height="84" rx="16" fill="${colorHex}" stroke="${stroke}" stroke-width="6"/>`;
    } else if (shapeId === "triangle") {
      inner = `<polygon points="60,14 106,100 14,100" fill="${colorHex}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`;
    } else if (shapeId === "star") {
      inner = `<polygon points="60,10 74,42 108,46 82,70 89,104 60,87 31,104 38,70 12,46 46,42" fill="${colorHex}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`;
    } else if (shapeId === "heart") {
      inner = `<path d="M60 102 C60 102 14 74 14 42 C14 25 27 14 42 14 C51 14 57 19 60 25 C63 19 69 14 78 14 C93 14 106 25 106 42 C106 74 60 102 60 102 Z" fill="${colorHex}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>`;
    }
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true">${inner}</svg>`;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function nextShapeRound() {
    shapeRoundLocked = false;
    const pickedShapes = shuffle(SHAPES).slice(0, 3);
    const pickedColors = shuffle(COLORS).slice(0, 3);

    const options = pickedShapes.map((shape, idx) => ({
      shape,
      color: pickedColors[idx]
    }));

    const targetIdx = Math.floor(Math.random() * options.length);
    currentShapeTarget = options[targetIdx];

    const preview = document.getElementById("shape-target-preview");
    const grid = document.getElementById("shape-choices");
    if (!preview || !grid) return;

    preview.innerHTML = renderShapeSVG(currentShapeTarget.shape.id, currentShapeTarget.color.hex, 68);
    grid.innerHTML = "";

    options.forEach((opt) => {
      const card = document.createElement("button");
      card.className = "choice-card";
      card.setAttribute("aria-label", `${opt.color.label} ${opt.shape.label}`);
      card.innerHTML = renderShapeSVG(opt.shape.id, opt.color.hex, 118);

      card.addEventListener("click", (e) => {
        if (shapeRoundLocked) return;
        const isMatch =
          opt.shape.id === currentShapeTarget.shape.id &&
          opt.color.id === currentShapeTarget.color.id;

        if (isMatch) {
          shapeRoundLocked = true;
          card.classList.add("correct");
          const box = card.getBoundingClientRect();
          spawnCelebration(
            e.clientX || box.left + box.width / 2,
            e.clientY || box.top + box.height / 2
          );
          playCelebrate();
          speak("Great job!");
          awardStarFn();
          setTimeout(nextShapeRound, 900);
        } else {
          playBoop();
          card.classList.remove("wiggle");
          void card.offsetWidth;
          card.classList.add("wiggle");
        }
      });

      grid.appendChild(card);
    });

    speak(`Find the ${currentShapeTarget.color.label} ${currentShapeTarget.shape.label}`);
  }

  function startShapes() {
    nextShapeRound();
    const speakBtn = document.getElementById("shape-speak-btn");
    if (speakBtn) {
      speakBtn.onclick = () => {
        if (currentShapeTarget) {
          speak(`Find the ${currentShapeTarget.color.label} ${currentShapeTarget.shape.label}`);
        }
      };
    }
  }

  /* =========================================================
     3. ANIMAL FRIENDS
     ========================================================= */
  const ANIMALS = [
    { id: "cat", name: "Cat", emoji: "🐱", sound: "Meow!", pitch: 660 },
    { id: "dog", name: "Dog", emoji: "🐶", sound: "Woof!", pitch: 330 },
    { id: "duck", name: "Duck", emoji: "🦆", sound: "Quack!", pitch: 520 },
    { id: "cow", name: "Cow", emoji: "🐄", sound: "Moo!", pitch: 220 },
    { id: "frog", name: "Frog", emoji: "🐸", sound: "Ribbit!", pitch: 440 },
    { id: "lion", name: "Lion", emoji: "🦁", sound: "Roar!", pitch: 260 }
  ];

  let animalMode = "play"; // "play" | "find"
  let targetAnimal = null;
  let animalRoundLocked = false;

  function renderAnimals() {
    const grid = document.getElementById("animal-grid");
    const promptBox = document.getElementById("animal-prompt-box");
    const promptText = document.getElementById("animal-prompt-text");
    if (!grid || !promptBox || !promptText) return;

    grid.innerHTML = "";
    animalRoundLocked = false;

    if (animalMode === "find") {
      targetAnimal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
      promptBox.classList.remove("hidden");
      promptText.textContent = `Find the ${targetAnimal.name}! ${targetAnimal.emoji}`;
      speak(`Find the ${targetAnimal.name}!`);
    } else {
      targetAnimal = null;
      promptBox.classList.add("hidden");
    }

    ANIMALS.forEach((animal) => {
      const card = document.createElement("button");
      card.className = "animal-card";
      card.setAttribute("aria-label", animal.name);
      card.innerHTML = `
        <span class="animal-emoji">${animal.emoji}</span>
        <span class="animal-name">${animal.name}</span>
        <span class="animal-sound-tag">${animal.sound}</span>
      `;

      card.addEventListener("click", (e) => {
        const box = card.getBoundingClientRect();
        const cx = e.clientX || box.left + box.width / 2;
        const cy = e.clientY || box.top + box.height / 2;

        if (animalMode === "play") {
          card.classList.remove("bounce");
          void card.offsetWidth;
          card.classList.add("bounce");
          playTone(animal.pitch, 0.22, "triangle", 0.22);
          speak(`${animal.name} says ${animal.sound}`);
          spawnCelebration(cx, cy, [animal.emoji, "⭐", "🎵"]);
          awardStarFn();
          return;
        }

        if (animalRoundLocked) return;
        if (targetAnimal && animal.id === targetAnimal.id) {
          animalRoundLocked = true;
          card.classList.add("bounce");
          playCelebrate();
          speak(`Yay! ${animal.name} says ${animal.sound}`);
          spawnCelebration(cx, cy, [animal.emoji, "⭐", "🎉"]);
          awardStarFn();
          setTimeout(renderAnimals, 1000);
        } else {
          playBoop();
          card.classList.remove("wiggle");
          void card.offsetWidth;
          card.classList.add("wiggle");
        }
      });

      grid.appendChild(card);
    });
  }

  function startAnimals() {
    const playBtn = document.getElementById("animal-mode-play");
    const findBtn = document.getElementById("animal-mode-find");
    const speakBtn = document.getElementById("animal-speak-btn");

    if (playBtn && findBtn) {
      playBtn.onclick = () => {
        animalMode = "play";
        playBtn.classList.add("active");
        findBtn.classList.remove("active");
        renderAnimals();
      };
      findBtn.onclick = () => {
        animalMode = "find";
        findBtn.classList.add("active");
        playBtn.classList.remove("active");
        renderAnimals();
      };
    }

    if (speakBtn) {
      speakBtn.onclick = () => {
        if (targetAnimal) {
          speak(`Find the ${targetAnimal.name}!`);
        }
      };
    }

    renderAnimals();
  }

  /* =========================================================
     4. MUSIC KEYS (XYLOPHONE)
     ========================================================= */
  const XYLO_KEYS = [
    { note: "Do", freq: 523.25, color: "#FF6B6B", height: 270 },
    { note: "Re", freq: 587.33, color: "#FFA94D", height: 245 },
    { note: "Mi", freq: 659.25, color: "#FFD43B", height: 220 },
    { note: "So", freq: 783.99, color: "#69DB7C", height: 195 },
    { note: "La", freq: 880.00, color: "#4DABF7", height: 170 },
    { note: "Do+", freq: 1046.50, color: "#B197FC", height: 148 }
  ];

  let xyloTapCount = 0;

  function startXylophone() {
    const board = document.getElementById("xylophone-board");
    if (!board) return;
    board.innerHTML = "";
    xyloTapCount = 0;

    XYLO_KEYS.forEach((keyInfo) => {
      const btn = document.createElement("button");
      btn.className = "xylo-key";
      btn.style.backgroundColor = keyInfo.color;
      btn.style.height = keyInfo.height + "px";
      btn.setAttribute("aria-label", `Play note ${keyInfo.note}`);
      btn.innerHTML = `
        <span class="xylo-dot"></span>
        <span>${keyInfo.note}</span>
        <span class="xylo-dot"></span>
      `;

      btn.addEventListener("click", (e) => {
        btn.classList.add("pressed");
        setTimeout(() => btn.classList.remove("pressed"), 140);

        playTone(keyInfo.freq, 0.42, "sine", 0.25);
        const box = btn.getBoundingClientRect();
        spawnCelebration(
          e.clientX || box.left + box.width / 2,
          e.clientY || box.top + 30,
          ["🎵", "🎶", "✨"]
        );

        xyloTapCount += 1;
        if (xyloTapCount % 3 === 0) {
          awardStarFn();
        }
      });

      board.appendChild(btn);
    });
  }

  window.PlayroomGames = {
    setAwardStarCallback,
    startBubbles,
    stopBubbles,
    startShapes,
    startAnimals,
    startXylophone
  };
})();
