// =========================================================================
// FIREBASE FIRESTORE CLOUD SYNC (REAL-TIME COUPLE PK: ahq-yoyo-520)
// =========================================================================
const FIREBASE_PROJECT_ID = 'puppy-walk-7354e';
const DEFAULT_PK_ROOM = 'ahq-yoyo-520';
let pkRoomId = DEFAULT_PK_ROOM;
try { pkRoomId = localStorage.getItem('puppy_pk_room_v1') || DEFAULT_PK_ROOM; } catch (e) {}
let pkPlayers = [];
let pkSyncStatus = 'idle'; // idle | syncing | ok | error
let pkSyncError = '';
let pkLastSyncTime = '';
let pkUploadTimer = null;
let pkPollTimer = null;

function getWeekDatesByOffset(weekOffset = 0) {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon...
  const diffToMon = (day === 0 ? -6 : 1 - day) + weekOffset * 7;
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const arr = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    arr.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
  }
  return arr;
}

function getCurrentWeekDates() {
  return getWeekDatesByOffset(0);
}

function getPreviousWeekDates() {
  return getWeekDatesByOffset(-1);
}

function getWorldTourProgress(totalSteps) {
  if (totalSteps < BASE_KINGDOM_MAX) {
    return { unlocked: false, wtSteps: 0, lap: 0, lapPos: 0, regionIdx: 0, region: WORLD_TOUR_REGIONS[0] };
  }
  const wtSteps = totalSteps - BASE_KINGDOM_MAX;
  const lap = Math.floor(wtSteps / WORLD_TOUR_LAP_STEPS) + 1;
  const lapPos = wtSteps % WORLD_TOUR_LAP_STEPS;
  let rIdx = 0;
  for (let i = 0; i < WORLD_TOUR_REGIONS.length; i++) {
    if (lapPos >= WORLD_TOUR_REGIONS[i].offset) rIdx = i;
  }
  return { unlocked: true, wtSteps, lap, lapPos, regionIdx: rIdx, region: WORLD_TOUR_REGIONS[rIdx] };
}

function getCurrentStopName(totalSteps) {
  if (totalSteps >= BASE_KINGDOM_MAX) {
    const wt = getWorldTourProgress(totalSteps);
    const rel = wt.lapPos - wt.region.offset;
    let cur = `${wt.region.icon} ${wt.region.shortName}`;
    for (const st of wt.region.stops) {
      if (rel >= st.delta) cur = `${st.icon} ${st.name}（第${wt.lap}週目）`;
    }
    return cur;
  }
  let cur = '🏠 小狗窩起點';
  if (typeof REGIONS !== 'undefined') {
    for (const r of REGIONS) {
      for (const st of r.stops) {
        if (totalSteps >= st.steps) cur = `${st.icon} ${st.name}`;
      }
    }
  }
  return cur;
}

function buildLocalPlayerPayload() {
  const m = computeMetrics();
  const weekDates = getCurrentWeekDates();
  const prevWeekDates = getPreviousWeekDates();
  const weekMap = {};
  let weeklySteps = 0;
  let weeklyGoalDays = 0;
  for (const d of weekDates) {
    const v = Number((state.stepsByDate && state.stepsByDate[d]) || 0);
    weekMap[d] = v;
    weeklySteps += v;
    if (v >= (state.dailyGoal || 8000)) weeklyGoalDays++;
  }
  let prevWeeklySteps = 0;
  for (const d of prevWeekDates) {
    prevWeeklySteps += Number((state.stepsByDate && state.stepsByDate[d]) || 0);
  }
  const ownedTotal = SHOP_ITEMS.filter(i => i.price === 0 || (state.ownedItems || []).includes(i.id)).length;
  return {
    playerId: rootStore.activeProfileId,
    name: state.name || (rootStore.activeProfileId === 'white' ? '小白' : '小金毛'),
    equippedSkin: getActiveSkinId(),
    todaySteps: m.todaySteps,
    totalSteps: m.totalSteps,
    weeklySteps,
    weeklyGoalDays,
    prevWeekKey: prevWeekDates[0],
    prevWeeklySteps,
    currentStreak: m.currentStreak,
    bestStreak: m.bestStreak,
    ownedTotal,
    stopName: getCurrentStopName(m.totalSteps),
    weekKey: weekDates[0],
    weekStepsJson: JSON.stringify(weekMap),
    outboxCheersJson: JSON.stringify((state.outboxCheers || []).slice(-12)),
    updatedAt: Date.now()
  };
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'number' && Number.isFinite(v)) fields[k] = { integerValue: String(Math.round(v)) };
    else fields[k] = { stringValue: String(v ?? '') };
  }
  return fields;
}

