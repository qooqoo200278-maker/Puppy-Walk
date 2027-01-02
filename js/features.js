// =========================================================================
// V2.50 FEATURES:
// 1. Unified Celebration / Notification Modal Queue
// 2. Streak Shield (連勝保護傘) & Weekend 2x Acorn Bonus
// 3. Daily 3 Mini-Quests & Treasure Chest (1% 8,800 Jackpot「天選之狗」)
// 4. Tiered Dog Intimacy System & Honor Dog Exclusive Badges
// 5. Monthly Walk Recap Card & Story PNG Export
// =========================================================================

let celebrationModalQueue = [];
let activeCelebrationModal = null;
let recapMonthKey = ''; // 'YYYY-MM'

// -------------------------------------------------------------------------
// 1. UNIFIED CELEBRATION / NOTIFICATION MODAL QUEUE
// -------------------------------------------------------------------------
function enqueueCelebrationModal(cfg) {
  if (!cfg) return;
  celebrationModalQueue.push(cfg);
  if (!activeCelebrationModal) {
    showNextCelebrationModal();
  }
}

function showNextCelebrationModal() {
  const modal = document.getElementById('event-badge-modal');
  if (!modal) return;
  if (celebrationModalQueue.length === 0) {
    activeCelebrationModal = null;
    modal.classList.add('hidden');
    return;
  }
  const cfg = celebrationModalQueue.shift();
  activeCelebrationModal = cfg;

  const pillEl = document.getElementById('event-badge-pill');
  const titleEl = document.getElementById('event-badge-title');
  const greetEl = document.getElementById('event-badge-player-greeting');
  const imgWrap = document.getElementById('btn-event-badge-sparkle');
  const imgEl = document.getElementById('event-badge-img');
  const iconEl = document.getElementById('event-badge-emoji');
  const nameEl = document.getElementById('event-badge-name');
  const descEl = document.getElementById('event-badge-desc');
  const claimBtn = document.getElementById('btn-event-badge-claim');
  const viewBtn = document.getElementById('btn-event-badge-view');

  if (pillEl) pillEl.textContent = cfg.pill || '✨ 步步小狗村驚喜 ✨';
  if (titleEl) titleEl.textContent = cfg.title || '🎉 恭喜！';
  if (greetEl) greetEl.textContent = cfg.subtitle || '';
  if (nameEl) nameEl.textContent = cfg.itemTitle || '';
  if (descEl) descEl.textContent = cfg.desc || '';
  if (claimBtn) claimBtn.textContent = cfg.claimLabel || '🎉 太棒了！';

  if (cfg.imageSrc && imgEl && iconEl) {
    imgEl.src = cfg.imageSrc;
    imgEl.alt = cfg.itemTitle || '紀念徽章';
    imgEl.classList.remove('hidden');
    iconEl.classList.add('hidden');
    if (imgWrap) imgWrap.className = 'w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-goldLight via-white to-peachLight/60 border-4 border-gold/60 flex items-center justify-center p-2.5 shadow-lg hover:scale-105 transition active:scale-95 dog-idle';
  } else if (iconEl && imgEl) {
    iconEl.textContent = cfg.emoji || '🎉';
    iconEl.classList.remove('hidden');
    imgEl.classList.add('hidden');
    if (imgWrap) imgWrap.className = 'w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-goldLight via-white to-peachLight/60 border-4 border-gold/60 flex items-center justify-center shadow-lg hover:scale-105 transition active:scale-95 dog-idle';
  }

  if (viewBtn) {
    if (cfg.showBadgeCabinetBtn) {
      viewBtn.classList.remove('hidden');
      viewBtn.textContent = cfg.viewLabel || '🏅 立刻前往徽章櫃欣賞';
    } else {
      viewBtn.classList.add('hidden');
    }
  }

  modal.classList.remove('hidden');
  playTone(cfg.sound || 'fanfare');
  if (cfg.confetti !== false) {
    celebrateConfetti(true);
    if (cfg.extraConfetti) {
      setTimeout(() => celebrateConfetti(true), 400);
      setTimeout(() => celebrateConfetti(true), 850);
    }
  }
}

function closeActiveCelebrationModal(goCollection = false) {
  const cur = activeCelebrationModal;
  playTone((cur && cur.sound) || 'fanfare');
  if (cur && cur.confetti !== false) celebrateConfetti(true);
  if (goCollection) {
    activeTab = 'collection';
    collectionSection = (cur && cur.collectionTarget) || 'badges';
    renderNav();
    renderCollection();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (cur && cur.toastOnClose) {
    showToast(cur.toastOnClose.icon, cur.toastOnClose.title, cur.toastOnClose.sub || '');
  }
  activeCelebrationModal = null;
  showNextCelebrationModal();
}

// -------------------------------------------------------------------------
// 2. WEEKEND 3x, TAIWAN NATIONAL HOLIDAY 8x & STREAK SHIELD (連勝保護傘)
// -------------------------------------------------------------------------
const twHolidayMemoryCache = {};   // { [year]: { 'YYYY-MM-DD': '節日名稱' } }
const twHolidayLoadingYears = {};  // { [year]: Promise }

function parseTaiwanCalendarJson(rawList) {
  const map = {};
  if (!Array.isArray(rawList)) return map;
  for (const item of rawList) {
    if (!item || !item.isHoliday) continue;
    const desc = typeof item.description === 'string' ? item.description.trim() : '';
    // 一般週六週日 description 為空字串；補行上班／調整上班非放假日
    if (!desc || desc.includes('上班')) continue;
    const rawDate = String(item.date || '').replace(/[^0-9]/g, '');
    if (rawDate.length !== 8) continue;
    const iso = `${rawDate.slice(0, 4)}-${rawDate.slice(4, 6)}-${rawDate.slice(6, 8)}`;
    map[iso] = desc;
  }
  return map;
}

function getCachedTaiwanHolidays(year) {
  const yStr = String(year);
  if (twHolidayMemoryCache[yStr]) return twHolidayMemoryCache[yStr];
  try {
    const raw = localStorage.getItem(`puppy_tw_holidays_v1_${yStr}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.holidays && typeof parsed.holidays === 'object') {
        twHolidayMemoryCache[yStr] = parsed.holidays;
        return parsed.holidays;
      }
    }
  } catch (e) {}
  return null;
}

async function loadTaiwanHolidaysForYear(year, forceRefresh = false) {
  const yStr = String(year);
  if (!/^\d{4}$/.test(yStr)) return null;
  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(`puppy_tw_holidays_v1_${yStr}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        const ageMs = Date.now() - Number(parsed.fetchedAt || 0);
        // 30 天內有抓過有效資料就直接使用本機快取（省流量又支援離線）
        if (parsed && parsed.holidays && Object.keys(parsed.holidays).length > 0 && ageMs < 30 * 24 * 60 * 60 * 1000) {
          twHolidayMemoryCache[yStr] = parsed.holidays;
          return parsed.holidays;
        }
      }
    } catch (e) {}
  }
  if (twHolidayLoadingYears[yStr]) return twHolidayLoadingYears[yStr];

  const task = (async () => {
    const urls = [TAIWAN_CALENDAR_CDN_URL(yStr), TAIWAN_CALENDAR_FALLBACK_URL(yStr)];
    for (const url of urls) {
      try {
        const res = await fetch(url, { method: 'GET' });
        if (!res || !res.ok) continue;
        const json = await res.json();
        const holidays = parseTaiwanCalendarJson(json);
        if (Object.keys(holidays).length > 0) {
          twHolidayMemoryCache[yStr] = holidays;
          try {
            localStorage.setItem(`puppy_tw_holidays_v1_${yStr}`, JSON.stringify({
              fetchedAt: Date.now(),
              holidays
            }));
          } catch (e) {}
          // 資料載入完成後即時刷新首頁倍率標籤與今日節日通知
          if (typeof renderHome === 'function') renderHome();
          if (typeof checkBonusDayLoginNotice === 'function') checkBonusDayLoginNotice();
          return holidays;
        }
      } catch (e) {}
    }
    return getCachedTaiwanHolidays(yStr);
  })();

  twHolidayLoadingYears[yStr] = task;
  try {
    return await task;
  } finally {
    delete twHolidayLoadingYears[yStr];
  }
}

