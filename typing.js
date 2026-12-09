// Play the three-second keyboard intro once per page visit, independently of the headings.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  let audio, sample, played = false;
  const gestures = ["click", "keydown", "pointerup"];
  const notes = new Set();

  function makeSwitchSample() {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * .034), audio.sampleRate);
    const data = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / audio.sampleRate;
      const noise = Math.random() * 2 - 1;
      const snap = (noise - previous) * Math.exp(-t * 620);
      const tap = t < .011 ? 0 : Math.sin((t - .011) * 3200) * Math.exp(-240 * (t - .011));
      data[i] = .075 * snap + .06 * tap;
      previous = noise;
    }
    return buffer;
  }

  function playSequence() {
    if (played || document.hidden || audio?.state !== "running") return;
    played = true;
    for (const event of gestures) document.removeEventListener(event, tryAudio, true);
    sample = makeSwitchSample();
    const start = audio.currentTime;
    for (const offset of [0, .15, .34, 1.16, 1.38, 2.44, 2.61, 2.96]) {
      const key = audio.createBufferSource();
      key.buffer = sample;
      key.playbackRate.value = .92 + Math.random() * .16;
      key.connect(audio.destination);
      notes.add(key);
      key.onended = () => { notes.delete(key); key.disconnect(); };
      key.start(start + offset);
    }
  }

  // Some browsers unlock audio on load, others require a user gesture.
  function tryAudio() {
    if (played || document.hidden) return;
    try {
      audio ??= new Audio();
      if (audio.state === "running") playSequence();
      else audio.resume().then(playSequence).catch(() => {});
    } catch {
      // Browsers without a usable audio output can still display the portfolio.
    }
  }
  for (const event of gestures) document.addEventListener(event, tryAudio, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      for (const note of notes) note.stop();
    } else tryAudio();
  });
  tryAudio();
})();

// Heading animations keep the original text accessible while revealing each letter.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (!window.Highlight || !window.CSS?.highlights || !window.IntersectionObserver) return;
  const mask = new Highlight();
  CSS.highlights.set("untyped", mask);
  const active = new Map();
  const visible = new Set();
  function stop(heading) {
    const state = active.get(heading);
    if (!state) return;
    clearTimeout(state.timer);
    mask.delete(state.range);
    active.delete(heading);
  }
  function start(heading) {
    stop(heading);
    if (reduced.matches || document.hidden) return;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const letters = [];
    while (walker.nextNode()) {
      let offset = 0;
      for (const char of walker.currentNode.data) {
        offset += char.length;
        letters.push({ node: walker.currentNode, offset, char });
      }
    }
    if (!letters.length) return;
    const range = document.createRange();
    range.selectNodeContents(heading);
    mask.add(range);
    const state = { range, timer: 0 };
    active.set(heading, state);
    let index = 0;
    function advance() {
      const letter = letters[index++];
      range.setStart(letter.node, letter.offset);
      if (index === letters.length) stop(heading);
      else state.timer = setTimeout(advance, 64);
    }
    state.timer = setTimeout(advance, 120);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        visible.add(entry.target);
        start(entry.target);
      } else {
        visible.delete(entry.target);
        stop(entry.target);
      }
    }
  });
  // Track headings rendered by project switching, lab dialogs and future sections.
  const selector = "h1,h2,h3,h4,h5,h6";
  document.querySelectorAll(selector).forEach(h => observer.observe(h));
  new MutationObserver(records => {
    const changed = new Set();
    for (const record of records) {
      const heading = record.target.parentElement?.closest(selector) || record.target.closest?.(selector);
      if (heading && visible.has(heading)) changed.add(heading);
      for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) observer.observe(node);
        node.querySelectorAll(selector).forEach(h => observer.observe(h));
      }
    }
    for (const heading of visible) if (!heading.isConnected) {
      stop(heading);
      observer.unobserve(heading);
      visible.delete(heading);
    }
    changed.forEach(start);
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
  function applyPreference() {
    if (reduced.matches || document.hidden) Array.from(active.keys()).forEach(stop);
  }
  reduced.addEventListener("change", applyPreference);
  document.addEventListener("visibilitychange", applyPreference);
  applyPreference();
})();