function fromFirestoreDoc(doc) {
  const f = doc.fields || {};
  const getStr = (k, def = '') => (f[k] && f[k].stringValue !== undefined ? f[k].stringValue : def);
  const getNum = (k, def = 0) => {
    if (!f[k]) return def;
    if (f[k].integerValue !== undefined) return Number(f[k].integerValue);
    if (f[k].doubleValue !== undefined) return Number(f[k].doubleValue);
    return def;
  };
  let weekMap = {};
  try { weekMap = JSON.parse(getStr('weekStepsJson', '{}')); } catch (e) {}
  let outboxCheers = [];
  try { outboxCheers = JSON.parse(getStr('outboxCheersJson', '[]')); if (!Array.isArray(outboxCheers)) outboxCheers = []; } catch (e) { outboxCheers = []; }
  return {
    playerId: getStr('playerId', ''),
    name: getStr('name', '小狗夥伴'),
    equippedSkin: getStr('equippedSkin', 'classic_golden'),
    todaySteps: getNum('todaySteps', 0),
    totalSteps: getNum('totalSteps', 0),
    weeklySteps: getNum('weeklySteps', 0),
    weeklyGoalDays: getNum('weeklyGoalDays', 0),
    prevWeekKey: getStr('prevWeekKey', ''),
    prevWeeklySteps: getNum('prevWeeklySteps', 0),
    currentStreak: getNum('currentStreak', 0),
    bestStreak: getNum('bestStreak', 0),
    ownedTotal: getNum('ownedTotal', 2),
    stopName: getStr('stopName', '🏠 小狗窩起點'),
    weekKey: getStr('weekKey', ''),
    weekMap,
    outboxCheers,
    updatedAt: getNum('updatedAt', 0)
  };
}

async function syncUploadMyProfile() {
  const room = (pkRoomId || '').trim();
  if (!room) return;
  const payload = buildLocalPlayerPayload();
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/rooms/${encodeURIComponent(room)}/players/${encodeURIComponent(payload.playerId)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: toFirestoreFields(payload) })
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

async function syncFetchRoomPlayers() {
  const room = (pkRoomId || '').trim();
  if (!room) return [];
  const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/rooms/${encodeURIComponent(room)}/players`;
  const res = await fetch(url, { method: 'GET' });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return (data.documents || []).map(fromFirestoreDoc);
}

async function runPkSync(uploadFirst = true) {
  const room = (pkRoomId || '').trim();
  if (!room) { pkSyncStatus = 'error'; pkSyncError = '請輸入房間代碼'; renderPK(); return; }
  pkSyncStatus = 'syncing';
  pkSyncError = '';
  renderPKStatusOnly();
  try {
    if (uploadFirst) await syncUploadMyProfile();
    const remote = await syncFetchRoomPlayers();
    const currentWeekKey = getCurrentWeekDates()[0];
    const prevWeekKey = getPreviousWeekDates()[0];
    // Preserve previous week's final steps while normalizing stale current-week data
    pkPlayers = remote.map(p => {
      let resolvedPrevSteps = 0;
      if (p.weekKey === prevWeekKey) resolvedPrevSteps = Number(p.weeklySteps || 0);
      else if (p.prevWeekKey === prevWeekKey) resolvedPrevSteps = Number(p.prevWeeklySteps || 0);
      if (p.weekKey !== currentWeekKey) {
        return { ...p, weeklySteps: 0, weeklyGoalDays: 0, weekMap: {}, prevWeekKey, prevWeeklySteps: resolvedPrevSteps };
      }
      return { ...p, prevWeekKey, prevWeeklySteps: resolvedPrevSteps };
    });
    pkSyncStatus = 'ok';
    const now = new Date();
    pkLastSyncTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  } catch (e) {
    pkSyncStatus = 'error';
    pkSyncError = '目前無法連線雲端（請確認網路與 Firestore 規則）';
  }
  renderPK();
  if (typeof renderHome === 'function') renderHome();
}

function getPartnerLiveProfile() {
  const myId = rootStore.activeProfileId;
  const remotePartner = (pkPlayers || []).find(p => p.playerId && p.playerId !== myId);
  if (remotePartner) {
    return {
      playerId: remotePartner.playerId,
      name: remotePartner.name || (remotePartner.playerId === 'white' ? '小白' : '小金毛'),
      equippedSkin: SKIN_IMGS[remotePartner.equippedSkin] ? remotePartner.equippedSkin : (remotePartner.playerId === 'white' ? 'classic_white' : 'classic_golden'),
      weeklySteps: Number(remotePartner.weeklySteps || 0),
      isLiveSynced: true
    };
  }
  const otherId = myId === 'white' ? 'golden' : 'white';
  const localOther = rootStore.profiles && rootStore.profiles[otherId];
  if (localOther) {
    return {
      playerId: otherId,
      name: localOther.name || (otherId === 'white' ? '小白' : '小金毛'),
      equippedSkin: getActiveSkinId(localOther),
      weeklySteps: 0,
      isLiveSynced: false
    };
  }
  return null;
}

function schedulePkUpload() {
  if (pkUploadTimer) clearTimeout(pkUploadTimer);
  pkUploadTimer = setTimeout(() => {
    runPkSync(true);
  }, 900);
}

function formatTimeAgo(ts) {
  if (!ts) return '尚未同步';
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diff < 60) return '剛剛';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分鐘前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小時前`;
  return `${Math.floor(diff / 86400)} 天前`;
}

