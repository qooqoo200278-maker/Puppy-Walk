// =========================================================================
// LAYERED SVG CHARACTER MODEL (線條小狗：小金毛 / 小白 + 真實穿戴裝備圖層)
// =========================================================================
function getActiveSkinId(prof = state) {
  if (prof.equippedSkin && SKIN_IMGS[prof.equippedSkin]) return prof.equippedSkin;
  return prof.breed === 'white' ? 'classic_white' : 'classic_golden';
}

function buildPuppySVG(skinId, isMiniAvatar = false) {
  const src = SKIN_IMGS[skinId] || SKIN_IMGS.classic_golden;
  if (isMiniAvatar) {
    return `<img src="${src}" alt="${skinId}" class="w-full h-full object-contain p-0.5" />`;
  }
  return `
    <svg viewBox="0 0 185 170" class="w-full h-full overflow-visible">
      <ellipse cx="94" cy="156" rx="46" ry="8" fill="#4A3B32" opacity="0.14"/>
      <image href="${src}" x="18" y="10" width="150" height="152" preserveAspectRatio="xMidYMid meet" />
    </svg>`;
}

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function addDaysStr(baseStr, delta) {
  const [y, m, d] = baseStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

function defaultProfileData(name, breed) {
  return {
    name,
    breed, // 'golden' | 'white'
    heroMode: 'model', // 'photo' | 'model'
    dailyGoal: 8000,
    coins: 120,
    stepsByDate: {},
    coinEarnedSteps: 0,
    claimedAchievements: [],
    notifiedAchievements: [],
    ownedItems: [],
    equippedSkin: breed === 'white' ? 'classic_white' : 'classic_golden',
    backfillCount: 0,
    soundOn: true,
    reminderEnabled: true,
    reminderTime: '23:00',
    lastReminderDate: null,
    ownedBadges: [],
    claimedCoopWeeks: [],
    claimedCoopStages: [],
    claimedPkWeeks: [],
    awardedEventBadges: [],
    outboxCheers: [],
    seenCheerIds: [],
    cheerSendDate: '',
    cheerSendCountToday: 0,
    cheerRewardDate: '',
    cheerRewardCountToday: 0,
    totalCheersSent: 0,
    bgmOn: false,
    // V2.50 fields
    coupleSceneOn: true,
    streakShields: 0,
    lastShieldGrantMonth: '',
    protectedDates: [],
    lastWeekendNotifDate: '',
    dailyQuestsClaimed: {},
    dailyQuestsCompleted: 0,
    jackpotWins: 0,
    petDate: '',
    petCountToday: 0,
    dogSteps: {},
    maxedDogs: [],
    walkQueue: []
  };
}

function loadRootStore() {
  try {
    const raw = localStorage.getItem(ROOT_STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.profiles && (parsed.profiles.golden || parsed.profiles.white)) {
        if (!parsed.profiles.golden) parsed.profiles.golden = defaultProfileData('小金毛', 'golden');
        if (!parsed.profiles.white) parsed.profiles.white = defaultProfileData('小白', 'white');
        if (!parsed.activeProfileId || !parsed.profiles[parsed.activeProfileId]) parsed.activeProfileId = 'golden';
        return parsed;
      }
    }
  } catch (e) {}
  return {
    activeProfileId: 'golden',
    profiles: {
      golden: defaultProfileData('小金毛', 'golden'),
      white: defaultProfileData('小白', 'white')
    }
  };
}

let rootStore = loadRootStore();
let state = rootStore.profiles[rootStore.activeProfileId];
function ensureProfileV4(p) {
  if (!p || typeof p !== 'object') return defaultProfileData('小金毛', 'golden');
  if (!p.stepsByDate || typeof p.stepsByDate !== 'object' || Array.isArray(p.stepsByDate)) p.stepsByDate = {};
  if (!Array.isArray(p.claimedAchievements)) p.claimedAchievements = [];
  if (!Array.isArray(p.notifiedAchievements)) p.notifiedAchievements = [];
  if (typeof p.dailyGoal !== 'number' || !isFinite(p.dailyGoal) || p.dailyGoal <= 0) p.dailyGoal = 8000;
  if (typeof p.coins !== 'number' || !isFinite(p.coins)) p.coins = 0;
  if (typeof p.coinEarnedSteps !== 'number' || !isFinite(p.coinEarnedSteps)) p.coinEarnedSteps = 0;
  if (typeof p.backfillCount !== 'number' || !isFinite(p.backfillCount)) p.backfillCount = 0;
  if (typeof p.soundOn !== 'boolean') p.soundOn = true;
  if (typeof p.reminderEnabled !== 'boolean') p.reminderEnabled = true;
  if (typeof p.reminderTime !== 'string') p.reminderTime = '23:00';
  if (!p.heroMode) p.heroMode = 'model';
  if (!Array.isArray(p.ownedItems)) p.ownedItems = [];
  if (!Array.isArray(p.ownedBadges)) p.ownedBadges = [];
  if (!Array.isArray(p.claimedCoopWeeks)) p.claimedCoopWeeks = [];
  if (!Array.isArray(p.claimedCoopStages)) p.claimedCoopStages = [];
  if (!Array.isArray(p.claimedPkWeeks)) p.claimedPkWeeks = [];
  if (!Array.isArray(p.awardedEventBadges)) p.awardedEventBadges = [];
  if (!Array.isArray(p.outboxCheers)) p.outboxCheers = [];
  if (!Array.isArray(p.seenCheerIds)) p.seenCheerIds = [];
  if (typeof p.cheerSendDate !== 'string') p.cheerSendDate = '';
  if (typeof p.cheerSendCountToday !== 'number') p.cheerSendCountToday = 0;
  if (typeof p.cheerRewardDate !== 'string') p.cheerRewardDate = '';
  if (typeof p.cheerRewardCountToday !== 'number') p.cheerRewardCountToday = 0;
  if (typeof p.totalCheersSent !== 'number') p.totalCheersSent = Array.isArray(p.outboxCheers) ? p.outboxCheers.length : 0;
  if (typeof p.bgmOn !== 'boolean') p.bgmOn = false;
  if (typeof p.coupleSceneOn !== 'boolean') p.coupleSceneOn = true;
  if (typeof p.streakShields !== 'number' || !isFinite(p.streakShields) || p.streakShields < 0) p.streakShields = 0;
  if (typeof p.lastShieldGrantMonth !== 'string') p.lastShieldGrantMonth = '';
  if (!Array.isArray(p.protectedDates)) p.protectedDates = [];
  if (typeof p.lastWeekendNotifDate !== 'string') p.lastWeekendNotifDate = '';
  if (!p.dailyQuestsClaimed || typeof p.dailyQuestsClaimed !== 'object' || Array.isArray(p.dailyQuestsClaimed)) p.dailyQuestsClaimed = {};
  if (typeof p.dailyQuestsCompleted !== 'number' || !isFinite(p.dailyQuestsCompleted)) p.dailyQuestsCompleted = 0;
  if (typeof p.jackpotWins !== 'number' || !isFinite(p.jackpotWins)) p.jackpotWins = 0;
  if (typeof p.petDate !== 'string') p.petDate = '';
  if (typeof p.petCountToday !== 'number' || !isFinite(p.petCountToday)) p.petCountToday = 0;
  if (!p.dogSteps || typeof p.dogSteps !== 'object' || Array.isArray(p.dogSteps)) p.dogSteps = {};
  if (!Array.isArray(p.maxedDogs)) p.maxedDogs = [];
  if (!Array.isArray(p.walkQueue)) p.walkQueue = [];
  if (p.maxedDogs.includes('minpin') && !p.ownedBadges.includes('badge_intimacy_duoduo')) {
    p.ownedBadges.push('badge_intimacy_duoduo');
  }
  if (!p.equippedSkin || !SKIN_IMGS[p.equippedSkin]) p.equippedSkin = p.breed === 'white' ? 'classic_white' : 'classic_golden';
  return p;
}
ensureProfileV4(state);
let activeTab = 'home';
let achFilter = 'all';
let achStatus = 'all';
let shopSection = 'dogs'; // 'dogs' | 'badges'
let shopFilter = 'all';
let shopShowOwned = false;
let collectionSection = 'dogs'; // 'dogs' | 'badges' | 'postcards'
let mapMode = null; // null = auto ('kingdom' | 'worldtour')
let activeRegionIdx = null;
let activeWtRegionIdx = null;
let pendingIncomingCheer = null;
let selectedEntryDate = getTodayStr();
let walkAnimTimer = null;

function saveState() {
  rootStore.profiles[rootStore.activeProfileId] = state;
  try { localStorage.setItem(ROOT_STORE_KEY, JSON.stringify(rootStore)); } catch (e) {}
  schedulePkUpload();
}

function switchProfile(id) {
  if (!rootStore.profiles[id]) return;
  saveState();
  rootStore.activeProfileId = id;
  state = rootStore.profiles[id];
  if (Array.isArray(state.ownedItems)) {
    state.ownedItems = state.ownedItems.filter(id => SHOP_ITEMS.some(it => it.id === id && it.price > 0));
  } else {
    state.ownedItems = [];
  }
  ensureProfileV4(state);
  mapMode = null;
  activeRegionIdx = null;
  activeWtRegionIdx = null;
  if (typeof checkMonthlyStreakShield === 'function') checkMonthlyStreakShield();
  if (typeof checkAutoStreakShield === 'function') checkAutoStreakShield();
  saveState();
  document.getElementById('profile-modal').classList.add('hidden');
  showToast(id === 'golden' ? '🐶' : '🤍', `已切換至「${state.name}」`, '進度各自獨立儲存！');
  renderAll();
  check2027CommemorativeBadge();
  if (typeof checkWeekendLoginNotice === 'function') checkWeekendLoginNotice();
}


function celebrateConfetti(big = false) {
  if (typeof confetti !== 'function') return;
  confetti({
    particleCount: big ? 80 : 38,
    spread: big ? 75 : 55,
    origin: { y: 0.65 },
    colors: ['#7DA87B', '#F2C14E', '#F5B096', '#6B5CA5', '#E07A5F']
  });
}