function getTaiwanHolidayName(dateStr) {
  if (!dateStr || typeof dateStr !== 'string' || dateStr.length < 10) return '';
  const year = dateStr.slice(0, 4);
  const yearMap = getCachedTaiwanHolidays(year);
  if (yearMap) {
    return yearMap[dateStr] || '';
  }
  // 尚未完成網路同步前（或離線時），先以固定國定假日備援表判斷
  const mmdd = dateStr.slice(5, 10);
  return (typeof TAIWAN_FIXED_HOLIDAYS !== 'undefined' && TAIWAN_FIXED_HOLIDAYS[mmdd]) || '';
}

function isWeekendDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return false;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return false;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const dow = d.getDay(); // 0 = Sun, 6 = Sat
  return dow === 0 || dow === 6;
}

function getStepBonusInfo(dateStr) {
  const holidayName = getTaiwanHolidayName(dateStr);
  if (holidayName) {
    return {
      multiplier: HOLIDAY_COIN_MULTIPLIER,
      type: 'holiday',
      holidayName,
      shortTag: `${holidayName} ${HOLIDAY_COIN_MULTIPLIER} 倍`
    };
  }
  if (isWeekendDate(dateStr)) {
    return {
      multiplier: WEEKEND_COIN_MULTIPLIER,
      type: 'weekend',
      holidayName: '',
      shortTag: `週末 ${WEEKEND_COIN_MULTIPLIER} 倍`
    };
  }
  return {
    multiplier: 1,
    type: 'normal',
    holidayName: '',
    shortTag: ''
  };
}

function getStepCoinMultiplier(dateStr) {
  return getStepBonusInfo(dateStr).multiplier;
}

function checkBonusDayLoginNotice() {
  ensureProfileV4(state);
  const today = getTodayStr();
  const bonus = getStepBonusInfo(today);
  if (bonus.multiplier <= 1) return false;

  const notifKey = `${today}_${bonus.type}`;
  if (state.lastWeekendNotifDate === notifKey) return false;
  // 若今天已經彈過更高等級（例如已彈過 holiday 8 倍），不再重複彈週末 3 倍
  if (state.lastWeekendNotifDate === `${today}_holiday`) return false;

  state.lastWeekendNotifDate = notifKey;
  saveState();

  if (bonus.type === 'holiday') {
    const hName = bonus.holidayName || '國定假日';
    enqueueCelebrationModal({
      pill: '✨ 台灣國定假日超級加碼 ✨',
      title: `🎊 ${hName}快樂・橡果 ${HOLIDAY_COIN_MULTIPLIER} 倍日！`,
      subtitle: `${state.name}，今天散步超級大賺特賺喔！`,
      emoji: '🧧',
      itemTitle: `每 100 步 = +${HOLIDAY_COIN_MULTIPLIER} 🌰（平常 ${HOLIDAY_COIN_MULTIPLIER} 倍！！）`,
      desc: `依據台灣行事曆，今天是「${hName}」！今天紀錄的每 100 步直接狂賺 ${HOLIDAY_COIN_MULTIPLIER} 顆橡果，快趁放假帶小狗出門走走吧～`,
      claimLabel: `🐾 太讚啦！出門狂賺 ${HOLIDAY_COIN_MULTIPLIER} 倍橡果`,
      showBadgeCabinetBtn: false,
      sound: 'fanfare',
      confetti: true,
      extraConfetti: true
    });
    return true;
  }

  const dow = new Date().getDay();
  const dayName = dow === 6 ? '週六' : '週日';
  enqueueCelebrationModal({
    pill: '✨ 週末限定加成活動 ✨',
    title: `🎉 快樂${dayName}・橡果 ${WEEKEND_COIN_MULTIPLIER} 倍日！`,
    subtitle: `${state.name}，今天散步超划算喔！`,
    emoji: '🌰',
    itemTitle: `每 100 步 = +${WEEKEND_COIN_MULTIPLIER} 🌰（平常 ${WEEKEND_COIN_MULTIPLIER} 倍！）`,
    desc: `週末假日帶小狗出門走走，今天紀錄的每 100 步都能獲得 ${WEEKEND_COIN_MULTIPLIER} 倍橡果！快和夥伴一起衝刺週末步數吧～`,
    claimLabel: `🐾 知道啦！出門賺 ${WEEKEND_COIN_MULTIPLIER} 倍橡果`,
    showBadgeCabinetBtn: false,
    sound: 'ach',
    confetti: true
  });
  return true;
}

// 向下相容別名
function checkWeekendLoginNotice() {
  return checkBonusDayLoginNotice();
}

function checkMonthlyStreakShield() {
  ensureProfileV4(state);
  const monthKey = getTodayStr().slice(0, 7); // 'YYYY-MM'
  if (state.lastShieldGrantMonth === monthKey) return false;
  state.lastShieldGrantMonth = monthKey;
  state.streakShields = (state.streakShields || 0) + 1;
  saveState();
  showToast('☂️', `本月免費「連勝保護傘」已送達！`, `目前擁有 ${state.streakShields} 張 · 未達標自動守護連勝`);
  return true;
}

function checkAutoStreakShield() {
  ensureProfileV4(state);
  if ((state.streakShields || 0) <= 0) return false;
  const today = getTodayStr();
  const yesterday = addDaysStr(today, -1);
  const dayBefore = addDaysStr(today, -2);
  const ySteps = Number(state.stepsByDate[yesterday] || 0);
  const yMet = ySteps >= state.dailyGoal || state.protectedDates.includes(yesterday);
  if (yMet) return false;
  const dbSteps = Number(state.stepsByDate[dayBefore] || 0);
  const hadActiveStreak = dbSteps >= state.dailyGoal || state.protectedDates.includes(dayBefore);
  if (!hadActiveStreak) return false;

  // Automatically protect yesterday so streak does not break!
  // If user later backfills yesterday >= dailyGoal, shield is automatically refunded.
  state.streakShields -= 1;
  state.protectedDates.push(yesterday);
  saveState();
  showToast('☂️', `連勝保護傘發動！已守護 ${yesterday.slice(5)}`, '若稍後補登達標，保護傘會自動退還喔！');
  return true;
}