function renderPKStatusOnly() {
  const badge = document.getElementById('pk-status-badge');
  if (!badge) return;
  if (pkSyncStatus === 'ok') {
    badge.className = 'text-[11px] font-extrabold bg-sageLight border border-sage/50 text-sageDark px-2.5 py-1 rounded-full shrink-0';
    badge.textContent = '🟢 已連線雲端';
  } else if (pkSyncStatus === 'syncing') {
    badge.className = 'text-[11px] font-extrabold bg-goldLight border border-gold/50 text-cocoa px-2.5 py-1 rounded-full shrink-0';
    badge.textContent = '🔄 同步中…';
  } else if (pkSyncStatus === 'error') {
    badge.className = 'text-[11px] font-extrabold bg-peachLight border border-peach/60 text-berry px-2.5 py-1 rounded-full shrink-0';
    badge.textContent = '🟠 離線模式';
  } else {
    badge.className = 'text-[11px] font-extrabold bg-cream border border-[#E6D7C3] text-cocoaSoft px-2.5 py-1 rounded-full shrink-0';
    badge.textContent = '⚪ 準備連線';
  }
}

function getMergedPkPlayers() {
  const me = buildLocalPlayerPayload();
  me.weekMap = JSON.parse(me.weekStepsJson || '{}');
  const mergedMap = new Map();
  for (const p of pkPlayers) {
    if (p.playerId) mergedMap.set(p.playerId, p);
  }
  mergedMap.set(me.playerId, me);
  const players = Array.from(mergedMap.values()).sort((a, b) => (b.weeklySteps - a.weeklySteps) || (b.totalSteps - a.totalSteps));
  return { me, players };
}

function evaluateLastWeekPkSettlement(players, myId) {
  const prevWeekDates = getPreviousWeekDates();
  const prevWeekKey = prevWeekDates[0];
  const mePlayer = players.find(p => p.playerId === myId);
  const partnerPlayer = players.find(p => p.playerId && p.playerId !== myId);
  if (!mePlayer || !partnerPlayer) {
    return { ready: false, prevWeekDates, prevWeekKey };
  }
  const myPrevSteps = Number(mePlayer.prevWeeklySteps || 0);
  const partnerPrevSteps = Number(partnerPlayer.prevWeeklySteps || 0);
  const hasActivity = myPrevSteps > 0 || partnerPrevSteps > 0;
  const isTie = myPrevSteps === partnerPrevSteps;
  const isLeader = myPrevSteps >= partnerPrevSteps;
  const reward = isLeader ? PK_WEEKLY_WINNER_REWARD : PK_WEEKLY_RUNNERUP_REWARD;
  const claimed = (state.claimedPkWeeks || []).includes(prevWeekKey);
  return {
    ready: true,
    hasActivity,
    prevWeekDates,
    prevWeekKey,
    mePlayer,
    partnerPlayer,
    myPrevSteps,
    partnerPrevSteps,
    isTie,
    isLeader,
    reward,
    claimed
  };
}