function showToast(icon, title, sub = '') {
  const box = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = 'toast-anim bg-white/95 backdrop-blur border-2 border-sage/50 rounded-2xl px-4 py-2.5 shadow-soft flex items-center gap-2.5 pointer-events-auto max-w-full';
  el.innerHTML = `<span class="text-2xl shrink-0">${icon}</span><div class="min-w-0"><div class="text-sm font-black text-cocoa truncate">${title}</div>${sub ? `<div class="text-[11px] font-bold text-cocoaSoft truncate">${sub}</div>` : ''}</div>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

function computeMetrics() {
  const today = getTodayStr();
  if (!state.stepsByDate || typeof state.stepsByDate !== 'object') state.stepsByDate = {};
  const protectedSet = new Set(Array.isArray(state.protectedDates) ? state.protectedDates : []);
  const dates = Object.keys(state.stepsByDate).sort();
  const todaySteps = Number(state.stepsByDate[today] || 0);
  let totalSteps = 0, maxDay = 0, goalDays = 0, loggedDays = 0;
  for (const d of dates) {
    const val = Number(state.stepsByDate[d] || 0);
    if (val > 0) loggedDays++;
    totalSteps += val;
    if (val > maxDay) maxDay = val;
    if (val >= state.dailyGoal) goalDays++;
  }

  const isDayMet = d => (Number(state.stepsByDate[d] || 0) >= state.dailyGoal) || protectedSet.has(d);

  let currentStreak = 0;
  let cursor = isDayMet(today) ? today : addDaysStr(today, -1);
  while (isDayMet(cursor)) {
    currentStreak++;
    cursor = addDaysStr(cursor, -1);
  }

  const allStreakDates = Array.from(new Set([...dates, ...protectedSet])).sort();
  let bestStreak = 0, run = 0, prevDate = null;
  for (const d of allStreakDates) {
    if (isDayMet(d)) {
      run = (prevDate && addDaysStr(prevDate, 1) === d) ? run + 1 : 1;
      if (run > bestStreak) bestStreak = run;
      prevDate = d;
    } else { run = 0; prevDate = null; }
  }

  const validOwned = (state.ownedItems || []).filter(id => {
    const it = SHOP_ITEMS.find(s => s.id === id);
    return it && it.price > 0;
  });

  const maxedDogs = Array.isArray(state.maxedDogs) ? state.maxedDogs : [];
  const wtPostcardCount = WORLD_TOUR_REGIONS.filter(wr => totalSteps >= BASE_KINGDOM_MAX + wr.offset + wr.length).length;
  return {
    todaySteps, totalSteps, maxDay, goalDays, loggedDays,
    currentStreak, bestStreak,
    ownedCount: validOwned.length,
    badgeCount: (state.ownedBadges || []).length,
    cheerSentCount: Math.max(state.totalCheersSent || 0, (state.outboxCheers || []).length),
    coopClaimCount: (state.claimedCoopWeeks || []).length,
    wtPostcardCount,
    backfillCount: state.backfillCount || 0,
    dailyQuestsCompleted: state.dailyQuestsCompleted || 0,
    jackpotWins: state.jackpotWins || 0,
    maxedDogCount: maxedDogs.length,
    honorMaxAhq: maxedDogs.includes('ah_q') ? 1 : 0,
    honorMaxYoyo: maxedDogs.includes('yoyo') ? 1 : 0,
    honorMaxDuoduo: maxedDogs.includes('minpin') ? 1 : 0
  };
}

function checkCoinRewards(totalSteps, multiplier = 1) {
  const newConv = Math.floor(totalSteps / 100);
  const oldConv = Math.floor((state.coinEarnedSteps || 0) / 100);
  if (newConv > oldConv) {
    const diff = (newConv - oldConv) * Math.max(1, multiplier);
    state.coins += diff;
    state.coinEarnedSteps = newConv * 100;
    return diff;
  }
  return 0;
}

function checkNewAchievements() {
  const metrics = computeMetrics();
  const newlyUnlocked = [];
  for (const ach of ACHIEVEMENTS) {
    if ((metrics[ach.metric] || 0) >= ach.target && !state.notifiedAchievements.includes(ach.id)) {
      state.notifiedAchievements.push(ach.id);
      newlyUnlocked.push(ach);
    }
  }
  if (newlyUnlocked.length > 0) {
    playTone('ach'); celebrateConfetti(true);
    newlyUnlocked.slice(0, 2).forEach(a => showToast(a.icon, `解鎖成就：${a.title}`, `可至成就館領取 +${a.reward} 🌰`));
    if (newlyUnlocked.length > 2) showToast('🎉', `還有其他 ${newlyUnlocked.length - 2} 個成就解鎖了！`, '快去成就館領取');
  }
}

function triggerWalkAnim() {
  const rig = document.getElementById('dog-rig-container');
  const partnerRig = document.getElementById('partner-rig-container');
  if (rig) { rig.classList.remove('dog-idle'); rig.classList.add('dog-walk'); }
  if (partnerRig) { partnerRig.classList.remove('dog-idle'); partnerRig.classList.add('dog-walk'); }
  clearTimeout(walkAnimTimer);
  walkAnimTimer = setTimeout(() => {
    if (rig) { rig.classList.remove('dog-walk'); rig.classList.add('dog-idle'); }
    if (partnerRig) { partnerRig.classList.remove('dog-walk'); partnerRig.classList.add('dog-idle'); }
  }, 1500);
}

function getCurrentKingdomProgress(totalSteps) {
  let regionIdx = 0;
  let stop = ALL_STOPS[0];
  for (const r of REGIONS) {
    for (const cp of r.stops) {
      if (totalSteps >= cp.steps) {
        regionIdx = r.id;
        stop = cp;
      }
    }
  }
  return { regionIdx, stop };
}

function setStepsForDate(dateStr, newTotal, mode = 'set') {
  const today = getTodayStr();
  const isBackfill = dateStr < today;
  const prevTotalSteps = computeMetrics().totalSteps;
  const prevKingdom = getCurrentKingdomProgress(prevTotalSteps);
  const prevWt = getWorldTourProgress(prevTotalSteps);
  const prevSteps = Number(state.stepsByDate[dateStr] || 0);
  const prevGoalMet = prevSteps >= state.dailyGoal;
  const clamped = Math.max(0, Math.min(150000, Math.round(newTotal)));
  const deltaSteps = Math.max(0, clamped - prevSteps);
  state.stepsByDate[dateStr] = clamped;
  if (isBackfill) state.backfillCount = (state.backfillCount || 0) + 1;

  if (typeof refundStreakShieldIfMet === 'function') refundStreakShieldIfMet(dateStr);
  if (deltaSteps > 0 && typeof addDogIntimacySteps === 'function') {
    addDogIntimacySteps(getActiveSkinId(), deltaSteps);
  }

  const bonus = typeof getStepBonusInfo === 'function'
    ? getStepBonusInfo(dateStr)
    : { multiplier: 1, type: 'normal', holidayName: '', shortTag: '' };
  const metrics = computeMetrics();
  const nextKingdom = getCurrentKingdomProgress(metrics.totalSteps);
  const nextWt = getWorldTourProgress(metrics.totalSteps);
  if (nextKingdom.regionIdx !== prevKingdom.regionIdx) activeRegionIdx = null;
  if (nextWt.unlocked !== prevWt.unlocked) {
    mapMode = null;
    activeWtRegionIdx = null;
  } else if (nextWt.unlocked && prevWt.unlocked && nextWt.region.idx !== prevWt.region.idx) {
    activeWtRegionIdx = null;
  }

  const earned = checkCoinRewards(metrics.totalSteps, bonus.multiplier);
  playTone(earned > 0 ? 'coin' : 'step');
  triggerWalkAnim();

  const labelDate = dateStr === today ? '今日' : dateStr;
  const multNote = bonus.multiplier > 1 ? `（${bonus.shortTag}！）` : '';
  if (clamped >= state.dailyGoal && !prevGoalMet) {
    celebrateConfetti(true);
    showToast('🎉', `${labelDate} 目標達成！${earned > 0 ? ` +${earned} 🌰${multNote}` : ''}`, `${clamped.toLocaleString()} 步`);
  } else if (earned > 0) {
    showToast('🌰', `${labelDate} 紀錄成功！+${earned} 橡果${multNote}`, `${clamped.toLocaleString()} 步`);
  } else {
    showToast('🐾', `已更新 ${labelDate} 步數`, `${clamped.toLocaleString()} 步`);
  }

  checkNewAchievements();
  saveState();
  renderAll();
}

function checkDailyReminder() {
  if (!state.reminderEnabled) {
    document.getElementById('reminder-alert-banner').classList.add('hidden');
    return;
  }
  const today = getTodayStr();
  const todaySteps = Number(state.stepsByDate[today] || 0);
  const [rh, rm] = (state.reminderTime || '23:00').split(':').map(Number);
  const now = new Date();
  if (now.getHours() * 60 + now.getMinutes() >= rh * 60 + rm && todaySteps === 0 && state.lastReminderDate !== today) {
    document.getElementById('reminder-alert-title').textContent = `已經過 ${state.reminderTime} 囉！記得填入今日步數`;
    document.getElementById('reminder-alert-banner').classList.remove('hidden');
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification('步步小狗村 🌙', { body: `今天還沒幫${state.name}填入步數喔！` });
        state.lastReminderDate = today; saveState();
      }
    } catch (e) {}
  } else if (todaySteps > 0) {
    document.getElementById('reminder-alert-banner').classList.add('hidden');
  }
}

function renderNav() {
  const m = computeMetrics();
  const claimableCount = ACHIEVEMENTS.filter(a => (m[a.metric] || 0) >= a.target && !state.claimedAchievements.includes(a.id)).length;

  document.querySelectorAll('.nav-tab').forEach(btn => {
    const id = btn.dataset.tab;
    const tab = TABS.find(t => t.id === id);
    const active = id === activeTab;
    btn.className = `nav-tab px-4 py-1.5 rounded-full text-sm font-extrabold transition flex items-center gap-1.5 ${
      active ? 'bg-sageDark text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'
    }`;
    const badge = id === 'achievements' && claimableCount > 0 ? `<span class="ml-0.5 bg-gold text-cocoa text-[10px] font-black px-1.5 rounded-full">${claimableCount}</span>` : '';
    btn.innerHTML = `<span>${tab.icon}</span><span>${tab.label}</span>${badge}`;
  });

  document.querySelectorAll('.mobile-tab').forEach(btn => {
    const id = btn.dataset.tab;
    const tab = TABS.find(t => t.id === id);
    const active = id === activeTab;
    btn.className = `mobile-tab flex-1 relative flex flex-col items-center py-1 px-0.5 rounded-2xl transition ${
      active ? 'bg-sageLight text-sageDark font-black' : 'text-cocoaSoft font-bold'
    }`;
    const dot = id === 'achievements' && claimableCount > 0 ? `<span class="absolute top-0.5 right-1.5 w-2.5 h-2.5 rounded-full bg-berry ring-2 ring-white"></span>` : '';
    btn.innerHTML = `${dot}<span class="text-base leading-none">${tab.icon}</span><span class="text-[9px] mt-0.5 leading-tight">${tab.label}</span>`;
  });

  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `tab-${activeTab}`);
  });
}

function renderHome() {
  const m = computeMetrics();
  const today = getTodayStr();
  const yesterday = addDaysStr(today, -1);

  document.getElementById('header-avatar-box').innerHTML = buildPuppySVG(getActiveSkinId(), true);
  document.getElementById('header-profile-name').textContent = state.name;
  document.getElementById('header-coins').textContent = state.coins.toLocaleString();
  document.getElementById('header-streak').textContent = m.currentStreak;
  const shieldEl = document.getElementById('header-shields');
  if (shieldEl) shieldEl.textContent = state.streakShields || 0;
  document.getElementById('sound-icon').textContent = state.soundOn ? '🔔' : '🔕';
  syncBgmUI();

  const eqObj = SHOP_ITEMS.find(i => i.id === getActiveSkinId());
  const ownedTotalCount = SHOP_ITEMS.filter(i => i.price === 0 || (state.ownedItems || []).includes(i.id)).length;
  document.getElementById('btn-go-wardrobe').innerHTML = `💖 收藏 (${ownedTotalCount}/${SHOP_ITEMS.length})`;
  const dogRig = document.getElementById('dog-rig-container');
  dogRig.innerHTML = buildPuppySVG(getActiveSkinId(), false);

  // Couple Dogs Together Hero Scene (雙人小狗同框散步場景)
  const partner = typeof getPartnerLiveProfile === 'function' ? getPartnerLiveProfile() : null;
  const showCouple = state.coupleSceneOn !== false && !!partner;
  const heartBadge = document.getElementById('couple-heart-badge');
  const partnerWrap = document.getElementById('partner-dog-wrap');
  const partnerRig = document.getElementById('partner-rig-container');
  const partnerNameEl = document.getElementById('partner-stage-name');
  const toggleCoupleBtn = document.getElementById('btn-toggle-couple-scene');
  if (showCouple) {
    dogRig.className = 'w-36 h-36 sm:w-40 sm:h-40 dog-idle flex items-end justify-center shrink-0 transition-all';
    if (heartBadge) heartBadge.classList.remove('hidden');
    if (partnerWrap) { partnerWrap.classList.remove('hidden'); partnerWrap.classList.add('flex'); }
    if (partnerRig) partnerRig.innerHTML = buildPuppySVG(partner.equippedSkin, false);
    if (partnerNameEl) partnerNameEl.textContent = partner.name;
    if (toggleCoupleBtn) toggleCoupleBtn.textContent = '💞 同框中';
  } else {
    dogRig.className = 'w-40 h-40 sm:w-44 sm:h-44 dog-idle flex items-end justify-center shrink-0 transition-all';
    if (heartBadge) heartBadge.classList.add('hidden');
    if (partnerWrap) { partnerWrap.classList.add('hidden'); partnerWrap.classList.remove('flex'); }
    if (toggleCoupleBtn) toggleCoupleBtn.textContent = '🐶 獨自散步';
  }

  // Active Dog Intimacy Bar & Daily 3 Mini-Quests
  if (typeof renderHomeIntimacyBar === 'function') renderHomeIntimacyBar();
  if (typeof renderDailyQuests === 'function') renderDailyQuests();

  // Yesterday Missed Banner
  const yBanner = document.getElementById('yesterday-missed-banner');
  if (!state.stepsByDate[yesterday]) {
    yBanner.classList.remove('hidden');
    document.getElementById('missed-yesterday-date').textContent = yesterday.slice(5);
  } else { yBanner.classList.add('hidden'); }

  const dateInput = document.getElementById('entry-date-input');
  dateInput.max = today; dateInput.value = selectedEntryDate;

  // Weekend 3x & Taiwan National Holiday 8x Step-to-Acorn Rate Indicator
  const rateBadge = document.getElementById('step-rate-badge');
  if (rateBadge) {
    const bonus = typeof getStepBonusInfo === 'function'
      ? getStepBonusInfo(selectedEntryDate)
      : { multiplier: 1, type: 'normal', holidayName: '', shortTag: '' };
    if (bonus.type === 'holiday') {
      rateBadge.className = 'text-[11px] font-black bg-peachLight border border-berry/40 text-berry px-2.5 py-1 rounded-full shadow-sm';
      rateBadge.textContent = `🎊 ${bonus.holidayName} ${bonus.multiplier} 倍：100 步 = +${bonus.multiplier} 🌰`;
    } else if (bonus.type === 'weekend') {
      rateBadge.className = 'text-[11px] font-black bg-goldLight border border-gold text-[#9E5B08] px-2.5 py-1 rounded-full shadow-sm';
      rateBadge.textContent = `🔥 週末 ${bonus.multiplier} 倍：100 步 = +${bonus.multiplier} 🌰`;
    } else {
      rateBadge.className = 'text-[11px] font-bold bg-sageLight text-sageDark px-2.5 py-1 rounded-full';
      rateBadge.textContent = '每 100 步 = +1 🌰';
    }
  }

  // Ring
  const pct = state.dailyGoal > 0 ? Math.min(100, Math.round((m.todaySteps / state.dailyGoal) * 100)) : 0;
  const ring = document.getElementById('step-ring');
  ring.style.strokeDashoffset = 314.16 * (1 - pct / 100);
  ring.style.stroke = pct >= 100 ? '#F2C14E' : '#7DA87B';

  document.getElementById('today-steps').textContent = m.todaySteps.toLocaleString();
  document.getElementById('today-pct').textContent = pct >= 100 ? '達成 🎉' : `${pct}%`;
  document.getElementById('today-km').textContent = (m.todaySteps * STEP_TO_KM).toFixed(2);
  document.getElementById('today-kcal').textContent = Math.round(m.todaySteps * STEP_TO_KCAL).toLocaleString();
  document.getElementById('daily-goal-display').textContent = state.dailyGoal.toLocaleString();

  const unlockedCount = ACHIEVEMENTS.filter(a => (m[a.metric] || 0) >= a.target).length;
  const claimableCount = ACHIEVEMENTS.filter(a => (m[a.metric] || 0) >= a.target && !state.claimedAchievements.includes(a.id)).length;
  document.getElementById('home-ach-count').textContent = unlockedCount;
  document.getElementById('home-ach-total').textContent = ACHIEVEMENTS.length;

  const claimBanner = document.getElementById('home-claim-banner');
  if (claimableCount > 0) {
    claimBanner.classList.remove('hidden');
    document.getElementById('home-claim-num').textContent = claimableCount;
  } else { claimBanner.classList.add('hidden'); }

  // Speech Bubble
  const sp = document.getElementById('dog-speech');
  if (pct >= 100) sp.textContent = SPEECH_LINES.done[m.todaySteps % SPEECH_LINES.done.length];
  else if (pct >= 50) sp.textContent = SPEECH_LINES.mid[m.todaySteps % SPEECH_LINES.mid.length];
  else sp.textContent = SPEECH_LINES.idle[0];

  // 5x Expanded World Map + Infinite World Tour
  const wt = getWorldTourProgress(m.totalSteps);
  const kingdomProg = getCurrentKingdomProgress(m.totalSteps);
  const effectiveMapMode = mapMode || (wt.unlocked ? 'worldtour' : 'kingdom');
  const mapCard = document.getElementById('map-card');
  const btnKingdom = document.getElementById('btn-map-kingdom');
  const btnWt = document.getElementById('btn-map-worldtour');
  const wtBanner = document.getElementById('wt-region-banner');
  const heroBg = document.getElementById('hero-bg-img');
  const heroOverlay = document.getElementById('hero-bg-overlay');

  btnKingdom.className = `flex-1 py-1.5 px-2.5 rounded-xl text-xs font-extrabold transition ${effectiveMapMode === 'kingdom' ? 'bg-sageDark text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  btnWt.className = `flex-1 py-1.5 px-2.5 rounded-xl text-xs font-extrabold transition ${effectiveMapMode === 'worldtour' ? 'bg-royal text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  btnWt.innerHTML = wt.unlocked ? `✈️ 環遊世界（第${wt.lap}週目）` : `🔒 環遊世界（無限週目）`;

  document.getElementById('total-steps-text').textContent = m.totalSteps.toLocaleString();
  document.getElementById('total-km-text').textContent = (m.totalSteps * STEP_TO_KM).toFixed(1);

  // Update Hero Location pill & backdrop
  let currentWtStopDelta = null;
  if (wt.unlocked) {
    const rel = wt.lapPos - wt.region.offset;
    let curStop = wt.region.stops[0];
    for (const st of wt.region.stops) { if (rel >= st.delta) curStop = st; }
    currentWtStopDelta = curStop.delta;
    document.getElementById('scene-location-icon').textContent = curStop.icon;
    document.getElementById('scene-location-name').textContent = `${curStop.name} · 第${wt.lap}週目`;
    if (heroBg && POSTCARD_IMGS[wt.region.id]) {
      heroBg.src = POSTCARD_IMGS[wt.region.id];
      heroOverlay.style.background = wt.region.heroOverlay;
    }
  } else {
    const currentStop = kingdomProg.stop;
    document.getElementById('scene-location-icon').textContent = currentStop.icon;
    document.getElementById('scene-location-name').textContent = currentStop.name;
    if (heroBg && window.__DEFAULT_HERO_BG__) heroBg.src = window.__DEFAULT_HERO_BG__;
    if (heroOverlay) heroOverlay.style.background = '';
  }

  const tabsEl = document.getElementById('region-tabs');

  if (effectiveMapMode === 'kingdom') {
    const displayRegionIdx = activeRegionIdx !== null ? activeRegionIdx : kingdomProg.regionIdx;
    mapCard.style.background = '#FFFFFF';
    wtBanner.classList.add('hidden');
    document.getElementById('map-card-title').textContent = '🗺️ 五大王國長征地圖（30 站）';
    document.getElementById('map-goal-text').textContent = BASE_KINGDOM_MAX.toLocaleString();
    document.getElementById('global-map-label').textContent = '全地圖探索進度';
    const globalPct = Math.min(100, (m.totalSteps / BASE_KINGDOM_MAX) * 100);
    document.getElementById('global-map-pct').textContent = `${globalPct.toFixed(1)}%`;
    document.getElementById('trail-progress-bar').style.width = `${globalPct}%`;

    let nextStop = null;
    for (const cp of ALL_STOPS) { if (m.totalSteps < cp.steps) { nextStop = cp; break; } }
    document.getElementById('next-stop-badge').textContent = nextStop
      ? `下一站：${nextStop.name}（差 ${(nextStop.steps - m.totalSteps).toLocaleString()} 步）`
      : '已解鎖環遊世界 ✈️';

    tabsEl.innerHTML = REGIONS.map(r => {
      const active = r.id === displayRegionIdx;
      const isCurrentRegion = !wt.unlocked && r.id === kingdomProg.regionIdx;
      const doneCount = r.stops.filter(s => m.totalSteps >= s.steps).length;
      return `<button type="button" data-region-id="${r.id}" class="region-tab-btn px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition ${
        active ? 'bg-royal text-white shadow-sm' : 'bg-cream text-cocoaSoft hover:bg-creamDark'
      }">${isCurrentRegion ? '📍 ' : ''}${r.icon} ${r.name} (${doneCount}/6)</button>`;
    }).join('');
    document.querySelectorAll('.region-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { activeRegionIdx = Number(btn.dataset.regionId); renderHome(); });
    });

    const activeTabBtn = tabsEl.querySelector(`[data-region-id="${displayRegionIdx}"]`);
    if (activeTabBtn && tabsEl.scrollWidth > tabsEl.clientWidth) {
      tabsEl.scrollLeft = Math.max(0, activeTabBtn.offsetLeft - tabsEl.offsetLeft - 16);
    }

    const region = REGIONS[displayRegionIdx] || REGIONS[0];
    document.getElementById('trail-checkpoints').innerHTML = region.stops.map(cp => {
      const reached = m.totalSteps >= cp.steps;
      const isCurrentStop = !wt.unlocked && cp.steps === kingdomProg.stop.steps;
      return `
        <div class="rounded-2xl p-2.5 text-center transition ${
          isCurrentStop
            ? 'border-2 bg-peachLight/70 border-berry shadow-sm ring-2 ring-peach/45'
            : reached
              ? 'border bg-sageLight border-sage/50'
              : 'border bg-cream border-[#EFE3D3] opacity-70'
        }">
          ${isCurrentStop ? '<div class="mb-0.5"><span class="inline-block text-[9px] font-black bg-berry text-white px-2 py-0.5 rounded-full">📍 目前位置</span></div>' : ''}
          <div class="text-xl">${cp.icon}</div>
          <div class="text-xs font-black text-cocoa leading-tight mt-0.5 truncate">${cp.name}</div>
          <div class="text-[10px] font-bold text-cocoaSoft">${(cp.steps / 1000).toLocaleString()}k 步</div>
        </div>`;
    }).join('');
  } else {
    // WORLD TOUR MODE
    const currentWtRegionIdx = wt.unlocked ? wt.region.idx : 0;
    const displayWtRegionIdx = activeWtRegionIdx !== null ? activeWtRegionIdx : currentWtRegionIdx;
    const wr = WORLD_TOUR_REGIONS[displayWtRegionIdx] || WORLD_TOUR_REGIONS[0];
    mapCard.style.background = wr.cardBg;
    const lapNum = wt.unlocked ? wt.lap : 1;
    document.getElementById('map-card-title').textContent = `✈️ 環遊世界篇 · 第 ${lapNum} 週目`;
    document.getElementById('map-goal-text').textContent = (BASE_KINGDOM_MAX + lapNum * WORLD_TOUR_LAP_STEPS).toLocaleString();
    document.getElementById('global-map-label').textContent = wt.unlocked ? `第 ${wt.lap} 週目進度（一圈 210 萬步）` : '解鎖條件：完成五大王國（150 萬步）';
    const lapPct = wt.unlocked ? Math.min(100, (wt.lapPos / WORLD_TOUR_LAP_STEPS) * 100) : Math.min(100, (m.totalSteps / BASE_KINGDOM_MAX) * 100);
    document.getElementById('global-map-pct').textContent = `${lapPct.toFixed(1)}%`;
    document.getElementById('trail-progress-bar').style.width = `${lapPct}%`;

    document.getElementById('next-stop-badge').textContent = wt.unlocked
      ? `📍 ${wr.shortName} · ${(wr.length / 10000).toFixed(0)}萬步長征`
      : `還差 ${(BASE_KINGDOM_MAX - m.totalSteps).toLocaleString()} 步解鎖`;

    tabsEl.innerHTML = WORLD_TOUR_REGIONS.map(r => {
      const active = r.idx === displayWtRegionIdx;
      const isCurrentWtRegion = wt.unlocked && r.idx === currentWtRegionIdx;
      const regionStartInTotal = BASE_KINGDOM_MAX + (lapNum - 1) * WORLD_TOUR_LAP_STEPS + r.offset;
      const doneCount = r.stops.filter(s => m.totalSteps >= regionStartInTotal + s.delta).length;
      return `<button type="button" data-wt-idx="${r.idx}" class="wt-tab-btn px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition ${
        active ? 'bg-royal text-white shadow-sm' : 'bg-white/80 border border-[#E7DAC9] text-cocoaSoft hover:bg-white'
      }">${isCurrentWtRegion ? '📍 ' : ''}${r.icon} ${r.shortName} (${doneCount}/6)</button>`;
    }).join('');
    document.querySelectorAll('.wt-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => { activeWtRegionIdx = Number(btn.dataset.wtIdx); renderHome(); });
    });

    const activeWtBtn = tabsEl.querySelector(`[data-wt-idx="${displayWtRegionIdx}"]`);
    if (activeWtBtn && tabsEl.scrollWidth > tabsEl.clientWidth) {
      tabsEl.scrollLeft = Math.max(0, activeWtBtn.offsetLeft - tabsEl.offsetLeft - 16);
    }

    const regionAbsStart = BASE_KINGDOM_MAX + (lapNum - 1) * WORLD_TOUR_LAP_STEPS + wr.offset;
    const postcardUnlocked = m.totalSteps >= regionAbsStart + wr.length;
    wtBanner.classList.remove('hidden');
    wtBanner.innerHTML = `
      <div class="relative bg-white/90">
        <img src="${POSTCARD_IMGS[wr.id]}" alt="${wr.name}" class="w-full h-36 sm:h-44 object-cover ${postcardUnlocked ? '' : 'opacity-80'}" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        <div class="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 text-white">
          <div class="min-w-0">
            <div class="text-xs sm:text-sm font-black truncate">${wr.icon} ${wr.postcardTitle}</div>
            <div class="text-[10px] font-bold opacity-95 truncate">本區長征：${(wr.length / 10000).toFixed(0)} 萬步（約 1.5～2 個月）</div>
          </div>
          <button type="button" data-open-postcard="${wr.id}" class="shrink-0 bg-white/95 text-cocoa text-[10px] font-black px-2.5 py-1 rounded-full shadow-sm hover:brightness-95">
            ${postcardUnlocked ? '已寄達・放大 📮' : '預覽明信片'}
          </button>
        </div>
      </div>`;
    wtBanner.querySelector('[data-open-postcard]')?.addEventListener('click', () => openPostcardModal(wr.id, postcardUnlocked));

    document.getElementById('trail-checkpoints').innerHTML = wr.stops.map(cp => {
      const targetSteps = regionAbsStart + cp.delta;
      const reached = m.totalSteps >= targetSteps;
      const isCurrentStop = wt.unlocked && wr.idx === currentWtRegionIdx && cp.delta === currentWtStopDelta;
      return `
        <div class="rounded-2xl p-2.5 text-center transition ${
          isCurrentStop
            ? 'border-2 bg-peachLight/75 border-berry shadow-sm ring-2 ring-peach/45'
            : reached
              ? 'border bg-white border-royal/50 shadow-sm'
              : 'border bg-white/65 border-[#E8DBCA] opacity-75'
        }">
          ${isCurrentStop ? '<div class="mb-0.5"><span class="inline-block text-[9px] font-black bg-berry text-white px-2 py-0.5 rounded-full">📍 目前位置</span></div>' : ''}
          <div class="text-xl">${cp.icon}</div>
          <div class="text-xs font-black text-cocoa leading-tight mt-0.5 truncate">${cp.name}</div>
          <div class="text-[10px] font-bold text-cocoaSoft">${(targetSteps / 10000).toFixed(1)}萬步</div>
        </div>`;
    }).join('');
  }
}

