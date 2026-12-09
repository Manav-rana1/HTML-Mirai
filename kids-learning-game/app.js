(() => {
  const STORAGE_KEY = 'little_explorers_progress_v1';

  const state = {
    mode: 'abc',
    submode: 'explore',
    stars: 0,
    streak: 0,
    soundEnabled: true,
    spotlightIndex: 0,
    selectedNumber: 3,
    countedIndices: new Set(),
    quiz: null,
  };

  const els = {
    stage: document.getElementById('game-stage'),
    starCount: document.getElementById('star-count'),
    starJarBtn: document.getElementById('star-jar-btn'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    soundIcon: document.getElementById('sound-icon'),
    soundLabel: document.getElementById('sound-label'),
    mascotBox: document.getElementById('mascot-box'),
    mascotAvatar: document.getElementById('mascot-avatar'),
    mascotMsg: document.getElementById('mascot-message'),
    modeTabs: document.querySelectorAll('.mode-tab'),
    submodeBar: document.getElementById('submode-bar'),
    subBtns: document.querySelectorAll('.sub-btn'),
    streakBadge: document.getElementById('streak-badge'),
    streakCount: document.getElementById('streak-count'),
    confettiLayer: document.getElementById('confetti-layer'),
    spotlightModal: document.getElementById('spotlight-modal'),
    spotlightCard: document.getElementById('spotlight-card'),
    spotlightLetter: document.getElementById('spotlight-letter'),
    spotlightEmoji: document.getElementById('spotlight-emoji'),
    spotlightTitle: document.getElementById('spotlight-title'),
    spotlightSentence: document.getElementById('spotlight-sentence'),
    closeSpotlight: document.getElementById('close-spotlight'),
    prevLetterBtn: document.getElementById('prev-letter-btn'),
    hearLetterBtn: document.getElementById('hear-letter-btn'),
    nextLetterBtn: document.getElementById('next-letter-btn'),
  };

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (typeof saved.stars === 'number' && saved.stars >= 0) {
        state.stars = saved.stars;
      }
    } catch (_) {
      // Ignore storage errors
    }
    updateStarDisplay();
  }

  function saveProgress() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ stars: state.stars }));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function updateStarDisplay() {
    els.starCount.textContent = String(state.stars);
  }

  function addStars(amount, sourceEl = null) {
    const prevUnlocked = STICKERS_DATA.filter((s) => state.stars >= s.stars).length;
    state.stars += amount;
    updateStarDisplay();
    saveProgress();
    const nowUnlocked = STICKERS_DATA.filter((s) => state.stars >= s.stars).length;

    if (sourceEl) {
      const rect = sourceEl.getBoundingClientRect();
      spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 12);
    }

    if (nowUnlocked > prevUnlocked) {
      const newSticker = STICKERS_DATA[nowUnlocked - 1];
      setMascotMessage(`Yay! You unlocked a new sticker: ${newSticker.emoji} ${newSticker.name}!`);
      spawnConfetti(window.innerWidth / 2, 180, 32);
    }
  }

  function setMascotMessage(msg, cheer = false) {
    els.mascotMsg.textContent = msg;
    if (cheer) {
      els.mascotAvatar.classList.remove('cheer');
      void els.mascotAvatar.offsetWidth;
      els.mascotAvatar.classList.add('cheer');
    }
  }

  function spawnConfetti(originX, originY, count = 18, customColors = null) {
    const colors = customColors || ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#ec4899', '#a855f7'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 140;
      const tx = `${Math.cos(angle) * dist}px`;
      const ty = `${Math.sin(angle) * dist + 70}px`;
      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty('--tx', tx);
      piece.style.setProperty('--ty', ty);
      els.confettiLayer.appendChild(piece);
      setTimeout(() => piece.remove(), 1400);
    }
  }

  function pickRandomItems(arr, count, excludeItem = null) {
    const pool = arr.filter((item) => item !== excludeItem);
    const copy = [...pool];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  }

  function renderShapeSvg(shape, color) {
    switch (shape) {
      case 'Heart':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><path d="M50 86 C20 66 10 46 10 31 C10 18 20 10 32 10 C40 10 47 15 50 22 C53 15 60 10 68 10 C80 10 90 18 90 31 C90 46 80 66 50 86 Z" fill="${color}" /></svg>`;
      case 'Circle':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><circle cx="50" cy="50" r="40" fill="${color}" /></svg>`;
      case 'Star':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><polygon points="50,8 62,36 92,38 69,58 76,88 50,72 24,88 31,58 8,38 38,36" fill="${color}" /></svg>`;
      case 'Triangle':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><polygon points="50,12 90,84 10,84" fill="${color}" /></svg>`;
      case 'Square':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><rect x="14" y="14" width="72" height="72" rx="14" fill="${color}" /></svg>`;
      case 'Diamond':
        return `<svg viewBox="0 0 100 100" width="84" height="84"><polygon points="50,8 90,50 50,92 10,50" fill="${color}" /></svg>`;
      case 'Flower':
        return `<svg viewBox="0 0 100 100" width="84" height="84">
          <circle cx="50" cy="24" r="16" fill="${color}" />
          <circle cx="75" cy="42" r="16" fill="${color}" />
          <circle cx="65" cy="72" r="16" fill="${color}" />
          <circle cx="35" cy="72" r="16" fill="${color}" />
          <circle cx="25" cy="42" r="16" fill="${color}" />
          <circle cx="50" cy="50" r="15" fill="#fde047" />
        </svg>`;
      case 'Moon':
      default:
        return `<svg viewBox="0 0 100 100" width="84" height="84"><path d="M64 14 C40 16 24 36 26 60 C28 78 44 90 66 88 C50 80 44 64 46 46 C48 32 54 22 64 14 Z" fill="${color}" /></svg>`;
    }
  }

  /* ---------- ABCs Mode ---------- */
  function renderAbcExplore() {
    const grid = document.createElement('div');
    grid.className = 'abc-grid';

    ABC_DATA.forEach((item, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'abc-card';
      card.style.setProperty('--card-accent', item.accent);
      card.style.setProperty('--card-shadow', item.shadow);
      card.innerHTML = `
        <span class="abc-letter">${item.letter}</span>
        <span class="abc-emoji">${item.emoji}</span>
        <span class="abc-word">${item.word}</span>
      `;
      card.addEventListener('click', () => {
        card.classList.remove('popped');
        void card.offsetWidth;
        card.classList.add('popped');
        openAbcSpotlight(index, card);
      });
      grid.appendChild(card);
    });

    els.stage.replaceChildren(grid);
  }

  function openAbcSpotlight(index, sourceEl = null) {
    state.spotlightIndex = (index + ABC_DATA.length) % ABC_DATA.length;
    const item = ABC_DATA[state.spotlightIndex];
    els.spotlightCard.style.borderColor = item.accent;
    els.spotlightLetter.style.color = item.accent;
    els.spotlightLetter.textContent = `${item.letter}${item.letter.toLowerCase()}`;
    els.spotlightEmoji.textContent = item.emoji;
    els.spotlightTitle.textContent = item.word;
    els.spotlightSentence.textContent = item.sentence;
    els.spotlightModal.hidden = false;

    window.kidsAudio.playPop();
    window.kidsAudio.speak(`${item.letter}! ${item.letter} is for ${item.word}!`, 120);
    setMascotMessage(item.sentence, true);
    addStars(1, sourceEl);
  }

  function closeAbcSpotlight() {
    els.spotlightModal.hidden = true;
  }

  /* ---------- Animals Mode ---------- */
  function renderAnimalsExplore() {
    const grid = document.createElement('div');
    grid.className = 'animal-grid';

    ANIMALS_DATA.forEach((animal) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'animal-card';
      card.style.setProperty('--card-accent', animal.accent);
      card.style.setProperty('--card-shadow', animal.shadow);
      card.style.setProperty('--card-tint', animal.tint);
      card.innerHTML = `
        <span class="sound-waves" aria-hidden="true">🔊</span>
        <span class="animal-emoji">${animal.emoji}</span>
        <span class="animal-name">${animal.name}</span>
        <span class="animal-sound-tag">${animal.soundText}</span>
      `;
      card.addEventListener('click', () => {
        card.classList.remove('playing');
        void card.offsetWidth;
        card.classList.add('playing');
        setTimeout(() => card.classList.remove('playing'), 800);

        const soundDuration = window.kidsAudio.playAnimalSound(animal.id);
        window.kidsAudio.speak(`${animal.name}! ${animal.soundText}`, soundDuration + 120);
        setMascotMessage(`The ${animal.name} says "${animal.soundText}"`, true);
        addStars(1, card);
      });
      grid.appendChild(card);
    });

    els.stage.replaceChildren(grid);
  }

  /* ---------- Quiz Mode (ABCs & Animals) ---------- */
  function startQuizRound() {
    const isAbc = state.mode === 'abc';
    const dataset = isAbc ? ABC_DATA : ANIMALS_DATA;
    const target = dataset[Math.floor(Math.random() * dataset.length)];
    const distractors = pickRandomItems(dataset, 2, target);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);

    state.quiz = { target, options, solved: false };
    renderQuizStage();
    playQuizPrompt();
  }

  function playQuizPrompt() {
    if (!state.quiz) return;
    const { target } = state.quiz;
    if (state.mode === 'abc') {
      window.kidsAudio.playPop();
      window.kidsAudio.speak(`Can you find ${target.letter} for ${target.word}?`, 120);
      setMascotMessage(`Find the letter ${target.letter} for ${target.word}!`);
    } else {
      const dur = window.kidsAudio.playAnimalSound(target.id);
      window.kidsAudio.speak(`Who says ${target.soundText}?`, dur + 150);
      setMascotMessage(`Listen closely! Who makes that sound?`);
    }
  }

  function renderQuizStage() {
    if (!state.quiz) return;
    const { target, options } = state.quiz;
    const isAbc = state.mode === 'abc';

    const container = document.createElement('div');
    container.className = 'quiz-container';

    const promptBox = document.createElement('div');
    promptBox.className = 'quiz-prompt-box';
    promptBox.innerHTML = `
      <h2 class="quiz-question">${
        isAbc
          ? `Find: <span style="color:${target.accent}">${target.letter}</span> for ${target.word}!`
          : `Listen! Who says "${target.soundText}"?`
      }</h2>
      <button class="toy-btn hear-btn" type="button" id="quiz-repeat-btn">🔊 Listen Again</button>
    `;

    const optionsGrid = document.createElement('div');
    optionsGrid.className = 'quiz-options';

    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option-btn';
      btn.innerHTML = isAbc
        ? `<span class="quiz-option-main" style="color:${opt.accent}">${opt.letter}</span>
           <span style="font-size:2.8rem">${opt.emoji}</span>
           <span class="quiz-option-label">${opt.word}</span>`
        : `<span class="quiz-option-main">${opt.emoji}</span>
           <span class="quiz-option-label">${opt.name}</span>`;

      btn.addEventListener('click', () => {
        if (state.quiz.solved) return;
        const isCorrect = isAbc ? opt.letter === target.letter : opt.id === target.id;
        if (isCorrect) {
          state.quiz.solved = true;
          btn.classList.add('correct');
          state.streak += 1;
          els.streakCount.textContent = String(state.streak);
          window.kidsAudio.playSuccess();
          window.kidsAudio.speak(
            isAbc ? `Great job! ${target.letter} is for ${target.word}!` : `Yes! It is the ${target.name}!`,
            260
          );
          setMascotMessage(`Awesome! You got it right! ⭐ +2 stars!`, true);
          addStars(2, btn);
          setTimeout(() => {
            if (state.submode === 'quiz' && (state.mode === 'abc' || state.mode === 'animals')) {
              startQuizRound();
            }
          }, 1700);
        } else {
          btn.classList.remove('wrong');
          void btn.offsetWidth;
          btn.classList.add('wrong');
          state.streak = 0;
          els.streakCount.textContent = '0';
          window.kidsAudio.playOops();
          window.kidsAudio.speak('Oops! Try another one!', 180);
          setMascotMessage('Good try! Pick another card!');
        }
      });

      optionsGrid.appendChild(btn);
    });

    container.appendChild(promptBox);
    container.appendChild(optionsGrid);
    els.stage.replaceChildren(container);

    document.getElementById('quiz-repeat-btn').addEventListener('click', playQuizPrompt);
  }

  /* ---------- Numbers Mode ---------- */
  function renderNumbersMode() {
    const layout = document.createElement('div');
    layout.className = 'numbers-layout';

    const picker = document.createElement('div');
    picker.className = 'number-picker';
    NUMBERS_DATA.forEach((item) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `num-pill ${item.num === state.selectedNumber ? 'active' : ''}`;
      pill.textContent = String(item.num);
      pill.addEventListener('click', () => {
        state.selectedNumber = item.num;
        state.countedIndices.clear();
        window.kidsAudio.playPop();
        window.kidsAudio.speak(`Number ${item.num}! Tap each ${item.word === 'One' ? 'picture' : 'one'} to count!`, 100);
        setMascotMessage(`Tap the ${item.num} pictures below to count them together!`);
        renderNumbersMode();
      });
      picker.appendChild(pill);
    });

    const activeData = NUMBERS_DATA.find((d) => d.num === state.selectedNumber) || NUMBERS_DATA[0];
    const board = document.createElement('div');
    board.className = 'counting-board';
    board.innerHTML = `
      <div class="counting-header">
        <span class="big-number">${activeData.num}</span>
        <span class="number-word">${activeData.word}</span>
        <button type="button" class="toy-btn hear-btn" id="count-all-btn">🔊 Count Aloud</button>
      </div>
      <div class="count-items-grid" id="count-items-grid"></div>
      <p style="margin:0; font-weight:700; color:#475569;">Tap each picture to pop and count it!</p>
    `;

    layout.appendChild(picker);
    layout.appendChild(board);
    els.stage.replaceChildren(layout);

    const itemsGrid = document.getElementById('count-items-grid');
    for (let i = 0; i < activeData.num; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `count-item-btn ${state.countedIndices.has(i) ? 'counted' : ''}`;
      btn.innerHTML = `<span>${activeData.emoji}</span>`;
      if (state.countedIndices.has(i)) {
        const order = [...state.countedIndices].indexOf(i) + 1;
        btn.innerHTML += `<span class="count-badge">${order}</span>`;
      }
      btn.addEventListener('click', () => {
        if (!state.countedIndices.has(i)) {
          state.countedIndices.add(i);
          const countNow = state.countedIndices.size;
          window.kidsAudio.playTone(260 + countNow * 45, 0.2, 'triangle');
          window.kidsAudio.speak(String(countNow), 40);
          renderNumbersMode();
          if (countNow === activeData.num) {
            setTimeout(() => {
              window.kidsAudio.playSuccess();
              window.kidsAudio.speak(`Hooray! ${activeData.num}!`, 200);
              setMascotMessage(`Hooray! You counted all ${activeData.num}! ⭐`, true);
              addStars(2, board);
            }, 260);
          }
        } else {
          window.kidsAudio.playPop();
        }
      });
      itemsGrid.appendChild(btn);
    }

    document.getElementById('count-all-btn').addEventListener('click', () => {
      const sequence = Array.from({ length: activeData.num }, (_, i) => i + 1).join(', ');
      window.kidsAudio.playSuccess();
      window.kidsAudio.speak(`${sequence}! ${activeData.word}!`, 180);
      setMascotMessage(`Counting up to ${activeData.num}: ${sequence}!`, true);
    });
  }

  /* ---------- Colors & Shapes Mode ---------- */
  function renderColorsMode() {
    const grid = document.createElement('div');
    grid.className = 'colors-grid';

    COLORS_DATA.forEach((item) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'color-card';
      card.style.setProperty('--card-shadow', item.shadow);
      card.innerHTML = `
        <div class="shape-preview">${renderShapeSvg(item.shape, item.hex)}</div>
        <div class="color-title" style="color:${item.hex}">${item.color}</div>
        <div class="color-sub">${item.shape}</div>
      `;
      card.addEventListener('click', () => {
        card.classList.remove('playing');
        void card.offsetWidth;
        card.classList.add('playing');
        window.kidsAudio.playTone(item.note, 0.35, 'triangle');
        window.kidsAudio.speak(`${item.color} ${item.shape}!`, 120);
        setMascotMessage(`That's a bright ${item.color} ${item.shape}!`, true);

        const rect = card.getBoundingClientRect();
        spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 14, [item.hex, '#ffffff', '#fde047']);
        addStars(1);
      });
      grid.appendChild(card);
    });

    els.stage.replaceChildren(grid);
  }

  /* ---------- Stickers Mode ---------- */
  function renderStickersMode() {
    const wrapper = document.createElement('div');
    const unlockedCount = STICKERS_DATA.filter((s) => state.stars >= s.stars).length;

    const header = document.createElement('div');
    header.className = 'stickers-header';
    header.innerHTML = `
      <h2>🏆 Your Sticker Book (${unlockedCount} / ${STICKERS_DATA.length})</h2>
      <p>Play games and tap cards to earn stars ⭐ and unlock every sticker!</p>
    `;

    const grid = document.createElement('div');
    grid.className = 'stickers-grid';

    STICKERS_DATA.forEach((sticker) => {
      const unlocked = state.stars >= sticker.stars;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `sticker-card ${unlocked ? '' : 'locked'}`;
      card.innerHTML = `
        <span class="sticker-emoji">${sticker.emoji}</span>
        <span class="sticker-name">${sticker.name}</span>
        <span class="sticker-req">${unlocked ? '✨ Unlocked!' : `🔒 Needs ${sticker.stars} ⭐`}</span>
      `;
      card.addEventListener('click', () => {
        if (unlocked) {
          window.kidsAudio.playSuccess();
          window.kidsAudio.speak(`You unlocked the ${sticker.name} sticker!`, 150);
          setMascotMessage(`Yay! Look at your shiny ${sticker.emoji} ${sticker.name}!`, true);
          const rect = card.getBoundingClientRect();
          spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
        } else {
          const needed = sticker.stars - state.stars;
          window.kidsAudio.playPop();
          window.kidsAudio.speak(`Earn ${needed} more stars to unlock ${sticker.name}!`, 100);
          setMascotMessage(`Earn ${needed} more ⭐ to unlock the ${sticker.name}!`);
        }
      });
      grid.appendChild(card);
    });

    wrapper.appendChild(header);
    wrapper.appendChild(grid);
    els.stage.replaceChildren(wrapper);
  }

  /* ---------- Navigation & Rendering ---------- */
  function renderCurrentMode() {
    els.modeTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.mode === state.mode);
    });

    const supportsQuiz = state.mode === 'abc' || state.mode === 'animals';
    els.submodeBar.hidden = !supportsQuiz;
    els.streakBadge.hidden = !(supportsQuiz && state.submode === 'quiz');

    els.subBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.submode === state.submode);
    });

    if (state.mode === 'abc') {
      if (state.submode === 'quiz') {
        startQuizRound();
      } else {
        setMascotMessage('Tap any letter from A to Z to see a surprise!');
        renderAbcExplore();
      }
    } else if (state.mode === 'animals') {
      if (state.submode === 'quiz') {
        startQuizRound();
      } else {
        setMascotMessage('Tap any animal to hear its fun sound!');
        renderAnimalsExplore();
      }
    } else if (state.mode === 'numbers') {
      setMascotMessage('Pick a number and tap the pictures to count!');
      renderNumbersMode();
    } else if (state.mode === 'colors') {
      setMascotMessage('Tap a colorful shape to play music and learn!');
      renderColorsMode();
    } else if (state.mode === 'stickers') {
      setMascotMessage('Collect stars to unlock all your awesome stickers!');
      renderStickersMode();
    }
  }

  /* ---------- Event Wiring ---------- */
  els.modeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      state.mode = tab.dataset.mode;
      window.kidsAudio.playPop();
      renderCurrentMode();
    });
  });

  els.subBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.submode = btn.dataset.submode;
      window.kidsAudio.playPop();
      renderCurrentMode();
    });
  });

  els.starJarBtn.addEventListener('click', () => {
    state.mode = 'stickers';
    window.kidsAudio.playPop();
    renderCurrentMode();
  });

  els.soundToggleBtn.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    window.kidsAudio.setEnabled(state.soundEnabled);
    els.soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
    els.soundIcon.textContent = state.soundEnabled ? '🔊' : '🔇';
    els.soundLabel.textContent = state.soundEnabled ? 'Sound On' : 'Sound Off';
    if (state.soundEnabled) {
      window.kidsAudio.playPop();
      window.kidsAudio.speak('Sound is on!');
    }
  });

  els.mascotBox.addEventListener('click', () => {
    const greetings = [
      "Hoo-hoo! You're doing amazing!",
      'Let’s learn something fun together!',
      'Tap a card to collect shiny stars!',
      'Can you try the Fun Quiz Game too?',
    ];
    const line = greetings[Math.floor(Math.random() * greetings.length)];
    window.kidsAudio.playAnimalSound('owl');
    window.kidsAudio.speak(line, 650);
    setMascotMessage(line, true);
  });

  els.closeSpotlight.addEventListener('click', closeAbcSpotlight);
  els.spotlightModal.addEventListener('click', (e) => {
    if (e.target === els.spotlightModal) closeAbcSpotlight();
  });
  els.prevLetterBtn.addEventListener('click', () => openAbcSpotlight(state.spotlightIndex - 1));
  els.nextLetterBtn.addEventListener('click', () => openAbcSpotlight(state.spotlightIndex + 1));
  els.hearLetterBtn.addEventListener('click', () => {
    const item = ABC_DATA[state.spotlightIndex];
    window.kidsAudio.playPop();
    window.kidsAudio.speak(`${item.letter}! ${item.sentence}`, 100);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.spotlightModal.hidden) {
      closeAbcSpotlight();
      return;
    }
    if (state.mode === 'abc' && state.submode === 'explore' && /^[a-zA-Z]$/.test(e.key)) {
      const upper = e.key.toUpperCase();
      const idx = ABC_DATA.findIndex((d) => d.letter === upper);
      if (idx !== -1) openAbcSpotlight(idx);
    }
  });

  loadProgress();
  renderCurrentMode();
})();
