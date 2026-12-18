(function () {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let ctx = null;
  let soundEnabled = true;

  function ensureContext() {
    if (!soundEnabled || !AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.25, type = "sine", volume = 0.22) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playPop(pitchBoost = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = "sine";
    const startFreq = 320 + pitchBoost * 45;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.9, now + 0.09);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  function playBoop() {
    playTone(190, 0.16, "triangle", 0.16);
  }

  function playCelebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => playTone(freq, 0.22, "triangle", 0.2), idx * 75);
    });
  }

  function speak(text) {
    if (!soundEnabled || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.92;
      utter.pitch = 1.15;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore speech synthesis errors in restricted environments
    }
  }

  function setSoundEnabled(enabled) {
    soundEnabled = Boolean(enabled);
    if (!soundEnabled && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function spawnCelebration(x, y, symbols = ["⭐", "🌟", "✨", "🎉", "💛"]) {
    const layer = document.getElementById("celebration-layer");
    if (!layer) return;

    const originX = typeof x === "number" ? x : window.innerWidth / 2;
    const originY = typeof y === "number" ? y : window.innerHeight / 2;

    for (let i = 0; i < 10; i++) {
      const el = document.createElement("span");
      el.className = "confetti-piece";
      el.textContent = symbols[i % symbols.length];

      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 60 + Math.random() * 90;
      const dx = Math.round(Math.cos(angle) * dist) + "px";
      const dy = Math.round(Math.sin(angle) * dist - 20) + "px";
      const rot = Math.round((Math.random() - 0.5) * 180) + "deg";

      el.style.left = originX + "px";
      el.style.top = originY + "px";
      el.style.setProperty("--dx", dx);
      el.style.setProperty("--dy", dy);
      el.style.setProperty("--rot", rot);

      layer.appendChild(el);
      setTimeout(() => el.remove(), 950);
    }
  }

  window.PlayroomAudio = {
    playTone,
    playPop,
    playBoop,
    playCelebrate,
    speak,
    setSoundEnabled,
    isSoundEnabled,
    spawnCelebration
  };
})();