function renderPK() {
  const roomInput = document.getElementById('pk-room-input');
  if (!roomInput) return;
  if (document.activeElement !== roomInput) roomInput.value = pkRoomId;
  renderPKStatusOnly();

  const weekDates = getCurrentWeekDates();
  const fmt = d => d.slice(5).replace('-', '/');
  const syncEl = document.getElementById('pk-last-sync');
  const baseWeekTxt = `本週統計：${fmt(weekDates[0])}（一）～ ${fmt(weekDates[6])}（日）`;
  syncEl.textContent = pkSyncError
    ? `${baseWeekTxt} · ${pkSyncError}`
    : (pkLastSyncTime ? `${baseWeekTxt} · 最後同步 ${pkLastSyncTime}` : `${baseWeekTxt} · 點「刷新」抓最新進度`);

  // Build display list (always include self live so UI is never blank even offline!)
  const { me, players } = getMergedPkPlayers();

  const banner = document.getElementById('pk-champion-banner');
  const tug = document.getElementById('pk-tug-bar');
  if (players.length < 2) {
    banner.innerHTML = '💌 目前只有你自己在房間喔！快請另一半打開網頁、切換到另一個角色（小金毛／小白）並填步數，就會自動加入 PK 囉！';
    tug.innerHTML = '';
  } else {
    const p1 = players[0], p2 = players[1];
    const diff = p1.weeklySteps - p2.weeklySteps;
    if (diff === 0) {
      banner.innerHTML = `🤝 本週平手！（都是 ${p1.weeklySteps.toLocaleString()} 步）快去散步搶第一名！`;
    } else {
      banner.innerHTML = `👑 本週領先：<span class="text-berry">${p1.name}</span>（領先 ${p2.name} <strong>${diff.toLocaleString()}</strong> 步！）`;
    }
    const sum = Math.max(1, p1.weeklySteps + p2.weeklySteps);
    const pct1 = Math.max(10, Math.min(90, Math.round((p1.weeklySteps / sum) * 100)));
    const pct2 = 100 - pct1;
    tug.innerHTML = `
      <div class="flex justify-between text-xs font-black text-cocoa">
        <span>👑 ${p1.name}：${p1.weeklySteps.toLocaleString()} 步</span>
        <span>${p2.name}：${p2.weeklySteps.toLocaleString()} 步</span>
      </div>
      <div class="w-full h-4 rounded-full overflow-hidden flex bg-creamDark border border-[#E6D7C3]">
        <div class="bg-sageDark transition-all duration-500" style="width:${pct1}%"></div>
        <div class="bg-peach transition-all duration-500" style="width:${pct2}%"></div>
      </div>`;
  }

  // Last Week PK Settlement Reward (Leader +1,000 / Runner-up +800)
  const myId = me.playerId;
  const settlementBox = document.getElementById('pk-weekly-settlement-box');
  if (settlementBox) {
    const settlement = evaluateLastWeekPkSettlement(players, myId);
    if (settlement.ready && settlement.hasActivity) {
      const prevRange = `${fmt(settlement.prevWeekDates[0])}（一）～ ${fmt(settlement.prevWeekDates[6])}（日）`;
      const roleLabel = settlement.isTie
        ? '🤝 上週平手同享冠軍'
        : (settlement.isLeader ? '👑 上週領先者（冠軍）' : '🐾 上週努力散步獎（落後者）');
      const rewardStr = settlement.reward.toLocaleString();
      settlementBox.classList.remove('hidden');
      settlementBox.innerHTML = `
        <div class="rounded-2xl p-3.5 border-2 ${settlement.claimed ? 'bg-sageLight/50 border-sage/40' : 'bg-gradient-to-br from-[#FFF9EB] to-[#FDECE5]/60 border-gold/70'} space-y-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="text-xs font-black text-cocoa">${roleLabel}</div>
            <span class="text-[10px] font-extrabold text-cocoaSoft">上週 ${prevRange}</span>
          </div>
          <div class="flex items-center justify-between text-[11px] font-bold text-cocoaSoft bg-white/80 rounded-xl px-3 py-1.5 border border-[#EFE3D3]">
            <span>${settlement.mePlayer.name}：<strong>${settlement.myPrevSteps.toLocaleString()}</strong> 步</span>
            <span>${settlement.partnerPlayer.name}：<strong>${settlement.partnerPrevSteps.toLocaleString()}</strong> 步</span>
          </div>
          ${settlement.claimed
            ? `<div class="text-center text-xs font-extrabold text-sageDark py-1">✅ 已領取上週 PK 結算獎勵（+${rewardStr} 🌰）</div>`
            : `<button id="btn-claim-pk-weekly" type="button" class="w-full press-btn-gold bg-gold hover:brightness-95 text-cocoa font-black text-xs sm:text-sm py-2.5 rounded-2xl shadow-btnGold transition">🎁 領取上週 PK 獎勵（+${rewardStr} 🌰）</button>`
          }
        </div>`;
      const claimPkBtn = document.getElementById('btn-claim-pk-weekly');
      if (claimPkBtn) claimPkBtn.addEventListener('click', claimWeeklyPkReward);
    } else {
      settlementBox.classList.add('hidden');
      settlementBox.innerHTML = '';
    }
  }

  // Check incoming cheers from partner (race-free via partner's outboxCheers!)
  const partnerCheers = [];
  for (const p of pkPlayers) {
    if (p.playerId && p.playerId !== myId && Array.isArray(p.outboxCheers)) {
      for (const c of p.outboxCheers) {
        if (c && c.id) partnerCheers.push({ ...c, senderName: p.name || '夥伴', senderSkin: p.equippedSkin });
      }
    }
  }
  partnerCheers.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const unseen = partnerCheers.find(c => !(state.seenCheerIds || []).includes(c.id));
  const cheerBanner = document.getElementById('cheer-alert-banner');
  if (unseen) {
    pendingIncomingCheer = unseen;
    cheerBanner.classList.remove('hidden');
    document.getElementById('cheer-alert-emoji').textContent = unseen.emoji || '💌';
    document.getElementById('cheer-alert-title').textContent = `${unseen.senderName} 對你使用了「${unseen.label}」！`;
    const canReward = getCheerRewardRemaining() > 0;
    document.getElementById('cheer-alert-sub').textContent = canReward
      ? `${unseen.msg}（點擊領取 +${CHEER_REWARD_ACORNS} 🌰）`
      : unseen.msg;
  } else {
    pendingIncomingCheer = null;
    cheerBanner.classList.add('hidden');
  }

  // Co-op 3-Stage Weekly Combined Goal (100k: +2000, 125k: +1500, 150k: +1500)
  const combinedWeekly = players.reduce((acc, p) => acc + Number(p.weeklySteps || 0), 0);
  const maxCoopTarget = COOP_WEEKLY_STAGES[COOP_WEEKLY_STAGES.length - 1].target;
  const coopPct = Math.min(100, Math.round((combinedWeekly / maxCoopTarget) * 100));
  const currentWeekKey = weekDates[0];
  const claimedCount = COOP_WEEKLY_STAGES.filter(st => isCoopStageClaimed(currentWeekKey, st.id)).length;
  const nextStage = COOP_WEEKLY_STAGES.find(st => combinedWeekly < st.target) || null;
  document.getElementById('coop-goal-badge').textContent = claimedCount === COOP_WEEKLY_STAGES.length
    ? '全階段已領獎 ✅'
    : `已領 ${claimedCount}/${COOP_WEEKLY_STAGES.length} 階段`;
  const coopBox = document.getElementById('coop-track-box');
  const dogA = players[0];
  const dogB = players[1] || null;
  const pctA = Math.max(4, Math.min(95, (Number(dogA.weeklySteps || 0) / maxCoopTarget) * 100));
  let pctB = dogB ? Math.max(4, Math.min(95, (Number(dogB.weeklySteps || 0) / maxCoopTarget) * 100)) : 0;
  // Prevent overlapping pins when both players have nearly identical steps
  if (dogB && Math.abs(pctA - pctB) < 6) {
    pctB = Math.max(4, pctA - 6.5);
  }
  const hasStrictLeader = dogB ? Number(dogA.weeklySteps || 0) > Number(dogB.weeklySteps || 0) : Number(dogA.weeklySteps || 0) > 0;
  const milestoneTicksHtml = COOP_WEEKLY_STAGES.map(st => {
    const pct = Math.min(100, (st.target / maxCoopTarget) * 100);
    const reached = combinedWeekly >= st.target;
    return `<div class="absolute top-0 bottom-0 w-0.5 ${reached ? 'bg-white/90' : 'bg-[#D6C5B0]'}" style="left:${pct}%" title="${st.label}"></div>`;
  }).join('');
  coopBox.innerHTML = `
    <div class="flex justify-between text-[11px] font-black text-cocoa flex-wrap gap-1">
      <span>合力步數：${combinedWeekly.toLocaleString()} / ${maxCoopTarget.toLocaleString()} 步</span>
      <span>${nextStage ? `距 ${nextStage.label} 還差 ${(nextStage.target - combinedWeekly).toLocaleString()} 步` : '🎉 三階段全制霸！'}</span>
    </div>
    <div class="relative pt-11 pb-1">
      ${dogB ? `
        <div class="absolute top-2 -translate-x-1/2 z-10 flex flex-col items-center transition-all duration-700" style="left: ${pctB.toFixed(1)}%;" title="${dogB.name}：${Number(dogB.weeklySteps || 0).toLocaleString()} 步">
          <div class="w-8 h-8 rounded-full bg-white border-2 border-peach overflow-hidden shadow-sm">${buildPuppySVG(SKIN_IMGS[dogB.equippedSkin] ? dogB.equippedSkin : 'classic_white', true)}</div>
        </div>` : ''}
      <div class="absolute top-0 -translate-x-1/2 z-20 flex flex-col items-center transition-all duration-700" style="left: ${pctA.toFixed(1)}%;" title="${dogA.name}：${Number(dogA.weeklySteps || 0).toLocaleString()} 步">
        ${hasStrictLeader ? `<span class="text-[11px] leading-none -mb-0.5 drop-shadow-sm">👑</span>` : `<span class="h-3"></span>`}
        <div class="w-8 h-8 rounded-full bg-white border-2 ${hasStrictLeader ? 'border-gold ring-2 ring-gold/40' : 'border-sageDark'} overflow-hidden shadow-sm">${buildPuppySVG(SKIN_IMGS[dogA.equippedSkin] ? dogA.equippedSkin : 'classic_golden', true)}</div>
      </div>
      <div class="relative h-4 bg-creamDark rounded-full overflow-hidden border border-[#E6D7C3]">
        <div class="h-full bg-gradient-to-r from-sage via-gold to-peach transition-all duration-700" style="width:${coopPct}%"></div>
        ${milestoneTicksHtml}
      </div>
      <div class="flex justify-between text-[10px] font-bold text-cocoaSoft/85 mt-1">
        <span>${hasStrictLeader ? '👑 ' : ''}${dogA.name} ${Number(dogA.weeklySteps || 0).toLocaleString()} 步${dogB ? ` · ${dogB.name} ${Number(dogB.weeklySteps || 0).toLocaleString()} 步` : ''}</span>
        <span>合力進度 ${coopPct}%</span>
      </div>
    </div>`;

  const stagesGrid = document.getElementById('coop-stages-grid');
  if (stagesGrid) {
    stagesGrid.innerHTML = COOP_WEEKLY_STAGES.map((st, idx) => {
      const reached = combinedWeekly >= st.target;
      const claimed = isCoopStageClaimed(currentWeekKey, st.id);
      const canClaim = reached && !claimed;
      const rem = Math.max(0, st.target - combinedWeekly);
      return `
        <div class="rounded-2xl p-2.5 border-2 text-center flex flex-col justify-between gap-2 transition ${
          claimed
            ? 'bg-sageLight/55 border-sage/50'
            : (canClaim ? 'bg-goldLight/90 border-gold shadow-sm' : 'bg-white/90 border-[#EAE0D2]')
        }">
          <div>
            <div class="text-base leading-none">${st.icon}</div>
            <div class="text-[11px] font-black text-cocoa mt-1">階段 ${idx + 1}</div>
            <div class="text-[10px] font-extrabold text-cocoaSoft">${st.label}</div>
            <div class="text-xs font-black text-[#9E6E0C] mt-0.5">+${st.reward.toLocaleString()} 🌰</div>
          </div>
          ${claimed
            ? `<div class="text-[10px] font-extrabold text-sageDark bg-white/80 rounded-xl py-1.5">✅ 已領取</div>`
            : (canClaim
                ? `<button type="button" data-claim-coop-stage="${st.id}" class="w-full press-btn-gold bg-gold hover:brightness-95 text-cocoa font-black text-[11px] py-1.5 rounded-xl shadow-btnGold transition">🎁 領取</button>`
                : `<div class="text-[10px] font-bold text-cocoaSoft/80 bg-cream rounded-xl py-1.5 px-1">差 ${(rem / 1000).toFixed(1)}k</div>`
              )
          }
        </div>`;
    }).join('');
    stagesGrid.querySelectorAll('[data-claim-coop-stage]').forEach(btn => {
      btn.addEventListener('click', () => claimCoopStage(btn.dataset.claimCoopStage));
    });
  }

  // Daily Cheers Buttons & Feed (Send capped at CHEER_DAILY_SEND_CAP per day, +10 acorns each!)
  const todayKey = getTodayStr();
  const sentToday = getCheerSendCountToday();
  const sendLimitReached = sentToday >= CHEER_DAILY_SEND_CAP;
  const usedToday = state.cheerRewardDate === todayKey ? (state.cheerRewardCountToday || 0) : 0;
  document.getElementById('cheer-daily-count').textContent = `今日打氣 ${sentToday}/${CHEER_DAILY_SEND_CAP} · 收禮 ${usedToday}/${CHEER_DAILY_REWARD_CAP}`;
  const cheerLimitNote = document.getElementById('cheer-limit-note');
  if (cheerLimitNote) {
    cheerLimitNote.classList.toggle('hidden', !sendLimitReached);
  }
  const cheerGrid = document.getElementById('cheer-buttons-grid');
  cheerGrid.innerHTML = CHEER_STICKERS.map(st => `
    <button type="button" data-send-cheer="${st.type}" ${sendLimitReached ? 'disabled' : ''} class="border rounded-2xl py-2.5 px-2 text-center transition ${
      sendLimitReached
        ? 'bg-cream/50 border-[#EAE0D2] opacity-50 cursor-not-allowed'
        : 'bg-cream hover:bg-peachLight/60 border-[#E8D8C6] active:scale-95'
    }">
      <div class="text-xl">${st.emoji}</div>
      <div class="text-[11px] font-black text-cocoa mt-0.5">${st.label}</div>
      ${sendLimitReached ? '' : `<div class="text-[10px] font-extrabold text-[#9E6E0C] mt-0.5">+${CHEER_SEND_REWARD_ACORNS} 🌰</div>`}
    </button>`).join('');
  cheerGrid.querySelectorAll('[data-send-cheer]').forEach(btn => {
    btn.addEventListener('click', () => sendCheerToPartner(btn.dataset.sendCheer));
  });

  const allFeed = [
    ...(state.outboxCheers || []).map(c => ({ ...c, isMine: true, who: `你 → 夥伴` })),
    ...partnerCheers.map(c => ({ ...c, isMine: false, who: `${c.senderName} → 你` }))
  ].sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 6);
  const cheerHistory = document.getElementById('cheer-history-box');
  if (allFeed.length === 0) {
    cheerHistory.innerHTML = `<div class="text-center text-[11px] font-bold text-cocoaSoft py-1">還沒送出過打氣貼紙～快點上面按鈕送第一個驚喜吧！</div>`;
  } else {
    cheerHistory.innerHTML = allFeed.map(c => `
      <div class="flex items-center justify-between gap-2 text-[11px]">
        <div class="min-w-0 truncate">
          <span class="mr-1">${c.emoji}</span>
          <span class="font-black ${c.isMine ? 'text-sageDark' : 'text-berry'}">${c.who}</span>
          <span class="text-cocoaSoft ml-1">「${c.label}」</span>
        </div>
        <span class="text-[10px] font-bold text-cocoaSoft/75 shrink-0">${formatTimeAgo(c.ts)}</span>
      </div>`).join('');
  }

  const lb = document.getElementById('pk-leaderboard');
  lb.innerHTML = players.map((p, idx) => {
    const isMe = p.playerId === me.playerId;
    const rankIcon = idx === 0 ? '👑' : (idx === 1 ? '🥈' : '🐾');
    const skinKey = SKIN_IMGS[p.equippedSkin] ? p.equippedSkin : 'classic_golden';
    return `
      <div class="bg-white rounded-3xl p-4 shadow-card border-2 ${idx === 0 ? 'border-gold' : 'border-[#EDE1D1]'} space-y-3">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="text-xl shrink-0">${rankIcon}</div>
            <div class="w-14 h-14 rounded-2xl bg-cream border-2 border-[#EADCC8] overflow-hidden shrink-0">
              ${buildPuppySVG(skinKey, true)}
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="text-sm sm:text-base font-black text-cocoa truncate">${p.name}</span>
                ${isMe ? `<span class="text-[10px] font-extrabold bg-royalLight text-royal px-2 py-0.5 rounded-full">你</span>` : `<span class="text-[10px] font-extrabold bg-peachLight text-berry px-2 py-0.5 rounded-full">夥伴</span>`}
              </div>
              <div class="text-[11px] font-bold text-cocoaSoft truncate mt-0.5">${p.stopName || '🏠 小狗窩起點'}</div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-[10px] font-bold text-cocoaSoft">本週步數</div>
            <div class="text-lg sm:text-xl font-black ${idx === 0 ? 'text-[#9E6E0C]' : 'text-cocoa'}">${p.weeklySteps.toLocaleString()}</div>
          </div>
        </div>
        <div class="grid grid-cols-4 gap-2 text-center bg-cream/80 rounded-2xl p-2.5 border border-[#F0E5D7]">
          <div><div class="text-[9px] font-bold text-cocoaSoft">今日</div><div class="text-xs font-black text-cocoa">${p.todaySteps.toLocaleString()}</div></div>
          <div><div class="text-[9px] font-bold text-cocoaSoft">總步數</div><div class="text-xs font-black text-cocoa">${p.totalSteps.toLocaleString()}</div></div>
          <div><div class="text-[9px] font-bold text-cocoaSoft">連勝</div><div class="text-xs font-black text-berry">🔥 ${p.currentStreak}</div></div>
          <div><div class="text-[9px] font-bold text-cocoaSoft">收藏</div><div class="text-xs font-black text-sageDark">${p.ownedTotal}/${SHOP_ITEMS.length}</div></div>
        </div>
        <div class="text-[10px] font-bold text-cocoaSoft/75 text-right">更新時間：${isMe ? '即時（本機）' : formatTimeAgo(p.updatedAt)}</div>
      </div>`;
  }).join('');

  // Mon-Sun Bar Chart
  const dayLabels = ['一', '二', '三', '四', '五', '六', '日'];
  const legendEl = document.getElementById('pk-chart-legend');
  const chartEl = document.getElementById('pk-weekly-chart');
  const pA = players[0], pB = players[1] || null;
  legendEl.innerHTML = `<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-sageDark inline-block"></span>${pA.name}</span>` +
    (pB ? `<span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-peach inline-block"></span>${pB.name}</span>` : '');
  let maxVal = 1000;
  for (const d of weekDates) {
    maxVal = Math.max(maxVal, Number((pA.weekMap && pA.weekMap[d]) || 0), pB ? Number((pB.weekMap && pB.weekMap[d]) || 0) : 0);
  }
  const todayStr = getTodayStr();
  chartEl.innerHTML = weekDates.map((d, i) => {
    const vA = Number((pA.weekMap && pA.weekMap[d]) || 0);
    const vB = pB ? Number((pB.weekMap && pB.weekMap[d]) || 0) : 0;
    const hA = Math.max(vA > 0 ? 8 : 3, Math.round((vA / maxVal) * 100));
    const hB = Math.max(vB > 0 ? 8 : 3, Math.round((vB / maxVal) * 100));
    const isToday = d === todayStr;
    return `
      <div class="flex flex-col items-center h-full justify-end gap-1">
        <div class="flex items-end justify-center gap-0.5 sm:gap-1 w-full flex-1">
          <div class="w-2.5 sm:w-3.5 rounded-t-md bg-sageDark transition-all" style="height:${hA}%" title="${pA.name} ${d}: ${vA.toLocaleString()}步"></div>
          ${pB ? `<div class="w-2.5 sm:w-3.5 rounded-t-md bg-peach transition-all" style="height:${hB}%" title="${pB.name} ${d}: ${vB.toLocaleString()}步"></div>` : ''}
        </div>
        <div class="text-[10px] font-extrabold ${isToday ? 'text-berry bg-peachLight px-1.5 rounded-full' : 'text-cocoaSoft'}">${dayLabels[i]}</div>
      </div>`;
  }).join('');
}