function renderAchievements() {
  const m = computeMetrics();
  const unlockedList = ACHIEVEMENTS.filter(a => (m[a.metric] || 0) >= a.target);
  const claimableList = unlockedList.filter(a => !state.claimedAchievements.includes(a.id));

  document.getElementById('ach-total-desc').textContent = ACHIEVEMENTS.length;
  document.getElementById('ach-unlocked-num').textContent = unlockedList.length;
  document.getElementById('ach-total-num').textContent = ACHIEVEMENTS.length;

  const claimAllBtn = document.getElementById('btn-claim-all');
  if (claimableList.length > 0) {
    const sumReward = claimableList.reduce((acc, a) => acc + a.reward, 0);
    claimAllBtn.classList.remove('hidden');
    claimAllBtn.textContent = `🎁 一鍵領取全部（${claimableList.length} · +${sumReward} 🌰）`;
  } else { claimAllBtn.classList.add('hidden'); }

  document.getElementById('ach-cat-bar').innerHTML = ACH_CATS.map(c => {
    const count = c.id === 'all' ? ACHIEVEMENTS.length : ACHIEVEMENTS.filter(a => a.cat === c.id).length;
    const active = c.id === achFilter;
    return `<button type="button" data-ach-cat="${c.id}" class="ach-cat-btn px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition ${
      active ? 'bg-sageDark text-white shadow-sm' : 'bg-cream text-cocoaSoft hover:bg-creamDark'
    }">${c.label} (${count})</button>`;
  }).join('');

  document.getElementById('ach-status-bar').innerHTML = ACH_STATUS.map(st => {
    const active = st.id === achStatus;
    return `<button type="button" data-ach-status="${st.id}" class="ach-status-btn px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition ${
      active ? 'bg-royal text-white' : 'bg-cream text-cocoaSoft hover:bg-creamDark'
    }">${st.label}</button>`;
  }).join('');

  document.querySelectorAll('.ach-cat-btn').forEach(b => b.addEventListener('click', () => { achFilter = b.dataset.achCat; renderAchievements(); }));
  document.querySelectorAll('.ach-status-btn').forEach(b => b.addEventListener('click', () => { achStatus = b.dataset.achStatus; renderAchievements(); }));

  const list = ACHIEVEMENTS.filter(a => {
    if (achFilter !== 'all' && a.cat !== achFilter) return false;
    const unlocked = (m[a.metric] || 0) >= a.target;
    const claimed = state.claimedAchievements.includes(a.id);
    if (achStatus === 'claimable') return unlocked && !claimed;
    if (achStatus === 'claimed') return claimed;
    if (achStatus === 'progress') return !unlocked;
    return true;
  });

  const grid = document.getElementById('ach-grid');
  if (list.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-8 text-center text-xs font-bold text-cocoaSoft border border-[#EDE1D1]">這個分類目前沒有項目～換個篩選看看吧！</div>`;
    return;
  }

  grid.innerHTML = list.map(a => {
    const val = Math.min(a.target, m[a.metric] || 0);
    const pct = Math.round((val / a.target) * 100);
    const unlocked = (m[a.metric] || 0) >= a.target;
    const claimed = state.claimedAchievements.includes(a.id);
    const rarity = RARITY_STYLES[a.rarity] || RARITY_STYLES.common;
    return `
      <div class="rounded-3xl p-3.5 border-2 transition flex flex-col justify-between gap-2.5 ${
        claimed ? 'bg-sageLight/55 border-sage/40' : unlocked ? 'bg-goldLight/60 border-gold shadow-card' : 'bg-white border-[#EDE1D1]'
      }">
        <div class="flex items-start gap-2.5">
          <div class="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
            unlocked ? 'bg-white border-gold/60 shadow-sm' : 'bg-cream border-[#E9DCCB] grayscale opacity-70'
          }">${a.icon}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <h3 class="text-sm font-black text-cocoa">${a.title}</h3>
              <span class="text-[9px] font-extrabold px-1.5 py-0.5 rounded-full ${rarity.cls}">${rarity.label}</span>
            </div>
            <p class="text-[11px] text-cocoaSoft mt-0.5">${a.desc}</p>
          </div>
        </div>
        <div class="space-y-1">
          <div class="flex items-center justify-between text-[10px] font-bold">
            <span class="text-cocoaSoft">${val.toLocaleString()} / ${a.target.toLocaleString()}</span>
            <span class="text-cocoa">獎勵 +${a.reward} 🌰</span>
          </div>
          <div class="h-1.5 bg-creamDark rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500 ${unlocked ? 'bg-gold' : 'bg-sage'}" style="width: ${pct}%"></div>
          </div>
        </div>
        <div>
          ${
            claimed ? `<div class="text-center text-[11px] font-black text-sageDark bg-sageLight py-1.5 rounded-xl">✅ 已領取</div>`
            : unlocked ? `<button type="button" data-claim-id="${a.id}" class="claim-btn w-full press-btn-gold bg-gold hover:brightness-95 text-cocoa font-black text-xs py-1.5 rounded-xl shadow-btnGold">領取 +${a.reward} 🌰</button>`
            : `<div class="text-center text-[10px] font-bold text-cocoaSoft bg-cream py-1.5 rounded-xl">進行中 (${pct}%)</div>`
          }
        </div>
      </div>`;
  }).join('');
  grid.querySelectorAll('.claim-btn').forEach(b => b.addEventListener('click', () => claimAchievement(b.dataset.claimId)));
}

function claimAchievement(id) {
  const a = ACHIEVEMENTS.find(item => item.id === id);
  if (!a || state.claimedAchievements.includes(id)) return;
  state.claimedAchievements.push(id);
  state.coins += a.reward;
  playTone('coin'); celebrateConfetti(false);
  showToast(a.icon, `已領取 ${a.reward} 顆橡果！`, a.title);
  saveState(); renderAll();
}

function openBadgeModal(badgeId) {
  const b = BADGE_ITEMS.find(x => x.id === badgeId);
  if (!b) return;
  const owned = (state.ownedBadges || []).includes(b.id);
  const priceLabel = b.exclusive ? `✨ ${b.tag || '限定紀念徽章'}（非賣品）` : `售價：🌰 ${b.price.toLocaleString()}`;
  document.getElementById('detail-modal-content').innerHTML = `
    <span class="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${b.tagCls}">${b.tag}</span>
    <div class="w-48 h-48 mx-auto rounded-3xl bg-cream border-2 border-[#EFE3D3] flex items-center justify-center p-3 shadow-inner">
      <img src="${BADGE_IMGS[b.id]}" alt="${b.name}" class="w-full h-full object-contain drop-shadow-sm" />
    </div>
    <h3 class="text-lg font-black text-cocoa">${b.name}</h3>
    <p class="text-xs font-bold text-cocoaSoft leading-relaxed px-2">${b.desc}</p>
    <div class="text-[11px] font-extrabold ${owned ? 'text-sageDark bg-sageLight' : 'text-cocoa bg-goldLight'} py-2 rounded-xl">
      ${owned ? '✅ 已收藏在你的徽章櫃' : priceLabel}
    </div>`;
  document.getElementById('detail-modal').classList.remove('hidden');
}

function openPostcardModal(regionId, unlocked) {
  const wr = WORLD_TOUR_REGIONS.find(x => x.id === regionId);
  if (!wr) return;
  document.getElementById('detail-modal-content').innerHTML = `
    <span class="inline-block text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${wr.pillCls}">${wr.icon} ${wr.name} · 長征 ${(wr.length / 10000).toFixed(0)}萬步</span>
    <div class="rounded-2xl overflow-hidden border-4 border-white shadow-md bg-cream">
      <img src="${POSTCARD_IMGS[wr.id]}" alt="${wr.postcardTitle}" class="w-full h-48 object-cover ${unlocked ? '' : 'opacity-80'}" />
    </div>
    <h3 class="text-base font-black text-cocoa">${wr.postcardTitle}</h3>
    <p class="text-xs font-bold text-cocoaSoft leading-relaxed px-2">${wr.postcardDesc}</p>
    <div class="text-[11px] font-extrabold ${unlocked ? 'text-sageDark bg-sageLight' : 'text-cocoaSoft bg-cream'} py-2 rounded-xl">
      ${unlocked ? '📮 已寄達收藏櫃' : '🔒 尚未走完此區（提前預覽）'}
    </div>`;
  document.getElementById('detail-modal').classList.remove('hidden');
}

function buyBadge(id) {
  const b = BADGE_ITEMS.find(x => x.id === id);
  if (!b || b.exclusive || b.price <= 0 || (state.ownedBadges || []).includes(id)) return;
  if (state.coins < b.price) {
    showToast('🌰', '橡果還不夠喔', `還差 ${(b.price - state.coins).toLocaleString()} 顆，繼續散步存錢吧！`);
    return;
  }
  state.coins -= b.price;
  state.ownedBadges.push(id);
  playTone('ach'); celebrateConfetti(true);
  showToast('🏅', `已收藏徽章：${b.name}`, '已經自動隱藏並收進「收藏 → 紀念徽章」！');
  checkNewAchievements();
  saveState(); renderAll();
}

function renderShop() {
  const activeSkin = getActiveSkinId();
  const activeObj = SHOP_ITEMS.find(i => i.id === activeSkin) || SHOP_ITEMS[0];
  document.getElementById('shop-coins').textContent = state.coins.toLocaleString();
  document.getElementById('shop-preview-rig').innerHTML = buildPuppySVG(activeSkin, false);
  document.getElementById('shop-equipped-tags').innerHTML = `<span class="text-[10px] font-extrabold bg-peachLight text-berry px-2.5 py-0.5 rounded-full">目前使用：${activeObj.name}</span>`;
  if (typeof renderShopShieldCard === 'function') renderShopShieldCard();

  const toggleEl = document.getElementById('shop-show-owned-toggle');
  if (toggleEl) toggleEl.checked = shopShowOwned;

  const btnDogs = document.getElementById('btn-shop-dogs');
  const btnBadges = document.getElementById('btn-shop-badges');
  const shopBadgesAll = BADGE_ITEMS.filter(b => !b.exclusive && b.price > 0);
  const unownedDogsCount = SHOP_ITEMS.filter(i => i.price > 0 && !(state.ownedItems || []).includes(i.id)).length;
  const unownedBadgesCount = shopBadgesAll.filter(b => !(state.ownedBadges || []).includes(b.id)).length;
  btnDogs.className = `flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition ${shopSection === 'dogs' ? 'bg-sageDark text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  btnDogs.textContent = `🐶 可愛狗狗（剩 ${unownedDogsCount}）`;
  btnBadges.className = `flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition ${shopSection === 'badges' ? 'bg-royal text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  btnBadges.textContent = `🏅 紀念徽章（剩 ${unownedBadgesCount}）`;

  const filterBar = document.getElementById('shop-filter-bar');
  const grid = document.getElementById('shop-grid');

  if (shopSection === 'badges') {
    filterBar.innerHTML = `<span class="text-[11px] font-extrabold text-cocoaSoft px-1">精雕琺瑯與刺繡徽章 · 點圖片可放大欣賞</span>`;
    const badges = shopBadgesAll.filter(b => shopShowOwned || !(state.ownedBadges || []).includes(b.id));
    if (badges.length === 0) {
      grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-8 text-center border border-[#EDE1D1] space-y-2">
        <div class="text-3xl">🏅</div>
        <div class="text-sm font-black text-cocoa">所有紀念徽章都已經收藏囉！</div>
        <div class="text-xs text-cocoaSoft">去「💖 收藏 → 紀念徽章」隨時放大欣賞，或勾選右上角「顯示已購買」。</div>
      </div>`;
      return;
    }
    grid.innerHTML = badges.map(b => {
      const owned = (state.ownedBadges || []).includes(b.id);
      const canAfford = state.coins >= b.price;
      return `
        <div class="bg-white rounded-3xl p-3.5 border-2 shadow-card flex flex-col justify-between gap-2.5 text-center transition ${owned ? 'border-sage/70 bg-sageLight/25' : 'border-[#EDE1D1]'}">
          <div>
            <div class="flex items-center justify-center gap-1 mb-1.5 flex-wrap">
              <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full ${b.tagCls}">${b.tag}</span>
              ${owned ? `<span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-sageLight text-sageDark">已擁有</span>` : ''}
            </div>
            <button type="button" data-zoom-badge="${b.id}" class="w-28 h-28 mx-auto rounded-2xl bg-cream border border-[#EFE3D3] flex items-center justify-center p-2 overflow-hidden hover:scale-105 transition">
              <img src="${BADGE_IMGS[b.id]}" alt="${b.name}" class="w-full h-full object-contain drop-shadow-sm" />
            </button>
            <div class="text-xs sm:text-sm font-black text-cocoa mt-2 leading-tight">${b.name}</div>
            <div class="text-[10px] font-bold text-cocoaSoft mt-1 leading-snug">${b.desc}</div>
          </div>
          <div>
            ${owned
              ? `<button type="button" data-zoom-badge="${b.id}" class="w-full py-2 rounded-xl text-xs font-black bg-sageLight text-sageDark hover:brightness-95">✅ 已收藏・欣賞</button>`
              : `<button type="button" data-buy-badge="${b.id}" ${!canAfford ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-black transition ${canAfford ? 'press-btn-gold bg-gold text-cocoa shadow-btnGold hover:brightness-95' : 'bg-creamDark text-cocoaSoft/60 cursor-not-allowed'}">🌰 ${b.price.toLocaleString()}</button>`
            }
          </div>
        </div>`;
    }).join('');
    grid.querySelectorAll('[data-buy-badge]').forEach(el => el.addEventListener('click', () => buyBadge(el.dataset.buyBadge)));
    grid.querySelectorAll('[data-zoom-badge]').forEach(el => el.addEventListener('click', () => openBadgeModal(el.dataset.zoomBadge)));
    return;
  }

  // DOGS SECTION (Default hides owned!)
  filterBar.innerHTML = SHOP_FILTERS.map(f => {
    const active = f.id === shopFilter;
    return `<button type="button" data-shop-filter="${f.id}" class="shop-filter-btn px-3 py-1 rounded-full text-xs font-extrabold transition ${
      active ? 'bg-sageDark text-white shadow-sm' : 'bg-cream text-cocoaSoft hover:bg-creamDark'
    }">${f.label}</button>`;
  }).join('');
  document.querySelectorAll('.shop-filter-btn').forEach(b => b.addEventListener('click', () => { shopFilter = b.dataset.shopFilter; renderShop(); }));

  const items = SHOP_ITEMS.filter(item => {
    const owned = item.price === 0 || (state.ownedItems || []).includes(item.id);
    if (!shopShowOwned && owned) return false;
    if (shopFilter !== 'all') return item.badge === shopFilter;
    return true;
  }).sort((a, b) => {
    const diff = (RARITY_ORDER[b.badge] || 0) - (RARITY_ORDER[a.badge] || 0);
    if (diff !== 0) return diff;
    return (a.rank || 999) - (b.rank || 999);
  });

  if (items.length === 0) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-8 text-center border border-[#EDE1D1] space-y-2">
      <div class="text-3xl">🎉</div>
      <div class="text-sm font-black text-cocoa">這個分類沒有未購買的狗狗囉！</div>
      <div class="text-xs text-cocoaSoft">快去「💖 收藏」頁面切換小狗，或勾選右上角「顯示已購買」。</div>
    </div>`;
    return;
  }
  grid.innerHTML = items.map(item => {
    const isFree = item.price === 0;
    const owned = isFree || (state.ownedItems || []).includes(item.id);
    const equipped = activeSkin === item.id;
    const canAfford = state.coins >= item.price;
    const rarity = DOG_BADGE_STYLES[item.badge] || DOG_BADGE_STYLES.free;
    return `
      <div class="bg-white rounded-3xl p-3.5 border-2 shadow-card flex flex-col justify-between gap-2.5 text-center transition ${
        equipped ? 'border-peach bg-peachLight/30' : (owned ? 'border-sage/70 bg-sageLight/25' : 'border-[#EDE1D1]')
      }">
        <div>
          <div class="flex items-center justify-center gap-1 mb-1.5 flex-wrap">
            <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full ${rarity.cls}">${rarity.label}</span>
            ${owned ? `<span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-sageLight text-sageDark">已擁有</span>` : ''}
          </div>
          <div class="w-24 h-24 mx-auto rounded-2xl bg-cream border border-[#EFE3D3] flex items-center justify-center p-1 overflow-hidden">
            <img src="${SKIN_IMGS[item.id]}" alt="${item.name}" class="w-full h-full object-contain" />
          </div>
          <div class="text-xs sm:text-sm font-black text-cocoa mt-2 leading-tight">${item.name}</div>
          <div class="text-[10px] font-bold text-cocoaSoft mt-1 leading-snug">${item.desc}</div>
        </div>
        <div>
          ${
            owned
              ? `<button type="button" data-equip-id="${item.id}" ${equipped ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-black transition ${
                  equipped ? 'bg-sageLight text-sageDark cursor-default' : 'bg-sageDark text-white hover:brightness-95'
                }">${equipped ? '✅ 使用中' : '換上這隻'}</button>`
              : `<button type="button" data-buy-id="${item.id}" ${!canAfford ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-black transition ${
                  canAfford ? 'press-btn-gold bg-gold text-cocoa shadow-btnGold hover:brightness-95' : 'bg-creamDark text-cocoaSoft/60 cursor-not-allowed'
                }">🌰 ${item.price.toLocaleString()}</button>`
          }
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('[data-buy-id]').forEach(b => b.addEventListener('click', () => buyItem(b.dataset.buyId)));
  grid.querySelectorAll('[data-equip-id]').forEach(b => b.addEventListener('click', () => toggleEquip(b.dataset.equipId)));
}

function renderCollection() {
  const m = computeMetrics();
  const activeSkin = getActiveSkinId();
  const activeObj = SHOP_ITEMS.find(i => i.id === activeSkin) || SHOP_ITEMS[0];
  const ownedDogs = SHOP_ITEMS.filter(item => item.price === 0 || (state.ownedItems || []).includes(item.id)).sort((a, b) => {
    const diff = (RARITY_ORDER[b.badge] || 0) - (RARITY_ORDER[a.badge] || 0);
    if (diff !== 0) return diff;
    return (a.rank || 999) - (b.rank || 999);
  });
  const ownedBadgesList = BADGE_ITEMS.filter(b => (state.ownedBadges || []).includes(b.id));
  const unlockedPostcards = WORLD_TOUR_REGIONS.filter(wr => m.totalSteps >= BASE_KINGDOM_MAX + wr.offset + wr.length);

  document.getElementById('collection-preview-rig').innerHTML = buildPuppySVG(activeSkin, false);
  document.getElementById('collection-active-tag').innerHTML = `<span class="text-[10px] font-extrabold bg-peachLight text-berry px-2.5 py-0.5 rounded-full">目前使用：${activeObj.name}</span>`;

  document.getElementById('btn-col-dogs').className = `flex-1 py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition ${collectionSection === 'dogs' ? 'bg-sageDark text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  document.getElementById('btn-col-dogs').textContent = `🐶 狗狗 (${ownedDogs.length})`;
  document.getElementById('btn-col-badges').className = `flex-1 py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition ${collectionSection === 'badges' ? 'bg-royal text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  document.getElementById('btn-col-badges').textContent = `🏅 紀念徽章 (${ownedBadgesList.length})`;
  document.getElementById('btn-col-postcards').className = `flex-1 py-1.5 px-2 rounded-xl text-[11px] sm:text-xs font-extrabold transition ${collectionSection === 'postcards' ? 'bg-berry text-white shadow-sm' : 'text-cocoaSoft hover:bg-creamDark'}`;
  document.getElementById('btn-col-postcards').textContent = `📮 明信片 (${unlockedPostcards.length})`;

  const grid = document.getElementById('collection-grid');
  const queuePanel = document.getElementById('walk-queue-panel');

  if (collectionSection === 'badges') {
    if (queuePanel) queuePanel.classList.add('hidden');
    document.getElementById('collection-progress-label').textContent = '徽章進度';
    document.getElementById('collection-count').textContent = ownedBadgesList.length;
    document.getElementById('collection-total').textContent = BADGE_ITEMS.length;
    if (ownedBadgesList.length === 0) {
      grid.innerHTML = `<div class="col-span-full bg-white rounded-3xl p-8 text-center border border-[#EDE1D1] space-y-2">
        <div class="text-3xl">🏅</div>
        <div class="text-sm font-black text-cocoa">還沒有收藏紀念徽章喔！</div>
        <div class="text-xs text-cocoaSoft">去「🛍️ 商城 → 紀念徽章」把精緻的琺瑯與刺繡徽章帶回家吧。</div>
      </div>`;
      return;
    }
    grid.innerHTML = ownedBadgesList.map(b => `
      <button type="button" data-col-badge="${b.id}" class="bg-white rounded-3xl p-3.5 border-2 border-[#EDE1D1] hover:border-royal/60 shadow-card flex flex-col justify-between gap-2 text-center transition">
        <div>
          <span class="inline-block text-[9px] font-extrabold px-2 py-0.5 rounded-full ${b.tagCls} mb-1.5">${b.tag}</span>
          <div class="w-28 h-28 mx-auto rounded-2xl bg-cream border border-[#EFE3D3] flex items-center justify-center p-2">
            <img src="${BADGE_IMGS[b.id]}" alt="${b.name}" class="w-full h-full object-contain drop-shadow-sm" />
          </div>
          <div class="text-xs sm:text-sm font-black text-cocoa mt-2 leading-tight">${b.name}</div>
          <div class="text-[10px] font-bold text-cocoaSoft mt-1 leading-snug">${b.desc}</div>
        </div>
        <div class="text-[10px] font-extrabold text-royal bg-royalLight py-1.5 rounded-xl">🔍 點擊放大欣賞</div>
      </button>`).join('');
    grid.querySelectorAll('[data-col-badge]').forEach(el => el.addEventListener('click', () => openBadgeModal(el.dataset.colBadge)));
    return;
  }

  if (collectionSection === 'postcards') {
    if (queuePanel) queuePanel.classList.add('hidden');
    document.getElementById('collection-progress-label').textContent = '明信片';
    document.getElementById('collection-count').textContent = unlockedPostcards.length;
    document.getElementById('collection-total').textContent = WORLD_TOUR_REGIONS.length;
    grid.innerHTML = WORLD_TOUR_REGIONS.map(wr => {
      const unlocked = m.totalSteps >= BASE_KINGDOM_MAX + wr.offset + wr.length;
      return `
        <button type="button" data-col-pc="${wr.id}" class="col-span-2 sm:col-span-1 bg-white rounded-3xl p-3 border-2 ${unlocked ? 'border-peach' : 'border-[#EDE1D1] opacity-85'} shadow-card text-left space-y-2 hover:brightness-[0.99] transition">
          <div class="relative rounded-2xl overflow-hidden border border-[#EFE3D3]">
            <img src="${POSTCARD_IMGS[wr.id]}" alt="${wr.postcardTitle}" class="w-full h-28 object-cover ${unlocked ? '' : 'grayscale-[45%]'}" />
            <span class="absolute top-1.5 right-1.5 text-[9px] font-black px-2 py-0.5 rounded-full ${unlocked ? 'bg-sageDark text-white' : 'bg-black/55 text-white'}">${unlocked ? '已寄達 📮' : '未解鎖 🔒'}</span>
          </div>
          <div class="text-xs font-black text-cocoa">${wr.icon} ${wr.postcardTitle}</div>
          <div class="text-[10px] font-bold text-cocoaSoft leading-snug">${wr.postcardDesc}</div>
        </button>`;
    }).join('');
    grid.querySelectorAll('[data-col-pc]').forEach(el => {
      const id = el.dataset.colPc;
      const wr = WORLD_TOUR_REGIONS.find(x => x.id === id);
      const unlocked = wr && m.totalSteps >= BASE_KINGDOM_MAX + wr.offset + wr.length;
      el.addEventListener('click', () => openPostcardModal(id, unlocked));
    });
    return;
  }

  // OWNED DOGS
  if (typeof renderWalkQueuePanel === 'function') renderWalkQueuePanel();
  const walkQueue = typeof getCleanWalkQueue === 'function' ? getCleanWalkQueue(state) : [];

  document.getElementById('collection-progress-label').textContent = '狗狗進度';
  document.getElementById('collection-count').textContent = ownedDogs.length;
  document.getElementById('collection-total').textContent = SHOP_ITEMS.length;

  grid.innerHTML = ownedDogs.map(item => {
    const equipped = activeSkin === item.id;
    const rarity = DOG_BADGE_STYLES[item.badge] || DOG_BADGE_STYLES.free;
    const intInfo = typeof getDogIntimacyInfo === 'function'
      ? getDogIntimacyInfo(item.id)
      : { steps: 0, target: 20000, pct: 0, maxed: false, level: 1 };
    const isHonorDog = typeof HONOR_DOG_BADGE_MAP !== 'undefined' && !!HONOR_DOG_BADGE_MAP[item.id];
    const queueIdx = walkQueue.indexOf(item.id);
    const inQueue = queueIdx >= 0;
    const orderTag = typeof formatQueueOrder === 'function' ? formatQueueOrder(queueIdx) : `#${queueIdx + 1}`;
    return `
      <div class="bg-white rounded-3xl p-3.5 border-2 shadow-card flex flex-col justify-between gap-2.5 text-center transition ${
        equipped ? 'border-peach bg-peachLight/35' : (inQueue ? 'border-royal/50 bg-royalLight/15' : 'border-[#EDE1D1]')
      }">
        <div>
          <div class="flex items-center justify-center gap-1 mb-1.5 flex-wrap">
            <span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full ${rarity.cls}">${rarity.label}</span>
            ${intInfo.maxed ? `<span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-peachLight text-berry">💖 MAX</span>` : ''}
            ${inQueue ? `<span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-royalLight text-royal">🐾 接力 ${orderTag}</span>` : ''}
            ${item.price === 0 ? `<span class="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-goldLight text-[#9E6E0C]">預設夥伴</span>` : ''}
          </div>
          <div class="w-24 h-24 mx-auto rounded-2xl bg-cream border border-[#EFE3D3] flex items-center justify-center p-1 overflow-hidden">
            <img src="${SKIN_IMGS[item.id]}" alt="${item.name}" class="w-full h-full object-contain" />
          </div>
          <div class="text-xs sm:text-sm font-black text-cocoa mt-2 leading-tight">${item.name}</div>
          <div class="text-[10px] font-bold text-cocoaSoft mt-1 leading-snug">${item.desc}</div>
          <div class="mt-2 bg-cream/90 rounded-xl p-1.5 border border-[#EFE3D3] text-left space-y-1">
            <div class="flex items-center justify-between text-[9px] font-extrabold">
              <span class="${intInfo.maxed ? 'text-berry' : 'text-cocoa'}">${intInfo.maxed ? '💖 親密滿級' : `💖 親密 Lv.${intInfo.level}`}</span>
              <span class="text-cocoaSoft">${intInfo.maxed ? `${intInfo.steps.toLocaleString()}步` : `${Math.round(intInfo.steps / 1000 * 10) / 10}k/${Math.round(intInfo.target / 1000)}k`}</span>
            </div>
            <div class="h-1.5 bg-creamDark rounded-full overflow-hidden">
              <div class="h-full ${intInfo.maxed ? 'bg-gradient-to-r from-peach via-berry to-gold' : 'bg-peach'} transition-all" style="width:${intInfo.pct}%"></div>
            </div>
            ${isHonorDog && !intInfo.maxed ? `<div class="text-[9px] font-bold text-[#9E5B08] text-center">🏅 滿級解鎖專屬榮譽徽章</div>` : ''}
          </div>
        </div>
        <div class="space-y-1.5">
          <button type="button" data-col-equip="${item.id}" ${equipped ? 'disabled' : ''} class="w-full py-2 rounded-xl text-xs font-black transition ${
            equipped ? 'bg-peachLight text-berry cursor-default' : 'bg-sageDark text-white hover:brightness-95'
          }">${equipped ? '💖 陪伴散步中' : '換上這隻'}</button>
          ${!intInfo.maxed ? `
            <button type="button" data-queue-toggle="${item.id}" class="w-full py-1.5 rounded-xl text-[11px] font-extrabold border transition ${
              inQueue
                ? 'bg-royalLight border-royal/40 text-royal hover:brightness-95'
                : walkQueue.length >= (typeof MAX_WALK_QUEUE !== 'undefined' ? MAX_WALK_QUEUE : 3)
                  ? 'bg-cream/60 border-[#EAE0D2] text-cocoaSoft/55'
                  : 'bg-cream border-[#E5D7C5] text-cocoaSoft hover:bg-creamDark'
            }">${inQueue ? `🐾 接力第 ${orderTag} 棒 ✓` : (walkQueue.length >= (typeof MAX_WALK_QUEUE !== 'undefined' ? MAX_WALK_QUEUE : 3) ? '🐾 接力已滿 (3/3)' : '🐾 ＋ 加入接力')}</button>
          ` : ''}
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('[data-col-equip]').forEach(b => b.addEventListener('click', () => toggleEquip(b.dataset.colEquip)));
  grid.querySelectorAll('[data-queue-toggle]').forEach(b => b.addEventListener('click', () => {
    if (typeof toggleWalkQueueDog === 'function') toggleWalkQueueDog(b.dataset.queueToggle);
  }));
}

function buyItem(id) {
  const item = SHOP_ITEMS.find(i => i.id === id);
  if (!item || item.price === 0 || state.ownedItems.includes(id)) return;
  if (state.coins < item.price) { showToast('🌰', '橡果還不夠喔', `還差 ${(item.price - state.coins).toLocaleString()} 顆，繼續散步存錢吧！`); return; }
  state.coins -= item.price;
  state.ownedItems.push(id);
  state.equippedSkin = id;
  playTone('ach'); celebrateConfetti(true);
  showToast('💖', `已領養：${item.name}`, '已自動隱藏並收進「收藏」，大頭貼也換好了！');
  checkNewAchievements(); saveState(); renderAll();
}

function toggleEquip(id) {
  const item = SHOP_ITEMS.find(i => i.id === id);
  if (!item) return;
  state.equippedSkin = id;
  if (Array.isArray(state.walkQueue)) {
    const qIdx = state.walkQueue.indexOf(id);
    if (qIdx > 0) {
      state.walkQueue.splice(qIdx, 1);
      state.walkQueue.unshift(id);
    }
  }
  playTone('pet');
  showToast('🐶', `已換上：${item.name}`, '左上角大頭貼也同步變換囉！');
  saveState(); renderAll();
}

function renderSettings() {
  document.getElementById('reminder-toggle').checked = !!state.reminderEnabled;
  document.getElementById('reminder-time-input').value = state.reminderTime || '23:00';
  const notifStatus = document.getElementById('notif-status-text');
  if (typeof Notification === 'undefined') notifStatus.textContent = '改用頁內提醒（裝置不支援系統通知）';
  else if (Notification.permission === 'granted') notifStatus.textContent = '✅ 通知已開啟';
  else if (Notification.permission === 'denied') notifStatus.textContent = '⚠️ 瀏覽器已封鎖通知';
  else notifStatus.textContent = '尚未開啟系統通知';
  if (typeof renderMonthlyRecap === 'function') renderMonthlyRecap();

  const today = getTodayStr();
  const days = [];
  for (let i = -6; i <= 0; i++) {
    const dStr = addDaysStr(today, i);
    days.push({ date: dStr, label: i === 0 ? '今天' : `${Number(dStr.slice(5, 7))}/${Number(dStr.slice(8, 10))}`, steps: Number(state.stepsByDate[dStr] || 0) });
  }
  const peakSteps = Math.max(...days.map(d => d.steps), 0);
  const maxVal = Math.max(state.dailyGoal * 1.25, peakSteps * 1.12, 1000);
  const goalBottomPct = Math.min(96, Math.max(4, (state.dailyGoal / maxVal) * 100));
  document.getElementById('chart-goal-line').style.bottom = `${goalBottomPct.toFixed(2)}%`;
  document.getElementById('chart-goal-label').textContent = state.dailyGoal.toLocaleString();

  document.getElementById('weekly-chart').innerHTML = days.map(d => {
    const rawPct = d.steps > 0 ? Math.min(100, (d.steps / maxVal) * 100) : 0;
    const hPct = d.steps > 0 ? Math.max(2, rawPct) : 0;
    const hit = d.steps >= state.dailyGoal;
    const valTxt = d.steps > 0 ? (d.steps >= 1000 ? `${(d.steps / 1000).toFixed(1)}k` : d.steps) : '';
    return `
      <div class="flex-1 h-full flex flex-col items-center justify-end min-w-0">
        <div class="relative w-full max-w-[36px] h-full flex items-end justify-center">
          ${valTxt ? `<span class="absolute left-1/2 -translate-x-1/2 text-[9px] font-bold ${hit ? 'text-[#9E6E0C]' : 'text-cocoaSoft'} whitespace-nowrap pointer-events-none" style="bottom: calc(${hPct.toFixed(2)}% + 3px)">${valTxt}</span>` : ''}
          <div class="w-full rounded-t-xl transition-all duration-500 ${hit ? 'bg-gold' : 'bg-sage/85'}" style="${d.steps > 0 ? `height: ${hPct.toFixed(2)}%` : 'height: 3px'}"></div>
        </div>
      </div>`;
  }).join('');

  const labelsEl = document.getElementById('weekly-chart-labels');
  if (labelsEl) {
    labelsEl.innerHTML = days.map(d => `
      <span class="flex-1 text-center text-[10px] font-extrabold truncate ${d.label === '今天' ? 'text-sageDark' : 'text-cocoaSoft'}">${d.label}</span>
    `).join('');
  }

  const historyBox = document.getElementById('history-list');
  const entries = Object.entries(state.stepsByDate).sort((a, b) => b[0].localeCompare(a[0]));
  if (entries.length === 0) {
    historyBox.innerHTML = `<div class="py-8 text-center text-xs text-cocoaSoft">還沒有散步紀錄～去「冒險」輸入今天的手錶步數吧！</div>`;
  } else {
    historyBox.innerHTML = entries.slice(0, 21).map(([date, steps]) => {
      const hit = steps >= state.dailyGoal;
      return `
        <button type="button" data-edit-date="${date}" class="history-edit-row w-full py-2.5 flex items-center justify-between gap-2 text-sm hover:bg-cream px-2 rounded-xl transition text-left">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="text-base">${hit ? '🌟' : '🐾'}</span>
            <div class="font-bold text-cocoa">${date}${date === today ? ' <span class="text-[10px] bg-sageLight text-sageDark px-1.5 py-0.5 rounded-full ml-1">今天</span>' : ''}</div>
          </div>
          <div class="text-right shrink-0">
            <span class="font-black text-cocoa">${Number(steps).toLocaleString()} 步</span>
            <div class="text-[10px] font-bold ${hit ? 'text-sageDark' : 'text-cocoaSoft'}">${hit ? '已達標' : `${(steps * STEP_TO_KM).toFixed(2)} km`} · 點擊修改</div>
          </div>
        </button>`;
    }).join('');
    historyBox.querySelectorAll('.history-edit-row').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedEntryDate = btn.dataset.editDate; activeTab = 'home'; renderAll();
        document.getElementById('step-entry-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }
}

function renderProfileModal() {
  const box = document.getElementById('profile-list');
  box.innerHTML = Object.entries(rootStore.profiles).map(([id, prof]) => {
    const active = id === rootStore.activeProfileId;
    const total = Object.values(prof.stepsByDate || {}).reduce((a, b) => a + Number(b || 0), 0);
    return `
      <button type="button" data-switch-prof="${id}" class="switch-prof-btn w-full p-3 rounded-2xl border-2 flex items-center justify-between transition ${
        active ? 'border-royal bg-royalLight/60' : 'border-[#EDE1D1] bg-cream hover:bg-creamDark'
      }">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-white border border-[#E6D7C3] overflow-hidden shrink-0">
            ${buildPuppySVG(getActiveSkinId(prof), true)}
          </div>
          <div class="text-left">
            <div class="text-sm font-black text-cocoa">${prof.name}</div>
            <div class="text-[11px] font-bold text-cocoaSoft">累積 ${total.toLocaleString()} 步 · 🌰 ${prof.coins || 0}</div>
          </div>
        </div>
        <span class="text-xs font-extrabold ${active ? 'text-royal' : 'text-cocoaSoft'}">${active ? '使用中' : '切換'}</span>
      </button>`;
  }).join('');
  box.querySelectorAll('.switch-prof-btn').forEach(btn => btn.addEventListener('click', () => switchProfile(btn.dataset.switchProf)));
  document.getElementById('profile-rename-input').value = state.name;
}


function renderAll() {
  renderNav();
  renderHome();
  renderAchievements();
  renderPK();
  renderShop();
  renderCollection();
  renderSettings();
  checkDailyReminder();
}

function exportProfileBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `puppy_step_${state.name}_${getTodayStr()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('💾', `已匯出「${state.name}」的存檔備份`);
}

function importProfileBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      if (!parsed || typeof parsed !== 'object' || !parsed.stepsByDate) { showToast('⚠️', '不是有效的存檔備份檔'); return; }
      state = { ...defaultProfileData(parsed.name || state.name, state.breed), ...parsed, equipped: { hat: null, neck: null, armor: null, ...(parsed.equipped || {}) } };
      mapMode = null; activeRegionIdx = null; activeWtRegionIdx = null;
      saveState(); renderAll(); celebrateConfetti(false);
      showToast('✅', `已還原「${state.name}」的進度！`);
    } catch (e) { showToast('⚠️', '讀取備份失敗'); }
  };
  reader.readAsText(file, 'utf-8');
}

function bindEvents() {
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderNav(); if (activeTab === 'pk') { renderPK(); runPkSync(true); } window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });
  document.getElementById('header-coin-btn').addEventListener('click', () => { activeTab = 'shop'; renderNav(); });
  const headerShieldBtn = document.getElementById('header-shield-btn');
  if (headerShieldBtn) headerShieldBtn.addEventListener('click', () => { activeTab = 'shop'; renderNav(); renderShop(); });
  const toggleCoupleBtn = document.getElementById('btn-toggle-couple-scene');
  if (toggleCoupleBtn) {
    toggleCoupleBtn.addEventListener('click', () => {
      state.coupleSceneOn = state.coupleSceneOn === false ? true : false;
      playTone('pet');
      saveState();
      renderHome();
      showToast(state.coupleSceneOn ? '💞' : '🐶', state.coupleSceneOn ? '已開啟雙人小狗同框散步！' : '已切換為獨自散步模式');
    });
  }
  document.getElementById('btn-go-wardrobe').addEventListener('click', () => { activeTab = 'collection'; renderNav(); });
  document.getElementById('btn-collection-to-shop').addEventListener('click', () => { activeTab = 'shop'; renderNav(); });
  document.getElementById('btn-map-kingdom').addEventListener('click', () => { mapMode = 'kingdom'; activeRegionIdx = null; renderHome(); });
  document.getElementById('btn-map-worldtour').addEventListener('click', () => { mapMode = 'worldtour'; activeWtRegionIdx = null; renderHome(); });
  document.getElementById('btn-shop-dogs').addEventListener('click', () => { shopSection = 'dogs'; renderShop(); });
  document.getElementById('btn-shop-badges').addEventListener('click', () => { shopSection = 'badges'; renderShop(); });
  document.getElementById('shop-show-owned-toggle').addEventListener('change', e => { shopShowOwned = !!e.target.checked; renderShop(); });
  document.getElementById('btn-col-dogs').addEventListener('click', () => { collectionSection = 'dogs'; renderCollection(); });
  document.getElementById('btn-col-badges').addEventListener('click', () => { collectionSection = 'badges'; renderCollection(); });
  document.getElementById('btn-col-postcards').addEventListener('click', () => { collectionSection = 'postcards'; renderCollection(); });
  document.getElementById('btn-claim-incoming-cheer').addEventListener('click', claimIncomingCheer);
  document.getElementById('detail-modal-close').addEventListener('click', () => document.getElementById('detail-modal').classList.add('hidden'));
  document.getElementById('detail-modal').addEventListener('click', e => {
    if (e.target.id === 'detail-modal') document.getElementById('detail-modal').classList.add('hidden');
  });
  const btnEvClaim = document.getElementById('btn-event-badge-claim');
  if (btnEvClaim) btnEvClaim.addEventListener('click', () => closeActiveCelebrationModal(false));
  const btnEvView = document.getElementById('btn-event-badge-view');
  if (btnEvView) btnEvView.addEventListener('click', () => closeActiveCelebrationModal(true));
  const btnEvSparkle = document.getElementById('btn-event-badge-sparkle');
  if (btnEvSparkle) btnEvSparkle.addEventListener('click', () => { playTone('fanfare'); celebrateConfetti(true); });
  document.getElementById('btn-pk-save-room').addEventListener('click', () => {
    const val = document.getElementById('pk-room-input').value.trim();
    if (!val) { showToast('⚠️', '請輸入房間代碼'); return; }
    pkRoomId = val;
    try { localStorage.setItem('puppy_pk_room_v1', val); } catch (e) {}
    showToast('🔗', `已切換房間：${val}`, '正在同步最新步數…');
    runPkSync(true);
  });
  document.getElementById('btn-pk-refresh').addEventListener('click', () => {
    runPkSync(true);
    showToast('🔄', '正在刷新 PK 排行榜…');
  });
  runPkSync(true);
  startPkPolling();
        document.getElementById('home-go-ach').addEventListener('click', () => { activeTab = 'achievements'; renderNav(); });

  document.getElementById('sound-toggle').addEventListener('click', () => {
    state.soundOn = !state.soundOn; saveState(); renderHome(); if (state.soundOn) playTone('step');
  });

  const openProfile = () => { renderProfileModal(); document.getElementById('profile-modal').classList.remove('hidden'); };
  document.getElementById('btn-open-profile').addEventListener('click', openProfile);
  document.getElementById('btn-open-profile-2').addEventListener('click', openProfile);
  document.getElementById('profile-modal-close').addEventListener('click', () => document.getElementById('profile-modal').classList.add('hidden'));
  document.getElementById('profile-rename-btn').addEventListener('click', () => {
    const val = document.getElementById('profile-rename-input').value.trim();
    if (!val) return;
    state.name = val; saveState(); renderProfileModal(); renderHome();
    showToast('✅', `已將暱稱改為「${val}」`);
  });

  const triggerPetDog = () => {
    playTone('pet');
    triggerWalkAnim();
    const today = getTodayStr();
    if (state.petDate !== today) {
      state.petDate = today;
      state.petCountToday = 0;
    }
    state.petCountToday = (state.petCountToday || 0) + 1;
    const line = SPEECH_LINES.pet[Math.floor(Math.random() * SPEECH_LINES.pet.length)];
    document.getElementById('dog-speech').textContent = line;
    saveState();
    if (typeof renderDailyQuests === 'function') renderDailyQuests();
  };
  document.getElementById('dog-stage').addEventListener('click', triggerPetDog);
  document.getElementById('bgm-toggle').addEventListener('click', () => {
    state.bgmOn = !state.bgmOn;
    saveState();
    syncBgmUI();
    showToast(state.bgmOn ? '🎵' : '🔇', state.bgmOn ? '已開啟 Golden Hour Stroll 療癒 Lo-Fi 背景音' : '已關閉背景音樂');
  });
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopBgmLoop();
      else if (state.bgmOn) startBgmLoop();
    });
  }

  document.getElementById('entry-date-input').addEventListener('change', e => {
    if (e.target.value) {
      selectedEntryDate = e.target.value;
      if (typeof loadTaiwanHolidaysForYear === 'function') loadTaiwanHolidaysForYear(selectedEntryDate.slice(0, 4));
      renderHome();
    }
  });
  document.getElementById('btn-date-today').addEventListener('click', () => { selectedEntryDate = getTodayStr(); renderHome(); showToast('📅', '已切換至今天'); });
  document.getElementById('btn-date-yesterday').addEventListener('click', () => { selectedEntryDate = addDaysStr(getTodayStr(), -1); renderHome(); showToast('📆', `已切換至昨天 (${selectedEntryDate})`); });
  document.getElementById('btn-jump-yesterday').addEventListener('click', () => {
    selectedEntryDate = addDaysStr(getTodayStr(), -1); activeTab = 'home'; renderAll();
    document.getElementById('step-entry-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('custom-steps-form').addEventListener('submit', e => {
    e.preventDefault();
    const input = document.getElementById('custom-steps-input');
    const val = parseInt(input.value, 10);
    if (!Number.isFinite(val) || val < 0) { showToast('⚠️', '請輸入有效的步數數字'); return; }
    setStepsForDate(selectedEntryDate, val, 'set');
    input.value = '';
  });

  document.getElementById('btn-claim-all').addEventListener('click', () => {
    const m = computeMetrics();
    const claimable = ACHIEVEMENTS.filter(a => (m[a.metric] || 0) >= a.target && !state.claimedAchievements.includes(a.id));
    if (claimable.length === 0) return;
    let total = 0;
    claimable.forEach(a => { state.claimedAchievements.push(a.id); total += a.reward; });
    state.coins += total; playTone('ach'); celebrateConfetti(true);
    showToast('🎁', `已一鍵領取 ${claimable.length} 個獎勵！`, `共獲得 +${total} 🌰 橡果`);
    saveState(); renderAll();
  });

  document.getElementById('reminder-alert-dismiss').addEventListener('click', () => {
    state.lastReminderDate = getTodayStr();
    document.getElementById('reminder-alert-banner').classList.add('hidden');
    saveState();
  });
  document.getElementById('reminder-toggle').addEventListener('change', e => {
    state.reminderEnabled = e.target.checked; saveState(); checkDailyReminder();
    showToast(state.reminderEnabled ? '🌙' : '🔕', state.reminderEnabled ? `已開啟每日 ${state.reminderTime} 提醒` : '已關閉每日提醒');
  });
  document.getElementById('reminder-time-input').addEventListener('change', e => {
    if (e.target.value) { state.reminderTime = e.target.value; saveState(); checkDailyReminder(); showToast('⏰', `已設定提醒時間為 ${state.reminderTime}`); }
  });
  document.getElementById('btn-request-notif').addEventListener('click', () => {
    if (typeof Notification === 'undefined') { showToast('💡', '改用頁內提醒＋手機鬧鐘最穩定'); return; }
    try { Notification.requestPermission().then(() => renderSettings()); } catch (e) { showToast('💡', '請在瀏覽器設定開啟通知'); }
  });

  const goalModal = document.getElementById('goal-modal');
  const goalSlider = document.getElementById('goal-slider');
  document.getElementById('btn-edit-goal').addEventListener('click', () => {
    goalSlider.value = state.dailyGoal;
    document.getElementById('goal-slider-val').textContent = state.dailyGoal.toLocaleString();
    document.getElementById('goal-slider-km').textContent = (state.dailyGoal * STEP_TO_KM).toFixed(1);
    goalModal.classList.remove('hidden');
  });
  goalSlider.addEventListener('input', () => {
    const v = Number(goalSlider.value);
    document.getElementById('goal-slider-val').textContent = v.toLocaleString();
    document.getElementById('goal-slider-km').textContent = (v * STEP_TO_KM).toFixed(1);
  });
  document.getElementById('goal-modal-close').addEventListener('click', () => goalModal.classList.add('hidden'));
  document.getElementById('goal-save-btn').addEventListener('click', () => {
    state.dailyGoal = Number(goalSlider.value); goalModal.classList.add('hidden');
    checkNewAchievements(); saveState(); renderAll();
    showToast('🎯', '已更新每日步數目標', `${state.dailyGoal.toLocaleString()} 步 / 天`);
  });

  async function forceReloadLatest() {
  const ok = confirm('要強制重新抓取最新版本嗎？\n（會清除瀏覽器頁面快取並重新整理，你的步數、橡果與狗狗存檔都會完整保留！）');
  if (!ok) return;
  try {
    if (typeof caches !== 'undefined' && caches.keys) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if (typeof navigator !== 'undefined' && navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch (e) {}
  try {
    const u = new URL(window.location.href);
    u.searchParams.set('v', String(Date.now()));
    window.location.replace(u.toString());
  } catch (e) {
    if (typeof window !== 'undefined' && window.location && window.location.reload) {
      window.location.reload();
    }
  }
}

async function cloudBackupFullProfile() {
  const room = (pkRoomId || '').trim();
  if (!room) { showToast('⚠️', '尚未設定情侶同步房間'); return; }
  try {
    const pid = rootStore.activeProfileId;
    const payload = {
      playerId: pid,
      appVersion: APP_VERSION,
      updatedAt: Date.now(),
      fullStateJson: JSON.stringify(state)
    };
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/rooms/${encodeURIComponent(room)}/backups/${encodeURIComponent(pid)}`;
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: toFirestoreFields(payload) })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showToast('☁️', '完整存檔已備份到雲端！', `${state.name || pid} · 換手機也能還原`);
  } catch (e) {
    showToast('⚠️', '雲端備份失敗，請稍後再試', String(e.message || e));
  }
}

async function cloudRestoreFullProfile() {
  const room = (pkRoomId || '').trim();
  if (!room) { showToast('⚠️', '尚未設定情侶同步房間'); return; }
  try {
    const pid = rootStore.activeProfileId;
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/rooms/${encodeURIComponent(room)}/backups/${encodeURIComponent(pid)}`;
    const res = await fetch(url);
    if (res.status === 404) { showToast('ℹ️', '雲端尚無這個角色的完整備份', '請先點「備份完整存檔到雲端」'); return; }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const doc = await res.json();
    const rawJson = doc && doc.fields && doc.fields.fullStateJson && doc.fields.fullStateJson.stringValue;
    const tsRaw = doc && doc.fields && doc.fields.updatedAt && Number(doc.fields.updatedAt.integerValue || 0);
    if (!rawJson) { showToast('⚠️', '雲端備份內容為空'); return; }
    const parsed = JSON.parse(rawJson);
    const dtLabel = tsRaw ? new Date(tsRaw).toLocaleString('zh-TW') : '未知時間';
    const dogCnt = Array.isArray(parsed.ownedItems) ? parsed.ownedItems.length : 0;
    if (!confirm(`確定要從雲端還原「${state.name || pid}」的存檔嗎？\n備份時間：${dtLabel}\n已購買項目數：${dogCnt}\n（會覆蓋目前本機的此角色紀錄）`)) return;
    rootStore.profiles[pid] = parsed;
    ensureProfileV4(rootStore.profiles[pid], pid);
    state = rootStore.profiles[pid];
    mapMode = null; activeRegionIdx = null; activeWtRegionIdx = null;
    if (typeof checkMonthlyStreakShield === 'function') checkMonthlyStreakShield();
    if (typeof checkAutoStreakShield === 'function') checkAutoStreakShield();
    saveState();
    renderAll();
    showToast('✅', '已從雲端還原完整存檔！', dtLabel);
    check2027CommemorativeBadge();
    if (typeof checkWeekendLoginNotice === 'function') checkWeekendLoginNotice();
  } catch (e) {
    showToast('⚠️', '雲端還原失敗', String(e.message || e));
  }
}

document.getElementById('btn-export-backup').addEventListener('click', exportProfileBackup);
const btnForceHdr = document.getElementById('btn-force-update');
if (btnForceHdr) btnForceHdr.addEventListener('click', forceReloadLatest);
const btnForceCard = document.getElementById('btn-force-update-card');
if (btnForceCard) btnForceCard.addEventListener('click', forceReloadLatest);
const btnCloudBak = document.getElementById('btn-cloud-backup');
if (btnCloudBak) btnCloudBak.addEventListener('click', cloudBackupFullProfile);
const btnCloudRes = document.getElementById('btn-cloud-restore');
if (btnCloudRes) btnCloudRes.addEventListener('click', cloudRestoreFullProfile);
  document.getElementById('input-import-backup').addEventListener('change', e => {
    const file = e.target.files?.[0]; if (file) importProfileBackup(file); e.target.value = '';
  });
}

function check2027CommemorativeBadge() {
  ensureProfileV4(state);
  const badgeId = 'badge_2027_taipei101';
  const year = new Date().getFullYear();
  if (year !== 2027) return false;
  if (state.awardedEventBadges.includes(badgeId)) return false;
  if (!state.ownedBadges.includes(badgeId)) {
    state.ownedBadges.push(badgeId);
  }
  state.awardedEventBadges.push(badgeId);
  checkNewAchievements();
  saveState();
  renderAll();
  enqueueCelebrationModal({
    pill: '✨ 2027 年度登入限定驚喜 ✨',
    title: '🎆 2027 新年快樂！',
    subtitle: `專屬頒發給在 2027 年度登入的「${state.name}」✨`,
    imageSrc: BADGE_IMGS[badgeId],
    itemTitle: '🏅 2027 新年限定紀念徽章',
    desc: '以台北 101 璀璨跨年煙火打造，紀念你在 2027 年與小狗一起踏出的每一步！徽章已自動珍藏進你的「💖 收藏 → 紀念徽章」。',
    claimLabel: '🎉 開心收下 2027 紀念徽章',
    showBadgeCabinetBtn: true,
    sound: 'fanfare',
    confetti: true,
    extraConfetti: true,
    toastOnClose: {
      icon: '🏅',
      title: '已收藏「2027 新年限定紀念徽章」！',
      sub: '隨時可在「💖 收藏 → 紀念徽章」放大欣賞'
    }
  });
  return true;
}

try { bindEvents(); } catch (e) { console.error('[PuppyWalk] bindEvents error:', e); }
try { if (typeof checkMonthlyStreakShield === 'function') checkMonthlyStreakShield(); } catch (e) { console.error('[PuppyWalk] checkMonthlyStreakShield error:', e); }
try { if (typeof checkAutoStreakShield === 'function') checkAutoStreakShield(); } catch (e) { console.error('[PuppyWalk] checkAutoStreakShield error:', e); }
try { renderAll(); } catch (e) { console.error('[PuppyWalk] renderAll error:', e); }
try { check2027CommemorativeBadge(); } catch (e) { console.error('[PuppyWalk] check2027CommemorativeBadge error:', e); }
try { if (typeof checkBonusDayLoginNotice === 'function') checkBonusDayLoginNotice(); } catch (e) { console.error('[PuppyWalk] checkBonusDayLoginNotice error:', e); }
try { if (typeof loadTaiwanHolidaysForYear === 'function') loadTaiwanHolidaysForYear(new Date().getFullYear()); } catch (e) { console.error('[PuppyWalk] loadTaiwanHolidaysForYear error:', e); }
setInterval(checkDailyReminder, 60000);