function refundStreakShieldIfMet(dateStr) {
  ensureProfileV4(state);
  const idx = state.protectedDates.indexOf(dateStr);
  if (idx !== -1 && Number(state.stepsByDate[dateStr] || 0) >= state.dailyGoal) {
    state.protectedDates.splice(idx, 1);
    state.streakShields = (state.streakShields || 0) + 1;
    showToast('☂️', `${dateStr.slice(5)} 已補登達標，自動退還 1 張保護傘！`, `目前擁有 ${state.streakShields} 張`);
    return true;
  }
  return false;
}

function buyStreakShield() {
  ensureProfileV4(state);
  if (state.coins < STREAK_SHIELD_PRICE) {
    showToast('🌰', '橡果還不夠喔', `連勝保護傘需要 ${STREAK_SHIELD_PRICE} 🌰，還差 ${(STREAK_SHIELD_PRICE - state.coins).toLocaleString()} 顆`);
    return;
  }
  state.coins -= STREAK_SHIELD_PRICE;
  state.streakShields = (state.streakShields || 0) + 1;
  playTone('coin');
  celebrateConfetti(false);
  showToast('☂️', '已購買 1 張連勝保護傘！', `目前擁有 ${state.streakShields} 張`);
  saveState();
  renderAll();
}

function renderShopShieldCard() {
  const box = document.getElementById('shop-shield-card');
  if (!box) return;
  const count = state.streakShields || 0;
  const canAfford = state.coins >= STREAK_SHIELD_PRICE;
  box.innerHTML = `
    <div class="bg-gradient-to-r from-[#EEF7FC] via-white to-[#FFF9EB] rounded-3xl p-4 shadow-card border-2 border-skySoft flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-12 h-12 rounded-2xl bg-skySoft/80 border border-[#B8DCF0] flex items-center justify-center text-2xl shrink-0">☂️</div>
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            <span class="text-sm font-black text-cocoa">連勝保護傘</span>
            <span class="text-[10px] font-extrabold bg-skySoft text-[#316883] px-2 py-0.5 rounded-full">擁有 ${count} 張</span>
          </div>
          <p class="text-[11px] font-bold text-cocoaSoft mt-0.5 leading-snug">每月 1 日免費送 1 張；不小心中斷達標時自動發動守護火焰（補登達標即自動退還）。</p>
        </div>
      </div>
      <button id="btn-buy-streak-shield" type="button" ${!canAfford ? 'disabled' : ''} class="shrink-0 w-full sm:w-auto px-4 py-2 rounded-2xl text-xs font-black transition ${
        canAfford ? 'press-btn-gold bg-gold text-cocoa shadow-btnGold hover:brightness-95' : 'bg-creamDark text-cocoaSoft/60 cursor-not-allowed'
      }">
        🌰 ${STREAK_SHIELD_PRICE} 購買
      </button>
    </div>`;
  const btn = document.getElementById('btn-buy-streak-shield');
  if (btn) btn.addEventListener('click', buyStreakShield);
}

// -------------------------------------------------------------------------
// 3. DAILY 3 MINI-QUESTS & TREASURE CHEST (1% 8,800 JACKPOT「天選之狗」)
// -------------------------------------------------------------------------
function seededHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0);
}

function getDailyQuestsForDate(dateStr = getTodayStr(), profileId = rootStore.activeProfileId) {
  const easyPool = DAILY_QUEST_POOL.filter(q => q.tier === 'easy');
  const medPool = DAILY_QUEST_POOL.filter(q => q.tier === 'medium');
  const goalPool = DAILY_QUEST_POOL.filter(q => q.tier === 'goal');
  const seedBase = `${dateStr}_${profileId}`;
  const pick = (arr, salt) => arr[seededHash(`${seedBase}_${salt}`) % arr.length];
  const picks = [];
  if (easyPool.length) picks.push(pick(easyPool, 'e'));
  if (medPool.length) picks.push(pick(medPool, 'm'));
  if (goalPool.length) picks.push(pick(goalPool, 'g'));
  return picks;
}

function getDailyQuestMetricValue(metric) {
  const today = getTodayStr();
  const todaySteps = Number((state.stepsByDate && state.stepsByDate[today]) || 0);
  if (metric === 'todaySteps') return todaySteps;
  if (metric === 'todayCheersSent') return typeof getCheerSendCountToday === 'function' ? getCheerSendCountToday() : 0;
  if (metric === 'todayPets') return state.petDate === today ? (state.petCountToday || 0) : 0;
  if (metric === 'todayGoalHit') return todaySteps >= state.dailyGoal ? 1 : 0;
  return 0;
}

function rollDailyChestReward(randVal = Math.random()) {
  let acc = 0;
  for (const tier of DAILY_CHEST_REWARDS) {
    acc += tier.prob;
    if (randVal < acc) return tier;
  }
  return DAILY_CHEST_REWARDS[DAILY_CHEST_REWARDS.length - 1];
}

function renderDailyQuests() {
  const box = document.getElementById('daily-quests-list');
  if (!box) return;
  const today = getTodayStr();
  const quests = getDailyQuestsForDate(today, rootStore.activeProfileId);
  const claimedIds = (state.dailyQuestsClaimed && state.dailyQuestsClaimed[today]) || [];
  const badgeEl = document.getElementById('daily-quests-badge');
  if (badgeEl) {
    badgeEl.textContent = claimedIds.length >= quests.length
      ? '今日全部完成 ✅'
      : `已完成 ${claimedIds.length}/${quests.length}`;
  }

  box.innerHTML = quests.map(q => {
    const cur = getDailyQuestMetricValue(q.metric);
    const done = cur >= q.target;
    const claimed = claimedIds.includes(q.id);
    const pct = Math.min(100, Math.round((cur / Math.max(1, q.target)) * 100));
    const progTxt = q.metric === 'todayGoalHit'
      ? (done ? '已達標' : '尚未達標')
      : `${Math.min(cur, q.target).toLocaleString()} / ${q.target.toLocaleString()}`;
    return `
      <div class="rounded-2xl p-3 border-2 flex items-center justify-between gap-3 transition ${
        claimed
          ? 'bg-sageLight/45 border-sage/40'
          : (done ? 'bg-goldLight/80 border-gold shadow-sm' : 'bg-cream/80 border-[#EFE3D3]')
      }">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <div class="w-9 h-9 rounded-xl bg-white border border-[#E8D8C6] flex items-center justify-center text-lg shrink-0">${q.icon}</div>
          <div class="min-w-0 flex-1">
            <div class="text-xs font-black text-cocoa truncate">${q.title}</div>
            <div class="text-[10px] font-bold text-cocoaSoft truncate">${q.desc}</div>
            <div class="flex items-center gap-2 mt-1">
              <div class="flex-1 h-1.5 bg-creamDark rounded-full overflow-hidden">
                <div class="h-full ${done ? 'bg-gold' : 'bg-sage'} transition-all duration-500" style="width:${pct}%"></div>
              </div>
              <span class="text-[10px] font-extrabold text-cocoaSoft shrink-0">${progTxt}</span>
            </div>
          </div>
        </div>
        <div class="shrink-0">
          ${claimed
            ? `<span class="text-[11px] font-extrabold text-sageDark bg-white px-2.5 py-1.5 rounded-xl border border-sage/30">✅ 已開箱</span>`
            : (done
                ? `<button type="button" data-claim-quest="${q.id}" class="press-btn-gold bg-gold hover:brightness-95 text-cocoa font-black text-xs px-3 py-2 rounded-xl shadow-btnGold transition">🎁 開寶箱</button>`
                : `<span class="text-[10px] font-extrabold text-cocoaSoft bg-white/80 px-2.5 py-1.5 rounded-xl border border-[#EAE0D2]">進行中</span>`
              )
          }
        </div>
      </div>`;
  }).join('');

  box.querySelectorAll('[data-claim-quest]').forEach(btn => {
    btn.addEventListener('click', () => claimDailyQuestChest(btn.dataset.claimQuest));
  });
}