function isCoopStageClaimed(weekKey, stageId) {
  const stageKey = `${weekKey}_${stageId}`;
  if ((state.claimedCoopStages || []).includes(stageKey)) return true;
  // Backward compatibility: legacy claimedCoopWeeks counts as Stage 1 (100k) already claimed
  if (stageId === 's1' && (state.claimedCoopWeeks || []).includes(weekKey)) return true;
  return false;
}

function getCheerSendCountToday() {
  const todayKey = getTodayStr();
  return state.cheerSendDate === todayKey ? (state.cheerSendCountToday || 0) : 0;
}

function getCheerSendRemaining() {
  return Math.max(0, CHEER_DAILY_SEND_CAP - getCheerSendCountToday());
}

function getCheerRewardRemaining() {
  const todayKey = getTodayStr();
  const used = state.cheerRewardDate === todayKey ? (state.cheerRewardCountToday || 0) : 0;
  return Math.max(0, CHEER_DAILY_REWARD_CAP - used);
}

function sendCheerToPartner(type) {
  const st = CHEER_STICKERS.find(x => x.type === type);
  if (!st) return;
  ensureProfileV4(state);
  const todayKey = getTodayStr();
  if (state.cheerSendDate !== todayKey) {
    state.cheerSendDate = todayKey;
    state.cheerSendCountToday = 0;
  }
  if (state.cheerSendCountToday >= CHEER_DAILY_SEND_CAP) {
    showToast('💌', `今日打氣次數已用完（${CHEER_DAILY_SEND_CAP}/${CHEER_DAILY_SEND_CAP}）`, '明天再繼續幫夥伴加油吧～');
    return;
  }
  state.cheerSendCountToday++;
  state.coins += CHEER_SEND_REWARD_ACORNS;
  const entry = {
    id: `${rootStore.activeProfileId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: st.type,
    emoji: st.emoji,
    label: st.label,
    msg: st.msg,
    ts: Date.now()
  };
  state.outboxCheers.push(entry);
  if (state.outboxCheers.length > 12) state.outboxCheers = state.outboxCheers.slice(-12);
  state.totalCheersSent = (state.totalCheersSent || 0) + 1;
  playTone('coin'); celebrateConfetti(false);
  const remaining = Math.max(0, CHEER_DAILY_SEND_CAP - state.cheerSendCountToday);
  const sub = remaining > 0
    ? `今日還可打氣 ${remaining} 次 · 夥伴收到也能領 +${CHEER_REWARD_ACORNS} 🌰！`
    : '今日 3 次打氣獎勵已全部領完囉～';
  showToast(st.emoji, `送出「${st.label}」+${CHEER_SEND_REWARD_ACORNS} 🌰！`, sub);
  checkNewAchievements();
  saveState();
  renderAll();
}

function claimIncomingCheer() {
  if (!pendingIncomingCheer) return;
  ensureProfileV4(state);
  const c = pendingIncomingCheer;
  if (!state.seenCheerIds.includes(c.id)) state.seenCheerIds.push(c.id);
  const todayKey = getTodayStr();
  if (state.cheerRewardDate !== todayKey) {
    state.cheerRewardDate = todayKey;
    state.cheerRewardCountToday = 0;
  }
  if (state.cheerRewardCountToday < CHEER_DAILY_REWARD_CAP) {
    state.cheerRewardCountToday++;
    state.coins += CHEER_REWARD_ACORNS;
    playTone('coin'); celebrateConfetti(false);
    showToast(c.emoji || '💌', `收到「${c.label}」+${CHEER_REWARD_ACORNS} 🌰`, c.msg);
  } else {
    playTone('pet');
    showToast(c.emoji || '💌', `收到「${c.label}」`, c.msg);
  }
  pendingIncomingCheer = null;
  saveState(); renderAll();
}

function claimCoopStage(stageId) {
  const stage = COOP_WEEKLY_STAGES.find(st => st.id === stageId);
  if (!stage) return;
  ensureProfileV4(state);
  const weekKey = getCurrentWeekDates()[0];
  if (isCoopStageClaimed(weekKey, stage.id)) return;
  const { players } = getMergedPkPlayers();
  const combinedWeekly = players.reduce((acc, p) => acc + Number(p.weeklySteps || 0), 0);
  if (combinedWeekly < stage.target) {
    showToast('🐾', `還差 ${(stage.target - combinedWeekly).toLocaleString()} 步才達標喔！`);
    return;
  }
  state.claimedCoopStages.push(`${weekKey}_${stage.id}`);
  if (!state.claimedCoopWeeks.includes(weekKey)) {
    state.claimedCoopWeeks.push(weekKey);
  }
  state.coins += stage.reward;
  playTone('ach'); celebrateConfetti(true);
  showToast('🎉', `領取合作階段獎勵（${stage.label}）+${stage.reward.toLocaleString()} 🌰！`, '兩個人一起散步真的太棒啦～');
  checkNewAchievements();
  saveState(); renderAll();
}

function claimWeeklyPkReward() {
  ensureProfileV4(state);
  const { me, players } = getMergedPkPlayers();
  const settlement = evaluateLastWeekPkSettlement(players, me.playerId);
  if (!settlement.ready || !settlement.hasActivity || settlement.claimed) return;
  state.claimedPkWeeks.push(settlement.prevWeekKey);
  state.coins += settlement.reward;
  playTone('ach'); celebrateConfetti(true);
  const rewardStr = settlement.reward.toLocaleString();
  if (settlement.isTie) {
    showToast('🤝', `領取上週 PK 平手冠軍獎勵 +${rewardStr} 🌰！`, '兩個人旗鼓相當，一起拿滿分獎勵！');
  } else if (settlement.isLeader) {
    showToast('👑', `領取上週 PK 領先獎勵 +${rewardStr} 🌰！`, '上週散步冠軍就是你，超棒的！');
  } else {
    showToast('🐾', `領取上週 PK 鼓勵獎勵 +${rewardStr} 🌰！`, '一步一腳印，這週再一起努力散步吧！');
  }
  checkNewAchievements();
  saveState(); renderAll();
}

function startPkPolling() {
  if (pkPollTimer) clearInterval(pkPollTimer);
  pkPollTimer = setInterval(() => {
    if (activeTab === 'pk') runPkSync(false);
  }, 30000);
}
