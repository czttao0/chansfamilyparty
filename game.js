(() => {
  'use strict';

  const ROUND_SECONDS = 60;
  const BEST_KEY = 'miffy_food_game_best_v1';

  const PETS = {
    qq: {
      id: 'qq',
      name: '陳QQ',
      slotClass: 'slot-qq',
      chipClass: 'chip-qq',
      sprites: {
        neutral: 'assets/qq_neutral.png',
        happy: 'assets/qq_happy.png',
        confused: 'assets/qq_confused.png',
        grumpy: 'assets/qq_grumpy.png',
        gloom: 'assets/qq_gloom.png',
      },
    },
    miffy: {
      id: 'miffy',
      name: '陳米飛',
      slotClass: 'slot-miffy',
      chipClass: 'chip-miffy',
      sprites: {
        neutral: 'assets/miffy_neutral.png',
        happy: 'assets/miffy_happy.png',
        confused: 'assets/miffy_confused.png',
        grumpy: 'assets/miffy_grumpy.png',
        gloom: 'assets/miffy_gloom.png',
      },
    },
    beehung: {
      id: 'beehung',
      name: '陳B熊',
      slotClass: 'slot-beehung',
      chipClass: 'chip-beehung',
      sprites: {
        neutral: 'assets/beehung_neutral.png',
        happy: 'assets/beehung_happy.png',
        confused: 'assets/beehung_confused.png',
        grumpy: 'assets/beehung_grumpy.png',
        gloom: 'assets/beehung_gloom.png',
      },
    },
    beemui: {
      id: 'beemui',
      name: '陳B妹',
      slotClass: 'slot-beemui',
      chipClass: 'chip-beemui',
      sprites: {
        neutral: 'assets/beemui_neutral.png',
        happy: 'assets/beemui_happy.png',
        confused: 'assets/beemui_confused.png',
        grumpy: 'assets/beemui_grumpy.png',
        gloom: 'assets/beemui_gloom.png',
      },
    },
  };

  // Preload all sprites so expression changes are instantaneous
  Object.values(PETS).forEach((pet) => {
    Object.values(pet.sprites).forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  });

  // Web Audio sound effects (gentle, cute, zero external files)
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, endFreq, duration, type = 'sine', volume = 0.14, delay = 0) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    swap() {
      this.tone(420, 560, 0.08, 'triangle', 0.1);
    }

    bonus20() {
      this.tone(587, 587, 0.11, 'sine', 0.14, 0);
      this.tone(880, 880, 0.18, 'sine', 0.14, 0.07);
      this.tone(1174, 1174, 0.22, 'triangle', 0.1, 0.14);
    }

    good10() {
      this.tone(523, 659, 0.14, 'sine', 0.12);
    }

    neutral0() {
      this.tone(300, 260, 0.11, 'triangle', 0.08);
    }

    bad10() {
      this.tone(240, 170, 0.18, 'sawtooth', 0.08);
    }

    garlic20() {
      this.tone(190, 105, 0.28, 'sawtooth', 0.12, 0);
      this.tone(150, 85, 0.3, 'square', 0.07, 0.06);
    }

    dodge() {
      this.tone(620, 740, 0.09, 'sine', 0.06);
    }

    tick() {
      this.tone(760, 760, 0.06, 'triangle', 0.07);
    }

    finish() {
      this.tone(523, 523, 0.14, 'triangle', 0.12, 0);
      this.tone(659, 659, 0.14, 'triangle', 0.12, 0.11);
      this.tone(784, 784, 0.14, 'triangle', 0.12, 0.22);
      this.tone(1046, 1046, 0.35, 'sine', 0.14, 0.33);
    }
  }

  const sfx = new SoundFX();

  // DOM references
  const stage = document.getElementById('gameStage');
  const foodsLayer = document.getElementById('foodsLayer');
  const popupsLayer = document.getElementById('popupsLayer');
  const dock = document.getElementById('dock');
  const scoreValueEl = document.getElementById('scoreValue');
  const timerValueEl = document.getElementById('timerValue');
  const timerCardEl = document.getElementById('timerCard');
  const phaseLabelEl = document.getElementById('phaseLabel');
  const bestValueEl = document.getElementById('bestValue');
  const soundToggle = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  const introOverlay = document.getElementById('introOverlay');
  const resultOverlay = document.getElementById('resultOverlay');
  const shareOverlay = document.getElementById('shareOverlay');
  const sharePreviewImg = document.getElementById('sharePreviewImg');
  const startBtn = document.getElementById('startBtn');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const shareBtn = document.getElementById('shareBtn');
  const closeShareBtn = document.getElementById('closeShareBtn');
  const downloadShareBtn = document.getElementById('downloadShareBtn');
  const foodLegendGrid = document.getElementById('foodLegendGrid');
  const dragGhost = document.getElementById('dragGhost');

  let lastIsNewBest = false;
  let lastShareBlob = null;
  let lastShareDataUrl = '';

  // State
  let slots = ['qq', 'miffy', 'empty', 'beehung', 'beemui'];
  let petMoodTimers = {};
  let petMoods = { qq: 'neutral', miffy: 'neutral', beehung: 'neutral', beemui: 'neutral' };
  let selectedSlot = null;
  let dragging = null; // { index, pointerId, startX, startY, moved, targetIndex }

  let running = false;
  let score = 0;
  let bestScore = loadBest();
  let timeLeft = ROUND_SECONDS;
  let lastCountdownBeep = 6;
  let spawnCooldown = 0.6;
  let foodIdCounter = 1;
  let activeFoods = []; // { id, type, lane, y, speed, el }
  let rafId = null;
  let lastFrame = 0;

  let stats = createFreshStats();

  function createFreshStats() {
    return {
      bonus20: 0,
      good10: 0,
      neutral0: 0,
      bad10: 0,
      garlic20: 0,
      garlicDodged: 0,
      byPet: {
        qq: { score: 0, eaten: 0 },
        miffy: { score: 0, eaten: 0 },
        beehung: { score: 0, eaten: 0 },
        beemui: { score: 0, eaten: 0 },
      },
    };
  }

  function loadBest() {
    try {
      const val = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
      return Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  }

  function saveBest(val) {
    try {
      localStorage.setItem(BEST_KEY, String(val));
    } catch {}
  }

  // Render visual food legend on the intro screen using exact same SVGs & real proportions
  function renderFoodLegend() {
    foodLegendGrid.innerHTML = '';
    const scale = 0.92;
    window.FOOD_ORDER.forEach((foodId) => {
      const def = window.FOOD_DEFS[foodId];
      const item = document.createElement('div');
      item.className = 'food-legend-item';

      const iconWrap = document.createElement('div');
      iconWrap.className = 'food-legend-icon';
      const svgHolder = document.createElement('div');
      svgHolder.style.width = `${Math.round(def.width * scale)}px`;
      svgHolder.style.height = `${Math.round(def.height * scale)}px`;
      svgHolder.innerHTML = def.svg;
      iconWrap.appendChild(svgHolder);

      const name = document.createElement('div');
      name.className = 'food-legend-name';
      name.textContent = def.name;

      item.append(iconWrap, name);
      if (def.legendDesc) {
        const desc = document.createElement('div');
        desc.className = 'food-legend-desc';
        desc.textContent = def.legendDesc;
        item.appendChild(desc);
      }
      foodLegendGrid.appendChild(item);
    });
  }

  // Render bottom 5-slot dock
  function renderDock() {
    dock.innerHTML = '';
    slots.forEach((slotId, index) => {
      const el = document.createElement('div');
      el.dataset.slot = String(index);
      el.className = 'slot';

      const keyBadge = document.createElement('span');
      keyBadge.className = 'slot-key';
      keyBadge.textContent = String(index + 1);
      el.appendChild(keyBadge);

      if (slotId === 'empty') {
        el.classList.add('slot-empty');
        const label = document.createElement('div');
        label.className = 'empty-label';
        label.textContent = '空位';
        const sub = document.createElement('div');
        sub.className = 'empty-sub';
        sub.textContent = '閃避蒜蓉包';
        el.append(label, sub);
      } else {
        const pet = PETS[slotId];
        el.classList.add(pet.slotClass);
        const wrap = document.createElement('div');
        wrap.className = 'pet-portrait-wrap';
        const img = document.createElement('img');
        img.className = 'pet-portrait';
        img.src = pet.sprites[petMoods[slotId] || 'neutral'];
        img.alt = pet.name;
        img.draggable = false;
        wrap.appendChild(img);

        const name = document.createElement('div');
        name.className = 'pet-name';
        name.textContent = pet.name;
        el.append(wrap, name);
      }

      if (selectedSlot === index) {
        el.classList.add('selected');
      }

      el.addEventListener('pointerdown', (e) => onSlotPointerDown(e, index));
      dock.appendChild(el);
    });
  }

  function updateSlotVisual(index) {
    const slotEl = dock.querySelector(`[data-slot="${index}"]`);
    if (!slotEl) return;
    const slotId = slots[index];
    if (slotId === 'empty') return;
    const pet = PETS[slotId];
    const img = slotEl.querySelector('.pet-portrait');
    if (img) {
      img.src = pet.sprites[petMoods[slotId] || 'neutral'];
    }
  }

  function swapSlots(a, b) {
    if (a === b || a < 0 || b < 0 || a > 4 || b > 4) return;
    const temp = slots[a];
    slots[a] = slots[b];
    slots[b] = temp;
    selectedSlot = null;
    sfx.swap();
    renderDock();
    const elA = dock.querySelector(`[data-slot="${a}"]`);
    const elB = dock.querySelector(`[data-slot="${b}"]`);
    if (elA) elA.classList.add('just-swapped');
    if (elB) elB.classList.add('just-swapped');
  }

  // Unified drag-and-drop AND tap-to-swap pointer controls
  function onSlotPointerDown(e, index) {
    if (!running) return;
    sfx.ensure();
    e.preventDefault();

    dragging = {
      index,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      targetIndex: null,
    };

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
  }

  function showDragGhost(slotId, x, y) {
    if (slotId === 'empty') {
      dragGhost.innerHTML = `<div class="empty-label">空位</div>`;
      dragGhost.style.background = '#f3ebdc';
    } else {
      const pet = PETS[slotId];
      dragGhost.innerHTML = `
        <div class="pet-portrait-wrap" style="width:100%;height:82px;">
          <img class="pet-portrait" src="${pet.sprites[petMoods[slotId] || 'neutral']}" alt="${pet.name}" />
        </div>
        <div class="pet-name">${pet.name}</div>
      `;
      dragGhost.style.background = getComputedStyle(document.documentElement)
        .getPropertyValue(`--${slotId === 'beehung' ? 'beehung-bg' : slotId === 'beemui' ? 'beemui-bg' : slotId === 'qq' ? 'qq-bg' : 'miffy-bg'}`);
    }
    dragGhost.style.left = `${x}px`;
    dragGhost.style.top = `${y}px`;
    dragGhost.classList.remove('hidden');
  }

  function getSlotIndexAtPoint(x, y) {
    const dockRect = dock.getBoundingClientRect();
    if (y < dockRect.top - 90 || y > dockRect.bottom + 80) return null;
    if (x < dockRect.left - 30 || x > dockRect.right + 30) return null;
    const clampedX = Math.max(dockRect.left + 1, Math.min(dockRect.right - 1, x));
    const idx = Math.floor(((clampedX - dockRect.left) / dockRect.width) * 5);
    return Math.max(0, Math.min(4, idx));
  }

  function clearDragHighlights() {
    dock.querySelectorAll('.slot').forEach((el) => {
      el.classList.remove('drop-target', 'dragging-source');
    });
  }

  function onPointerMove(e) {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;
    if (!dragging.moved && Math.hypot(dx, dy) > 10) {
      dragging.moved = true;
      selectedSlot = null;
      dock.querySelectorAll('.slot').forEach((el) => el.classList.remove('selected'));
      const srcEl = dock.querySelector(`[data-slot="${dragging.index}"]`);
      if (srcEl) srcEl.classList.add('dragging-source');
    }

    if (dragging.moved) {
      showDragGhost(slots[dragging.index], e.clientX, e.clientY);
      const target = getSlotIndexAtPoint(e.clientX, e.clientY);
      dragging.targetIndex = target;
      dock.querySelectorAll('.slot').forEach((el) => {
        const idx = Number(el.dataset.slot);
        el.classList.toggle('drop-target', target !== null && idx === target && idx !== dragging.index);
      });
    }
  }

  function cleanupPointerListeners() {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    dragGhost.classList.add('hidden');
    clearDragHighlights();
  }

  function onPointerUp(e) {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    const d = dragging;
    dragging = null;
    cleanupPointerListeners();

    if (d.moved) {
      if (d.targetIndex !== null && d.targetIndex !== d.index) {
        swapSlots(d.index, d.targetIndex);
      }
      return;
    }

    // Treat as tap/click to select & swap
    if (selectedSlot === null) {
      selectedSlot = d.index;
      renderDock();
    } else if (selectedSlot === d.index) {
      selectedSlot = null;
      renderDock();
    } else {
      swapSlots(selectedSlot, d.index);
    }
  }

  function onPointerCancel() {
    dragging = null;
    cleanupPointerListeners();
  }

  // Optional keyboard support (1-5 to select & swap)
  window.addEventListener('keydown', (e) => {
    if (!running) return;
    const num = parseInt(e.key, 10);
    if (num >= 1 && num <= 5) {
      const idx = num - 1;
      if (selectedSlot === null) {
        selectedSlot = idx;
        renderDock();
      } else if (selectedSlot === idx) {
        selectedSlot = null;
        renderDock();
      } else {
        swapSlots(selectedSlot, idx);
      }
    } else if (e.key === 'Escape') {
      selectedSlot = null;
      renderDock();
    }
  });

  // 3-phase difficulty ramp across the 60 seconds
  function getPhaseConfig(remaining) {
    const elapsed = ROUND_SECONDS - remaining;
    if (elapsed < 20) {
      return {
        label: '熱身階段',
        isRush: false,
        intervalMin: 1.05,
        intervalMax: 1.45,
        fallDuration: 4.1, // seconds to travel top → catch line
        maxActive: 4,
        weights: [
          ['japan_carrot', 22],
          ['australia_carrot', 26],
          ['big_meat', 22],
          ['small_meat', 22],
          ['garlic_bread', 8],
        ],
      };
    }
    if (elapsed < 40) {
      return {
        label: '加速階段',
        isRush: false,
        intervalMin: 0.72,
        intervalMax: 1.05,
        fallDuration: 3.15,
        maxActive: 6,
        weights: [
          ['japan_carrot', 22],
          ['australia_carrot', 22],
          ['big_meat', 22],
          ['small_meat', 20],
          ['garlic_bread', 14],
        ],
      };
    }
    return {
      label: '衝刺階段！',
      isRush: true,
      intervalMin: 0.5,
      intervalMax: 0.8,
      fallDuration: 2.45,
      maxActive: 7,
      weights: [
        ['japan_carrot', 25],
        ['australia_carrot', 18],
        ['big_meat', 25],
        ['small_meat', 15],
        ['garlic_bread', 17],
      ],
    };
  }

  function pickWeightedFood(weights) {
    const total = weights.reduce((acc, [, w]) => acc + w, 0);
    let r = Math.random() * total;
    for (const [id, w] of weights) {
      r -= w;
      if (r <= 0) return id;
    }
    return weights[0][0];
  }

  function getCatchY() {
    return stage.clientHeight - dock.offsetHeight;
  }

  function getLaneCenterX(lane) {
    const laneW = stage.clientWidth / 5;
    return laneW * lane + laneW / 2;
  }

  function spawnFood(config) {
    if (activeFoods.length >= config.maxActive) return;

    // Pick a lane that isn't crowded near the top
    const candidates = [0, 1, 2, 3, 4].filter((lane) => {
      return !activeFoods.some((f) => f.lane === lane && f.y < 115);
    });
    if (candidates.length === 0) return;

    const lane = candidates[Math.floor(Math.random() * candidates.length)];
    const type = pickWeightedFood(config.weights);
    const def = window.FOOD_DEFS[type];
    const catchY = getCatchY();
    const speed = (catchY + 40) / config.fallDuration;

    const el = document.createElement('div');
    el.className = 'falling-food';
    el.style.width = `${def.width}px`;
    el.style.height = `${def.height}px`;
    el.innerHTML = def.svg;
    foodsLayer.appendChild(el);

    const food = {
      id: foodIdCounter++,
      type,
      lane,
      y: -36,
      speed,
      el,
    };
    activeFoods.push(food);
    positionFood(food);
  }

  function positionFood(food) {
    const x = getLaneCenterX(food.lane);
    food.el.style.transform = `translate(${x}px, ${food.y}px) translate(-50%, -50%)`;
  }

  function showPopup(lane, text, cls) {
    const el = document.createElement('div');
    el.className = `score-popup ${cls}`;
    el.textContent = text;
    el.style.left = `${getLaneCenterX(lane)}px`;
    el.style.top = `${getCatchY() - 10}px`;
    popupsLayer.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  function setPetMood(petId, mood, reactClass) {
    if (!petId || petId === 'empty') return;
    petMoods[petId] = mood;

    const idx = slots.indexOf(petId);
    if (idx !== -1) {
      updateSlotVisual(idx);
      const slotEl = dock.querySelector(`[data-slot="${idx}"]`);
      if (slotEl && reactClass) {
        slotEl.classList.remove('react-good', 'react-neutral', 'react-bad', 'react-gloom');
        // Force reflow to restart animation
        void slotEl.offsetWidth;
        slotEl.classList.add(reactClass);
      }
    }

    if (petMoodTimers[petId]) {
      clearTimeout(petMoodTimers[petId]);
    }
    petMoodTimers[petId] = setTimeout(() => {
      petMoods[petId] = 'neutral';
      const currentIdx = slots.indexOf(petId);
      if (currentIdx !== -1) updateSlotVisual(currentIdx);
    }, 900);
  }

  function triggerShake() {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
  }

  function handleFoodCaught(food) {
    const def = window.FOOD_DEFS[food.type];
    const occupant = slots[food.lane];
    const pts = def.scores[occupant];

    score += pts;
    scoreValueEl.textContent = String(score);

    if (occupant === 'empty') {
      if (food.type === 'garlic_bread') {
        stats.garlicDodged++;
        sfx.dodge();
        showPopup(food.lane, '閃開啦！', 'p-0');
      } else {
        showPopup(food.lane, '0', 'p-0');
      }
      return;
    }

    stats.byPet[occupant].score += pts;
    stats.byPet[occupant].eaten += 1;

    if (pts === 20) {
      stats.bonus20++;
      sfx.bonus20();
      setPetMood(occupant, 'happy', 'react-good');
      showPopup(food.lane, '+20', 'p-20');
    } else if (pts === 10) {
      stats.good10++;
      sfx.good10();
      setPetMood(occupant, 'happy', 'react-good');
      showPopup(food.lane, '+10', 'p-10');
    } else if (pts === 0) {
      stats.neutral0++;
      sfx.neutral0();
      setPetMood(occupant, 'confused', 'react-neutral');
      showPopup(food.lane, '+0', 'p-0');
    } else if (pts === -10) {
      stats.bad10++;
      sfx.bad10();
      setPetMood(occupant, 'grumpy', 'react-bad');
      showPopup(food.lane, '-10', 'p-n10');
    } else if (pts === -20) {
      stats.garlic20++;
      sfx.garlic20();
      setPetMood(occupant, 'gloom', 'react-gloom');
      showPopup(food.lane, '-20', 'p-n20');
      triggerShake();
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      timerValueEl.textContent = '0';
      endGame();
      return;
    }

    const displaySec = Math.ceil(timeLeft);
    timerValueEl.textContent = String(displaySec);
    if (displaySec <= 5 && displaySec < lastCountdownBeep) {
      lastCountdownBeep = displaySec;
      sfx.tick();
      timerCardEl.classList.add('urgent');
    }

    const config = getPhaseConfig(timeLeft);
    phaseLabelEl.textContent = config.label;
    timerCardEl.classList.toggle('phase-rush', config.isRush);

    // Spawn timer
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnFood(config);
      spawnCooldown =
        config.intervalMin + Math.random() * (config.intervalMax - config.intervalMin);
    }

    // Move foods
    const catchY = getCatchY();
    for (let i = activeFoods.length - 1; i >= 0; i--) {
      const food = activeFoods[i];
      food.y += food.speed * dt;
      if (food.y >= catchY) {
        food.el.remove();
        activeFoods.splice(i, 1);
        handleFoodCaught(food);
      } else {
        positionFood(food);
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  function clearFoodsAndPopups() {
    activeFoods.forEach((f) => f.el.remove());
    activeFoods = [];
    foodsLayer.innerHTML = '';
    popupsLayer.innerHTML = '';
  }

  function startGame() {
    sfx.ensure();
    if (rafId) cancelAnimationFrame(rafId);
    Object.values(petMoodTimers).forEach((t) => clearTimeout(t));
    petMoodTimers = {};

    slots = ['qq', 'miffy', 'empty', 'beehung', 'beemui'];
    petMoods = { qq: 'neutral', miffy: 'neutral', beehung: 'neutral', beemui: 'neutral' };
    selectedSlot = null;
    dragging = null;
    cleanupPointerListeners();
    clearFoodsAndPopups();

    score = 0;
    timeLeft = ROUND_SECONDS;
    lastCountdownBeep = 6;
    spawnCooldown = 0.4;
    stats = createFreshStats();

    scoreValueEl.textContent = '0';
    timerValueEl.textContent = String(ROUND_SECONDS);
    phaseLabelEl.textContent = '熱身階段';
    timerCardEl.classList.remove('phase-rush', 'urgent');

    introOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');

    renderDock();
    running = true;
    lastFrame = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function getResultTier(currentScore) {
    if (currentScore < 300) {
      return {
        mood: 'gloom',
        tierClass: 'tier-gloom',
        message: '唉，開心同唔開心都係人生一日，唔緊要啦，聽日一定會更好！',
        boxBg: '#F3F1F8',
        boxBorder: '#C5BDDB',
        textColor: '#4F4668',
      };
    }
    if (currentScore <= 400) {
      return {
        mood: 'neutral',
        tierClass: 'tier-neutral',
        message: '做得好好！以後都要keep住開開心心一齊相處！',
        boxBg: '#FFFAF0',
        boxBorder: '#E6CFA4',
        textColor: '#5C432E',
      };
    }
    return {
      mood: 'happy',
      tierClass: 'tier-happy',
      message: 'Yeahhhh 今日係開心嘅金色記憶球，等我記住開心嘅呢刻先！',
      boxBg: '#FFF7DC',
      boxBorder: '#F4BE2A',
      textColor: '#9A5204',
    };
  }

  function endGame() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    dragging = null;
    cleanupPointerListeners();
    timerCardEl.classList.remove('urgent');
    sfx.finish();

    const isNewBest = score > bestScore;
    lastIsNewBest = isNewBest;
    if (isNewBest) {
      bestScore = score;
      saveBest(bestScore);
      bestValueEl.textContent = String(bestScore);
    }

    document.getElementById('finalScoreValue').textContent = String(score);
    document.getElementById('resultBestValue').textContent = String(bestScore);
    document.getElementById('newBestBadge').classList.toggle('hidden', !isNewBest);

    const statsGrid = document.getElementById('resultStatsGrid');
    statsGrid.innerHTML = `
      <div class="stat-pill"><strong style="color:#d97706">${stats.bonus20}</strong><span>最愛 +20</span></div>
      <div class="stat-pill"><strong style="color:#2c9f5b">${stats.good10}</strong><span>喜歡 +10</span></div>
      <div class="stat-pill"><strong style="color:#dc2626">${stats.bad10}</strong><span>吃錯 -10</span></div>
      <div class="stat-pill"><strong style="color:#7e22ce">${stats.garlic20}</strong><span>誤食蒜蓉包</span></div>
    `;

    const tier = getResultTier(score);
    const msgBox = document.getElementById('resultMessageBox');
    if (msgBox) {
      msgBox.textContent = `「${tier.message}」`;
      msgBox.className = `result-message-box ${tier.tierClass}`;
    }

    const petGrid = document.getElementById('petSummaryGrid');
    petGrid.innerHTML = '';
    ['qq', 'miffy', 'beehung', 'beemui'].forEach((id) => {
      const pet = PETS[id];
      const ps = stats.byPet[id];
      const card = document.createElement('div');
      card.className = `pet-summary-card ${pet.chipClass}`;
      card.innerHTML = `
        <img src="${pet.sprites[tier.mood]}" alt="${pet.name}" />
        <div>${pet.name}</div>
        <div class="ps-score" style="color:${ps.score >= 0 ? '#2c9f5b' : '#dc2626'}">${ps.score > 0 ? '+' : ''}${ps.score}</div>
        <div style="font-size:10px;color:#755b46;">吃了 ${ps.eaten} 份</div>
      `;
      petGrid.appendChild(card);
    });

    resultOverlay.classList.remove('hidden');
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function generateStoryImage() {
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Warm storybook background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FFF8EA');
    bg.addColorStop(0.55, '#FAF0DC');
    bg.addColorStop(1, '#F2DEC0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle decorative polka dots
    ctx.fillStyle = 'rgba(244, 190, 42, 0.14)';
    for (let y = 110; y < H; y += 140) {
      for (let x = ((y / 140) % 2 === 0 ? 70 : 140); x < W; x += 150) {
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Outer storybook card
    ctx.save();
    drawRoundedRect(ctx, 76, 120, W - 152, H - 240, 56);
    ctx.fillStyle = '#4A3525';
    ctx.translate(0, 14);
    ctx.fill();
    ctx.restore();

    drawRoundedRect(ctx, 76, 120, W - 152, H - 240, 56);
    ctx.fillStyle = '#FFFDF8';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#4A3525';
    ctx.stroke();

    // Title pill & Game Name
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4A3525';
    ctx.font = '900 96px "Noto Sans TC", sans-serif';
    ctx.fillText('公仔食大餐', W / 2, 290);

    ctx.fillStyle = '#755B46';
    ctx.font = '700 38px "Noto Sans TC", sans-serif';
    ctx.fillText('60 秒挑戰成果', W / 2, 360);

    // New best badge
    if (lastIsNewBest) {
      drawRoundedRect(ctx, W / 2 - 220, 405, 440, 72, 36);
      ctx.fillStyle = '#FFF3C4';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#F59E0B';
      ctx.stroke();
      ctx.fillStyle = '#B45309';
      ctx.font = '900 36px "Noto Sans TC", sans-serif';
      ctx.fillText('🎉 刷新最高紀錄！', W / 2, 454);
    }

    // Big Score Card
    const scoreBoxY = lastIsNewBest ? 520 : 440;
    drawRoundedRect(ctx, 150, scoreBoxY, W - 300, 310, 42);
    ctx.fillStyle = '#FFF7E0';
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#E6C670';
    ctx.stroke();

    ctx.fillStyle = '#755B46';
    ctx.font = '800 38px "Noto Sans TC", sans-serif';
    ctx.fillText('最終分數', W / 2, scoreBoxY + 76);

    ctx.fillStyle = '#B45309';
    ctx.font = '900 156px "Nunito", "Noto Sans TC", sans-serif';
    ctx.fillText(String(score), W / 2, scoreBoxY + 225);

    ctx.fillStyle = '#755B46';
    ctx.font = '700 32px "Noto Sans TC", sans-serif';
    ctx.fillText(`最高紀錄：${bestScore}`, W / 2, scoreBoxY + 280);

    // 4 Stats Row
    const statsY = scoreBoxY + 355;
    const statItems = [
      { label: '最愛 +20', val: stats.bonus20, color: '#D97706' },
      { label: '喜歡 +10', val: stats.good10, color: '#2C9F5B' },
      { label: '吃錯 -10', val: stats.bad10, color: '#DC2626' },
      { label: '蒜蓉包', val: stats.garlic20, color: '#7E22CE' },
    ];
    const statGap = 22;
    const statW = (W - 260 - statGap * 3) / 4;
    statItems.forEach((item, i) => {
      const sx = 130 + i * (statW + statGap);
      drawRoundedRect(ctx, sx, statsY, statW, 138, 28);
      ctx.fillStyle = '#FAF5EB';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#E4D5BE';
      ctx.stroke();

      ctx.fillStyle = item.color;
      ctx.font = '900 54px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(String(item.val), sx + statW / 2, statsY + 72);

      ctx.fillStyle = '#755B46';
      ctx.font = '700 24px "Noto Sans TC", sans-serif';
      ctx.fillText(item.label, sx + statW / 2, statsY + 114);
    });

    // 4 Pets Breakdown (2x2 grid)
    const tier = getResultTier(score);
    const petIds = ['qq', 'miffy', 'beehung', 'beemui'];
    const petColors = {
      qq: { bg: '#FFF5D6', border: '#E6C670' },
      miffy: { bg: '#FFF8E2', border: '#E9D28A' },
      beehung: { bg: '#FFEFEF', border: '#EAB3B2' },
      beemui: { bg: '#EEF8FC', border: '#9DCDE0' },
    };

    const gridY = statsY + 175;
    const cardW = 385;
    const cardH = 248;
    const colGap = 40;
    const rowGap = 28;
    const startX = (W - (cardW * 2 + colGap)) / 2;

    for (let i = 0; i < petIds.length; i++) {
      const id = petIds[i];
      const pet = PETS[id];
      const ps = stats.byPet[id];
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = startX + col * (cardW + colGap);
      const cy = gridY + row * (cardH + rowGap);

      drawRoundedRect(ctx, cx, cy, cardW, cardH, 34);
      ctx.fillStyle = petColors[id].bg;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = petColors[id].border;
      ctx.stroke();

      const img = await loadImageSafe(pet.sprites[tier.mood]);
      if (img) {
        ctx.save();
        drawRoundedRect(ctx, cx + 24, cy + 38, 152, 166, 26);
        ctx.clip();
        ctx.drawImage(img, cx + 24, cy + 38, 152, 166);
        ctx.restore();
        drawRoundedRect(ctx, cx + 24, cy + 38, 152, 166, 26);
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(74, 53, 37, 0.16)';
        ctx.stroke();
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#4A3525';
      ctx.font = '900 38px "Noto Sans TC", sans-serif';
      ctx.fillText(pet.name, cx + 196, cy + 98);

      ctx.fillStyle = ps.score >= 0 ? '#2C9F5B' : '#DC2626';
      ctx.font = '900 50px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(`${ps.score > 0 ? '+' : ''}${ps.score}`, cx + 196, cy + 156);

      ctx.fillStyle = '#755B46';
      ctx.font = '700 24px "Noto Sans TC", sans-serif';
      ctx.fillText(`吃了 ${ps.eaten} 份`, cx + 196, cy + 198);
      ctx.textAlign = 'center';
    }

    // Tier quote bubble in IG Story
    const quoteY = gridY + cardH * 2 + rowGap + 26;
    drawRoundedRect(ctx, 130, quoteY, W - 260, 128, 30);
    ctx.fillStyle = tier.boxBg;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = tier.boxBorder;
    ctx.stroke();

    ctx.fillStyle = tier.textColor;
    ctx.font = '800 28px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    const quoteText = `「${tier.message}」`;
    if (quoteText.length > 21) {
      const mid = Math.ceil(quoteText.length / 2);
      ctx.fillText(quoteText.slice(0, mid), W / 2, quoteY + 52);
      ctx.fillText(quoteText.slice(mid), W / 2, quoteY + 94);
    } else {
      ctx.fillText(quoteText, W / 2, quoteY + 74);
    }

    // Footer CTA
    ctx.fillStyle = '#9B8468';
    ctx.font = '700 28px "Noto Sans TC", sans-serif';
    ctx.fillText('#公仔食大餐  #陳QQ  #陳米飛  #陳B熊  #陳B妹', W / 2, H - 178);

    return canvas;
  }

  async function handleShareClick() {
    shareBtn.disabled = true;
    const origText = shareBtn.textContent;
    shareBtn.textContent = '產生中...';
    try {
      const canvas = await generateStoryImage();
      lastShareDataUrl = canvas.toDataURL('image/png');
      lastShareBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));

      // Try native share sheet first on supported mobile devices
      if (lastShareBlob && navigator.canShare) {
        const file = new File([lastShareBlob], '公仔食大餐_IG_Story.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: '公仔食大餐',
              text: `我在《公仔食大餐》拿到 ${score} 分！`,
            });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
      }

      // Otherwise show IG Story preview modal with download button
      sharePreviewImg.src = lastShareDataUrl;
      shareOverlay.classList.remove('hidden');
    } finally {
      shareBtn.disabled = false;
      shareBtn.textContent = origText;
    }
  }

  function downloadStoryImage() {
    if (!lastShareDataUrl) return;
    const a = document.createElement('a');
    a.href = lastShareDataUrl;
    a.download = `公仔食大餐_${score}分_IG_Story.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // Event bindings
  soundToggle.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    soundIcon.textContent = sfx.enabled ? '🔊' : '🔇';
    if (sfx.enabled) sfx.swap();
  });

  startBtn.addEventListener('click', startGame);
  playAgainBtn.addEventListener('click', () => {
    resultOverlay.classList.add('hidden');
    shareOverlay.classList.add('hidden');
    introOverlay.classList.remove('hidden');
  });
  shareBtn.addEventListener('click', handleShareClick);
  closeShareBtn.addEventListener('click', () => {
    shareOverlay.classList.add('hidden');
  });
  downloadShareBtn.addEventListener('click', downloadStoryImage);

  window.addEventListener('resize', () => {
    activeFoods.forEach(positionFood);
  });

  // Initial render
  bestValueEl.textContent = String(bestScore);
  renderFoodLegend();
  renderDock();
})();