function claimDailyQuestChest(questId, forcedRoll = null) {
  ensureProfileV4(state);
  const today = getTodayStr();
  const quests = getDailyQuestsForDate(today, rootStore.activeProfileId);
  const quest = quests.find(q => q.id === questId);
  if (!quest) return;
  if (!state.dailyQuestsClaimed[today]) state.dailyQuestsClaimed[today] = [];
  if (state.dailyQuestsClaimed[today].includes(questId)) return;
  if (getDailyQuestMetricValue(quest.metric) < quest.target) return;

  state.dailyQuestsClaimed[today].push(questId);
  state.dailyQuestsCompleted = (state.dailyQuestsCompleted || 0) + 1;

  // Prune old dailyQuestsClaimed keys (> 14 days) to keep localStorage lean
  const keys = Object.keys(state.dailyQuestsClaimed).sort();
  if (keys.length > 14) {
    keys.slice(0, keys.length - 14).forEach(k => delete state.dailyQuestsClaimed[k]);
  }

  const roll = forcedRoll !== null ? forcedRoll : Math.random();
  const rewardTier = rollDailyChestReward(roll);
  state.coins += rewardTier.coins;

  if (rewardTier.tier === 'jackpot') {
    state.jackpotWins = (state.jackpotWins || 0) + 1;
    const badgeId = 'badge_chosen_dog';
    if (!state.ownedBadges.includes(badgeId)) {
      state.ownedBadges.push(badgeId);
    }
    checkNewAchievements();
    saveState();
    renderAll();
    enqueueCelebrationModal({
      pill: '🌟 1% 傳說奇蹟降臨 🌟',
      title: '👑 天選之狗誕生！！',
      subtitle: `${state.name} 抽中了 1% 傳說寶箱大獎！`,
      imageSrc: BADGE_IMGS[badgeId],
      itemTitle: `🎉 獲得 +${rewardTier.coins.toLocaleString()} 🌰 ＆「天選之狗・奇蹟徽章」`,
      desc: '萬中選一的超級幸運兒！8,800 顆橡果已入袋，並永久解鎖「天選之狗」限定徽章與專屬成就（記得去成就館再領 +1,000 🌰）！',
      claimLabel: '👑 太神啦！開心收下 8,800 🌰',
      showBadgeCabinetBtn: true,
      sound: 'fanfare',
      confetti: true,
      extraConfetti: true
    });
    return rewardTier;
  }

  if (rewardTier.tier === 'super' || rewardTier.tier === 'great') {
    playTone('ach');
    celebrateConfetti(true);
  } else {
    playTone('coin');
    celebrateConfetti(false);
  }
  showToast(rewardTier.icon, `${rewardTier.label}！+${rewardTier.coins.toLocaleString()} 🌰`, `完成「${quest.title}」獲得寶箱獎勵`);
  checkNewAchievements();
  saveState();
  renderAll();
  return rewardTier;
}

// -------------------------------------------------------------------------
// 4. TIERED DOG INTIMACY SYSTEM, MAX NOTIFICATIONS & WALK RELAY QUEUE
// -------------------------------------------------------------------------
const MAX_WALK_QUEUE = 3;
const ORDER_CIRCLES = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
function formatQueueOrder(idx) {
  return ORDER_CIRCLES[idx] || `#${idx + 1}`;
}

function isDogOwned(skinId, prof = state) {
  const item = SHOP_ITEMS.find(i => i.id === skinId);
  if (!item) return false;
  return item.price === 0 || (Array.isArray(prof.ownedItems) && prof.ownedItems.includes(skinId));
}

function getDogIntimacyTarget(skinId) {
  if (typeof DOG_INTIMACY_OVERRIDES !== 'undefined' && DOG_INTIMACY_OVERRIDES[skinId]) {
    return DOG_INTIMACY_OVERRIDES[skinId];
  }
  const item = SHOP_ITEMS.find(i => i.id === skinId);
  const badge = (item && item.badge) || 'free';
  return (DOG_INTIMACY_TIERS && DOG_INTIMACY_TIERS[badge]) || 20000;
}

function getDogIntimacyInfo(skinId, prof = state) {
  const target = getDogIntimacyTarget(skinId);
  const steps = Number((prof.dogSteps && prof.dogSteps[skinId]) || 0);
  const pct = Math.min(100, Math.round((steps / target) * 100));
  const maxed = steps >= target || (Array.isArray(prof.maxedDogs) && prof.maxedDogs.includes(skinId));
  let level = 1;
  if (maxed) level = 5;
  else if (pct >= 75) level = 4;
  else if (pct >= 50) level = 3;
  else if (pct >= 25) level = 2;
  return { steps, target, pct, maxed, level };
}

function getCleanWalkQueue(prof = state) {
  const raw = Array.isArray(prof.walkQueue) ? prof.walkQueue : [];
  const seen = new Set();
  const clean = [];
  for (const id of raw) {
    if (!id || seen.has(id)) continue;
    if (!isDogOwned(id, prof)) continue;
    if (getDogIntimacyInfo(id, prof).maxed) continue;
    seen.add(id);
    clean.push(id);
    if (clean.length >= MAX_WALK_QUEUE) break;
  }
  if (prof === state) {
    state.walkQueue = clean;
  }
  return clean;
}

function toggleWalkQueueDog(skinId) {
  ensureProfileV4(state);
  const item = SHOP_ITEMS.find(i => i.id === skinId);
  if (!item || !isDogOwned(skinId)) return;
  const info = getDogIntimacyInfo(skinId);
  if (info.maxed) {
    showToast('💖', `「${item.breed}」親密度已經滿級囉！`, '可以挑選其他還沒滿級的狗狗加入接力');
    return;
  }
  const queue = getCleanWalkQueue(state);
  const existingIdx = queue.indexOf(skinId);
  if (existingIdx >= 0) {
    queue.splice(existingIdx, 1);
    state.walkQueue = queue;
    playTone('step');
    showToast('🐾', `已將「${item.breed}」移出接力名單`);
  } else {
    if (queue.length >= MAX_WALK_QUEUE) {
      playTone('step');
      showToast('🐾', `散步接力名單最多選 ${MAX_WALK_QUEUE} 隻喔！`, '請先取消其中一隻，再加入新的小狗');
      return;
    }
    const wasEmpty = queue.length === 0;
    queue.push(skinId);
    state.walkQueue = queue;
    playTone('pet');
    const curActiveInfo = getDogIntimacyInfo(getActiveSkinId());
    if (wasEmpty && (curActiveInfo.maxed || getActiveSkinId() !== skinId)) {
      state.equippedSkin = skinId;
      showToast('🐾', `已開啟散步接力！第 ① 棒：${item.breed}`, '已自動換上陪走，滿級後步數會自動轉給下一棒！');
    } else {
      showToast('🐾', `已加入接力第 ${formatQueueOrder(queue.length - 1)} 棒：${item.breed}`, '前一隻滿級後，多出的步數會自動接力不浪費！');
    }
  }
  saveState();
  renderAll();
}

function moveWalkQueueDog(skinId, dir) {
  ensureProfileV4(state);
  const queue = getCleanWalkQueue(state);
  const idx = queue.indexOf(skinId);
  if (idx < 0) return;
  const nextIdx = idx + dir;
  if (nextIdx < 0 || nextIdx >= queue.length) return;
  const [moved] = queue.splice(idx, 1);
  queue.splice(nextIdx, 0, moved);
  state.walkQueue = queue;
  if (nextIdx === 0) {
    state.equippedSkin = moved;
  }
  playTone('step');
  saveState();
  renderAll();
}

function clearWalkQueue() {
  ensureProfileV4(state);
  if (!state.walkQueue || state.walkQueue.length === 0) return;
  state.walkQueue = [];
  playTone('step');
  showToast('🐾', '已清空散步接力名單', '恢復由目前陪伴的小狗累積親密度');
  saveState();
  renderAll();
}

function sendIntimacyBrowserNotif(title, body) {
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  } catch (e) {}
}

function addDogIntimacySteps(skinId, deltaSteps) {
  if (!skinId || deltaSteps <= 0) return false;
  ensureProfileV4(state);
  const queue = getCleanWalkQueue(state);
  const hadQueueBefore = queue.length > 0;

  let curId = skinId;
  let remaining = deltaSteps;
  let autoSwitchedFromMaxed = null;
  const maxedEvents = [];

  // If currently equipped dog is already maxed and relay queue has unmaxed dogs, hand off immediately!
  if (getDogIntimacyInfo(curId).maxed && queue.length > 0) {
    curId = queue[0];
    state.equippedSkin = curId;
    autoSwitchedFromMaxed = curId;
  }

  let guard = 0;
  while (remaining > 0 && curId && guard < 120) {
    guard++;
    const prevSteps = Number(state.dogSteps[curId] || 0);
    const target = getDogIntimacyTarget(curId);
    const alreadyMaxed = prevSteps >= target || state.maxedDogs.includes(curId);

    if (alreadyMaxed) {
      state.dogSteps[curId] = prevSteps + remaining;
      remaining = 0;
      break;
    }

    const needed = Math.max(0, target - prevSteps);
    if (remaining < needed) {
      state.dogSteps[curId] = prevSteps + remaining;
      remaining = 0;
      break;
    }

    // Reached MAX! Check if there is a next unmaxed dog waiting in the relay queue
    const idxInQueue = queue.indexOf(curId);
    if (idxInQueue >= 0) queue.splice(idxInQueue, 1);
    const nextQueuedId = queue.find(id => id !== curId && !getDogIntimacyInfo(id).maxed) || null;
    const overflow = remaining - needed;

    if (nextQueuedId && overflow > 0) {
      state.dogSteps[curId] = target;
      remaining = overflow;
    } else {
      state.dogSteps[curId] = prevSteps + remaining;
      remaining = 0;
    }

    if (!state.maxedDogs.includes(curId)) {
      state.maxedDogs.push(curId);
    }

    let honorBadgeId = null;
    if (typeof HONOR_DOG_BADGE_MAP !== 'undefined' && HONOR_DOG_BADGE_MAP[curId]) {
      honorBadgeId = HONOR_DOG_BADGE_MAP[curId];
      if (!state.ownedBadges.includes(honorBadgeId)) {
        state.ownedBadges.push(honorBadgeId);
      }
    }

    if (nextQueuedId) {
      state.equippedSkin = nextQueuedId;
    }

    maxedEvents.push({
      id: curId,
      target,
      honorBadgeId,
      nextId: nextQueuedId,
      overflowSteps: nextQueuedId ? overflow : 0,
      queueFinished: hadQueueBefore && !nextQueuedId
    });

    if (nextQueuedId) {
      curId = nextQueuedId;
    } else {
      break;
    }
  }

  state.walkQueue = getCleanWalkQueue(state);

  if (autoSwitchedFromMaxed && maxedEvents.length === 0) {
    const nextItem = SHOP_ITEMS.find(i => i.id === autoSwitchedFromMaxed);
    showToast('🐾', `散步接力已切換至「${nextItem ? nextItem.breed : autoSwitchedFromMaxed}」`, `本次 +${deltaSteps.toLocaleString()} 步全部計入新夥伴！`);
  }

  for (const ev of maxedEvents) {
    const dogItem = SHOP_ITEMS.find(i => i.id === ev.id);
    const dogName = dogItem ? dogItem.name : ev.id;
    const nextItem = ev.nextId ? SHOP_ITEMS.find(i => i.id === ev.nextId) : null;
    const nextName = nextItem ? nextItem.breed : '';

    let relayNote = '';
    if (ev.nextId) {
      relayNote = ev.overflowSteps > 0
        ? ` 🐾 散步接力已啟動：溢出的 ${ev.overflowSteps.toLocaleString()} 步自動轉給下一棒「${nextName}」，首頁已換上「${nextName}」陪走，完全不浪費！`
        : ` 🐾 散步接力已自動換上「${nextName}」接續陪你散步！`;
    } else if (ev.queueFinished) {
      relayNote = ' 🎉 散步接力名單中的寶貝都已經滿級囉！快去「💖 收藏」勾選下一批新夥伴吧！';
    } else {
      relayNote = ' 記得去「💖 收藏」換下一隻小狗，或勾選「🐾 散步接力名單」讓之後多出的步數自動接力不浪費！';
    }

    if (ev.honorBadgeId) {
      const badgeObj = BADGE_ITEMS.find(b => b.id === ev.honorBadgeId);
      sendIntimacyBrowserNotif(`💖 ${dogName} 親密度滿級 MAX！`, `已解鎖專屬榮譽紀念徽章！${ev.nextId ? `已接力換上 ${nextName}。` : ''}`);
      enqueueCelebrationModal({
        pill: '💖 榮譽小寶貝・親密度 MAX 💖',
        title: `✨ ${dogName} 成為永遠的小寶貝！`,
        subtitle: `累積陪伴走滿 ${ev.target.toLocaleString()} 步！`,
        imageSrc: BADGE_IMGS[ev.honorBadgeId],
        itemTitle: `🏅 解鎖專屬徽章「${badgeObj ? badgeObj.name : dogName}」`,
        desc: `謝謝你一路牽著 ${dogName} 走過 ${ev.target.toLocaleString()} 步！已解鎖專屬榮譽紀念徽章與成就（記得到成就館領取 +1,500 🌰 獎勵）！${relayNote}`,
        claimLabel: '💖 開心收下專屬徽章',
        viewLabel: '🏅 立刻前往徽章櫃欣賞',
        collectionTarget: 'badges',
        showBadgeCabinetBtn: true,
        sound: 'fanfare',
        confetti: true,
        extraConfetti: true
      });
    } else {
      sendIntimacyBrowserNotif(`💖 ${dogName} 親密度滿級 MAX！`, `累積陪伴走滿 ${ev.target.toLocaleString()} 步！${ev.nextId ? `已自動接力給 ${nextName}。` : '快去換下一隻狗狗吧！'}`);
      enqueueCelebrationModal({
        pill: '💖 親密度達成 MAX 💖',
        title: `🎉 與「${dogItem ? dogItem.breed : dogName}」成為摯友！`,
        subtitle: `累積陪伴走滿 ${ev.target.toLocaleString()} 步！`,
        imageSrc: SKIN_IMGS[ev.id],
        itemTitle: `💖 ${dogName}・親密度滿級 MAX`,
        desc: `太棒了！你已經和 ${dogName} 成為最親密的散步摯友！${relayNote}`,
        claimLabel: ev.nextId ? `🐾 繼續牽著 ${nextName} 散步` : '💖 太棒了！',
        viewLabel: ev.nextId ? '🐾 查看 / 調整接力名單' : '💖 去收藏換下一隻 / 設接力',
        collectionTarget: 'dogs',
        showBadgeCabinetBtn: true,
        sound: 'ach',
        confetti: true,
        extraConfetti: false
      });
    }
  }

  return maxedEvents.length > 0;
}

function renderWalkQueuePanel() {
  const panel = document.getElementById('walk-queue-panel');
  if (!panel) return;
  const queue = getCleanWalkQueue(state);
  const activeId = getActiveSkinId();

  panel.classList.remove('hidden');
  panel.innerHTML = `
    <div class="bg-white rounded-3xl p-4 shadow-card border-2 border-peach/45 space-y-2.5">
      <div class="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <div class="flex items-center gap-1.5">
            <h3 class="text-sm font-black text-cocoa">🐾 散步接力名單（最多 3 隻）</h3>
            <span class="text-[10px] font-black bg-peachLight text-berry px-2 py-0.5 rounded-full">${queue.length} / ${MAX_WALK_QUEUE} 隻</span>
          </div>
          <p class="text-[11px] font-bold text-cocoaSoft mt-0.5">最多勾選 3 隻未滿級的狗狗：前一位滿級時，多出來的步數會自動轉給下一位，完全不浪費！</p>
        </div>
        ${queue.length > 0 ? `<button id="btn-clear-walk-queue" type="button" class="text-[11px] font-extrabold text-cocoaSoft hover:text-berry bg-cream hover:bg-peachLight/60 px-2.5 py-1 rounded-xl border border-[#E7DAC9] transition shrink-0">清空名單</button>` : ''}
      </div>
      ${
        queue.length === 0
          ? `<div class="bg-cream/90 border border-dashed border-[#DFCBB2] rounded-2xl px-3 py-2.5 text-[11px] font-bold text-cocoaSoft text-center">
              尚未設定接力名單 — 在下方狗狗卡片點「<strong>＋ 加入接力</strong>」即可依序排隊（例如 ① → ② → ③）！
            </div>`
          : `<div class="flex items-center gap-1.5 flex-wrap">
              ${queue.map((id, idx) => {
                const it = SHOP_ITEMS.find(s => s.id === id);
                const isWalkingNow = id === activeId;
                return `
                  <div class="inline-flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-2xl border ${isWalkingNow ? 'bg-peachLight/80 border-berry/50' : 'bg-cream border-[#E7DAC9]'}">
                    <span class="text-[11px] font-black ${isWalkingNow ? 'text-berry' : 'text-royal'}">${formatQueueOrder(idx)}</span>
                    <img src="${SKIN_IMGS[id]}" alt="${it ? it.breed : id}" class="w-6 h-6 object-contain rounded-lg bg-white p-0.5 border border-[#EFE3D3]" />
                    <span class="text-[11px] font-black text-cocoa">${it ? it.breed : id}</span>
                    ${idx > 0 ? `<button type="button" data-queue-up="${id}" title="往前移一位" class="text-[10px] font-black text-royal hover:bg-white rounded-full w-4 h-4 flex items-center justify-center">↑</button>` : ''}
                    <button type="button" data-queue-remove="${id}" title="移出名單" class="text-[10px] font-black text-cocoaSoft hover:text-berry hover:bg-white rounded-full w-4 h-4 flex items-center justify-center">✕</button>
                  </div>
                  ${idx < queue.length - 1 ? `<span class="text-xs font-black text-cocoaSoft/60">→</span>` : ''}
                `;
              }).join('')}
            </div>`
      }
    </div>`;

  const clearBtn = panel.querySelector('#btn-clear-walk-queue');
  if (clearBtn) clearBtn.addEventListener('click', clearWalkQueue);
  panel.querySelectorAll('[data-queue-up]').forEach(btn => {
    btn.addEventListener('click', () => moveWalkQueueDog(btn.dataset.queueUp, -1));
  });
  panel.querySelectorAll('[data-queue-remove]').forEach(btn => {
    btn.addEventListener('click', () => toggleWalkQueueDog(btn.dataset.queueRemove));
  });
}

function renderHomeIntimacyBar() {
  const box = document.getElementById('home-intimacy-bar');
  if (!box) return;
  const skinId = getActiveSkinId();
  const dogItem = SHOP_ITEMS.find(i => i.id === skinId);
  const info = getDogIntimacyInfo(skinId);
  const hearts = info.maxed ? '💖💖💖💖💖' : ('💖'.repeat(info.level) + '🤍'.repeat(5 - info.level));
  const queue = getCleanWalkQueue(state);
  const nextQueuedIds = queue.filter(id => id !== skinId);
  const hasOtherUnmaxed = SHOP_ITEMS.some(it => it.id !== skinId && isDogOwned(it.id) && !getDogIntimacyInfo(it.id).maxed);

  let footerNoticeHtml = '';
  if (nextQueuedIds.length > 0) {
    const nextItem = SHOP_ITEMS.find(i => i.id === nextQueuedIds[0]);
    const moreTxt = nextQueuedIds.length > 1 ? ` 等 ${nextQueuedIds.length} 隻排隊` : '';
    footerNoticeHtml = `
      <div class="flex items-center justify-between gap-2 pt-1 text-[10px] font-extrabold text-royal">
        <span class="truncate">🐾 接力中：滿級後自動換 <strong>${nextItem ? nextItem.breed : nextQueuedIds[0]}</strong>${moreTxt}</span>
        <button type="button" id="btn-home-manage-queue" class="shrink-0 bg-royalLight text-royal px-2 py-0.5 rounded-full hover:brightness-95 transition">管理接力</button>
      </div>`;
  } else if (info.maxed && hasOtherUnmaxed) {
    footerNoticeHtml = `
      <div class="flex items-center justify-between gap-2 pt-1 text-[10px] font-extrabold text-berry">
        <span class="truncate">💖 親密度已滿！換隻狗狗或設接力不浪費步數</span>
        <button type="button" id="btn-home-manage-queue" class="shrink-0 bg-peachLight text-berry border border-peach/60 px-2 py-0.5 rounded-full hover:brightness-95 transition">去換狗 →</button>
      </div>`;
  }

  box.innerHTML = `
    <div class="px-4 sm:px-5 pb-3 pt-1.5 bg-white border-t border-[#F4EAE0] flex items-center justify-between gap-3">
      <div class="min-w-0 flex-1 space-y-1">
        <div class="flex items-center justify-between gap-2 text-[11px] font-extrabold">
          <span class="text-cocoa truncate">${hearts} ${dogItem ? dogItem.breed : '小狗'}親密度 ${info.maxed ? '<span class="text-berry">MAX</span>' : `Lv.${info.level}`}</span>
          <span class="text-cocoaSoft shrink-0">${info.maxed ? `已滿級 (${info.steps.toLocaleString()} 步)` : `${info.steps.toLocaleString()} / ${info.target.toLocaleString()} 步`}</span>
        </div>
        <div class="h-2 bg-creamDark rounded-full overflow-hidden">
          <div class="h-full ${info.maxed ? 'bg-gradient-to-r from-peach via-berry to-gold' : 'bg-gradient-to-r from-peach to-berry'} transition-all duration-500" style="width:${info.pct}%"></div>
        </div>
        ${footerNoticeHtml}
      </div>
    </div>`;

  const manageBtn = box.querySelector('#btn-home-manage-queue');
  if (manageBtn) {
    manageBtn.addEventListener('click', () => {
      activeTab = 'collection';
      collectionSection = 'dogs';
      renderNav();
      renderCollection();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// -------------------------------------------------------------------------
// 5. MONTHLY WALK RECAP CARD & STORY PNG EXPORT
// -------------------------------------------------------------------------
function getTaiwanDistanceComparison(km) {
  if (km >= 1000) return `相當於徒步環台灣 ${(km / 1000).toFixed(1)} 圈 🇹🇼`;
  if (km >= 350) return '相當於從台北 101 一路走到高雄 85 大樓 🚄';
  if (km >= 240) return '相當於從台北走到嘉義阿里山腳下 ⛰️';
  if (km >= 165) return '相當於從台北走到台中逢甲夜市 🧋';
  if (km >= 75) return '相當於從台北走到新竹吹海風 💨';
  if (km >= 35) return '相當於從台北走到桃園中壢散步 🌳';
  if (km >= 10) return '相當於繞大安森林公園跑了快 5 圈 🌿';
  return '正從小狗窩踏出本月的第一段散步旅程 🐾';
}

function getMonthlyTitle(totalSteps) {
  if (totalSteps >= 350000) return '👑 傳奇萬步王者';
  if (totalSteps >= 250000) return '🏆 黃金環島健走王';
  if (totalSteps >= 180000) return '🌟 元氣散步達人';
  if (totalSteps >= 100000) return '🌿 草地探險家';
  if (totalSteps >= 40000) return '🐾 快樂散步夥伴';
  return '🌱 散步萌新出發中';
}

function getMonthlyRecapStats(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  let totalSteps = 0, activeDays = 0, goalDays = 0, bestSteps = 0, bestDate = '';
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const v = Number((state.stepsByDate && state.stepsByDate[key]) || 0);
    if (v > 0) {
      totalSteps += v;
      activeDays++;
      if (v >= state.dailyGoal) goalDays++;
      if (v > bestSteps) { bestSteps = v; bestDate = key; }
    }
  }
  const km = totalSteps * STEP_TO_KM;
  const kcal = Math.round(totalSteps * STEP_TO_KCAL);
  const bobaCups = (kcal / 500).toFixed(1);
  const avgSteps = activeDays > 0 ? Math.round(totalSteps / activeDays) : 0;
  return {
    monthKey, year: y, month: m, daysInMonth,
    totalSteps, activeDays, goalDays, bestSteps, bestDate,
    km, kcal, bobaCups, avgSteps,
    comparison: getTaiwanDistanceComparison(km),
    title: getMonthlyTitle(totalSteps)
  };
}

function shiftRecapMonth(delta) {
  if (!recapMonthKey) recapMonthKey = getTodayStr().slice(0, 7);
  const [y, m] = recapMonthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  const curMonth = getTodayStr().slice(0, 7);
  const nextKey = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
  if (nextKey > curMonth) return;
  recapMonthKey = nextKey;
  renderMonthlyRecap();
}

function renderMonthlyRecap() {
  const box = document.getElementById('monthly-recap-card');
  if (!box) return;
  const curMonth = getTodayStr().slice(0, 7);
  if (!recapMonthKey) recapMonthKey = curMonth;
  const st = getMonthlyRecapStats(recapMonthKey);
  const isCurrentMonth = recapMonthKey >= curMonth;

  box.innerHTML = `
    <div class="bg-gradient-to-br from-[#FFF9EB] via-white to-[#FDECE5]/50 rounded-3xl p-4 sm:p-5 shadow-card border-2 border-gold/50 space-y-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 class="text-sm sm:text-base font-black text-cocoa">🗓️ 每月散步回顧小卡</h3>
          <p class="text-[11px] font-bold text-cocoaSoft mt-0.5">${st.title}</p>
        </div>
        <div class="flex items-center gap-1.5 bg-white border border-[#E6D7C3] rounded-full px-2 py-1">
          <button id="btn-recap-prev" type="button" class="w-6 h-6 rounded-full hover:bg-creamDark text-xs font-black text-cocoa">◀</button>
          <span class="text-xs font-black text-cocoa px-1">${st.year} 年 ${st.month} 月</span>
          <button id="btn-recap-next" type="button" ${isCurrentMonth ? 'disabled' : ''} class="w-6 h-6 rounded-full text-xs font-black ${isCurrentMonth ? 'text-cocoaSoft/30 cursor-not-allowed' : 'hover:bg-creamDark text-cocoa'}">▶</button>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <div class="bg-white/90 rounded-2xl p-2.5 border border-[#EFE3D3]">
          <div class="text-[10px] font-bold text-cocoaSoft">本月總步數</div>
          <div class="text-sm sm:text-base font-black text-cocoa mt-0.5">${st.totalSteps.toLocaleString()}</div>
        </div>
        <div class="bg-white/90 rounded-2xl p-2.5 border border-[#EFE3D3]">
          <div class="text-[10px] font-bold text-cocoaSoft">累積距離</div>
          <div class="text-sm sm:text-base font-black text-sageDark mt-0.5">${st.km.toFixed(1)} km</div>
        </div>
        <div class="bg-white/90 rounded-2xl p-2.5 border border-[#EFE3D3]">
          <div class="text-[10px] font-bold text-cocoaSoft">達標天數</div>
          <div class="text-sm sm:text-base font-black text-berry mt-0.5">${st.goalDays} / ${st.daysInMonth} 天</div>
        </div>
        <div class="bg-white/90 rounded-2xl p-2.5 border border-[#EFE3D3]">
          <div class="text-[10px] font-bold text-cocoaSoft">消耗熱量</div>
          <div class="text-sm sm:text-base font-black text-[#9E6E0C] mt-0.5">🧋 ${st.bobaCups} 杯</div>
        </div>
      </div>

      <div class="bg-cream/90 rounded-2xl p-3 border border-[#EFE3D3] space-y-1 text-xs font-bold text-cocoa">
        <div>📍 ${st.comparison}</div>
        <div class="text-[11px] text-cocoaSoft">
          ${st.bestSteps > 0 ? `🔥 本月最猛單日：<strong>${st.bestDate.slice(5)}</strong>（<strong>${st.bestSteps.toLocaleString()}</strong> 步）· 日均 ${st.avgSteps.toLocaleString()} 步` : '這個月還沒有散步紀錄喔～切換上個月看看，或今天出發走第一段！'}
        </div>
      </div>

      <button id="btn-export-recap-png" type="button" class="w-full press-btn bg-sageDark hover:brightness-95 text-white font-black text-xs sm:text-sm py-2.5 rounded-2xl shadow-btn transition">
        📸 存成回顧圖卡（下載 PNG 留念）
      </button>
    </div>`;

  const prevBtn = document.getElementById('btn-recap-prev');
  if (prevBtn) prevBtn.addEventListener('click', () => shiftRecapMonth(-1));
  const nextBtn = document.getElementById('btn-recap-next');
  if (nextBtn) nextBtn.addEventListener('click', () => shiftRecapMonth(1));
  const expBtn = document.getElementById('btn-export-recap-png');
  if (expBtn) expBtn.addEventListener('click', exportMonthlyRecapPNG);
}

function exportMonthlyRecapPNG() {
  try {
    const st = getMonthlyRecapStats(recapMonthKey || getTodayStr().slice(0, 7));
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1040;
    const ctx = canvas.getContext('2d');
    if (!ctx) { showToast('⚠️', '裝置不支援繪製圖卡'); return; }

    // Warm cream gradient background
    const bg = ctx.createLinearGradient(0, 0, 720, 1040);
    bg.addColorStop(0, '#FFF9F0');
    bg.addColorStop(0.55, '#FFF5E4');
    bg.addColorStop(1, '#FDECE5');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 1040);

    // Outer cozy frame
    ctx.strokeStyle = '#F2C14E';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, 664, 984);

    // Header
    ctx.fillStyle = '#4A3B32';
    ctx.textAlign = 'center';
    ctx.font = 'bold 38px "Noto Sans TC", sans-serif';
    ctx.fillText('🐾 步步小狗村・月度散步戰報', 360, 110);

    ctx.fillStyle = '#7D6A5D';
    ctx.font = 'bold 26px "Noto Sans TC", sans-serif';
    ctx.fillText(`${state.name} · ${st.year} 年 ${st.month} 月`, 360, 162);

    ctx.fillStyle = '#9E6E0C';
    ctx.font = 'bold 30px "Noto Sans TC", sans-serif';
    ctx.fillText(st.title, 360, 218);

    // Big total steps box
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(68, 258, 584, 175);
    ctx.strokeStyle = '#EDE1D1';
    ctx.lineWidth = 3;
    ctx.strokeRect(68, 258, 584, 175);

    ctx.fillStyle = '#7D6A5D';
    ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
    ctx.fillText('本月總步數', 360, 308);

    ctx.fillStyle = '#578055';
    ctx.font = '900 68px "Nunito", "Noto Sans TC", sans-serif';
    ctx.fillText(`${st.totalSteps.toLocaleString()} 步`, 360, 392);

    // 4 Stat boxes
    const stats = [
      { label: '累積距離', val: `${st.km.toFixed(1)} km`, x: 68, y: 465 },
      { label: '達標天數', val: `${st.goalDays} / ${st.daysInMonth} 天`, x: 376, y: 465 },
      { label: '消耗珍奶', val: `🧋 ${st.bobaCups} 杯`, x: 68, y: 615 },
      { label: '單日最佳', val: st.bestSteps > 0 ? `${st.bestSteps.toLocaleString()} 步` : '—', x: 376, y: 615 }
    ];
    for (const s of stats) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(s.x, s.y, 276, 125);
      ctx.strokeStyle = '#EDE1D1';
      ctx.strokeRect(s.x, s.y, 276, 125);
      ctx.fillStyle = '#7D6A5D';
      ctx.font = 'bold 22px "Noto Sans TC", sans-serif';
      ctx.fillText(s.label, s.x + 138, s.y + 46);
      ctx.fillStyle = '#4A3B32';
      ctx.font = '900 32px "Nunito", "Noto Sans TC", sans-serif';
      ctx.fillText(s.val, s.x + 138, s.y + 96);
    }

    // Comparison banner
    ctx.fillStyle = '#FFF5D6';
    ctx.fillRect(68, 775, 584, 115);
    ctx.strokeStyle = '#F2C14E';
    ctx.strokeRect(68, 775, 584, 115);
    ctx.fillStyle = '#4A3B32';
    ctx.font = 'bold 24px "Noto Sans TC", sans-serif';
    ctx.fillText(st.comparison, 360, 828);
    ctx.fillStyle = '#7D6A5D';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText(`累計消耗 ${st.kcal.toLocaleString()} kcal · 有紀錄日均 ${st.avgSteps.toLocaleString()} 步`, 360, 868);

    // Footer
    ctx.fillStyle = '#7D6A5D';
    ctx.font = 'bold 20px "Noto Sans TC", sans-serif';
    ctx.fillText(`步步小狗村 ${APP_VERSION} · 一步一腳印陪伴散步`, 360, 962);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `puppy_walk_recap_${state.name}_${st.monthKey}.png`;
    a.click();
    playTone('coin');
    showToast('📸', '已下載本月散步回顧圖卡！', `${st.year} 年 ${st.month} 月戰報`);
  } catch (e) {
    showToast('⚠️', '產生回顧圖卡失敗', String(e.message || e));
  }
}
