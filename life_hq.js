const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.expand();
  tg.ready();
}

const DEFAULT_STATE = {
  coins: 170594,
  bank: 175575,
  gems: 362,
  chests: { common: 31, rare: 7, legendary: 4, mystic: 1, event: 8 },
  selectedChest: "rare",
  pity: 0,
  streak: 1,
  calDay: 16,
  dailyClaimed: false,
  wheelUsed: false,
  seasonTier: 1,
  seasonXp: 55,
  vipPass: true,
  tax: "Medium",
  hp: 100,
  wins: 12,
  losses: 4,
  heroTheme: "power",
  buildings: { cafe: 3, armory: 2, lab: 2, tower: 1 },
  quests: [
    { id: "q1", title: "Open 3 chests", prog: 1, target: 3, reward: "1× Rare Chest" },
    { id: "q2", title: "Win 2 Arena Duels", prog: 1, target: 2, reward: "+2,500 Coins" },
    { id: "q3", title: "Collect City Storage", prog: 0, target: 1, reward: "+15 Gems" },
  ],
};

let state = JSON.parse(localStorage.getItem("power_life_hq_v1") || "null") || DEFAULT_STATE;

function saveState() {
  localStorage.setItem("power_life_hq_v1", JSON.stringify(state));
  renderAll();
}

function fmt(n) {
  return Math.floor(n).toLocaleString("de-DE");
}

function totalChests() {
  return Object.values(state.chests).reduce((a, b) => a + b, 0);
}

function showToast(msg) {
  const el = document.getElementById("toastBox");
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => (el.style.display = "none"), 2600);
}

function switchTab(tabName, btnEl) {
  document.querySelectorAll(".tab-view").forEach((v) => v.classList.remove("active"));
  const cap = tabName.charAt(0).toUpperCase() + tabName.slice(1);
  document.getElementById("tab" + cap).classList.add("active");
  document.querySelectorAll(".bnav-btn").forEach((b) => b.classList.remove("active"));
  if (btnEl) {
    btnEl.classList.add("active");
  } else {
    const targetBtn = document.querySelector(`.bnav-btn[data-tab="${cap}"]`);
    if (targetBtn) targetBtn.classList.add("active");
  }
}

function openModal(id) {
  document.getElementById(id).classList.add("open");
  renderChestModal();
}

function closeModal(id) {
  document.getElementById(id).classList.remove("open");
}

function claimDailyReward() {
  if (state.dailyClaimed) return showToast("✅ Already claimed today's reward!");
  const mult = state.vipPass ? 2 : 1;
  state.coins += 2500 * mult;
  state.gems += 10 * mult;
  state.chests.common += 1;
  state.streak += 1;
  state.dailyClaimed = true;
  saveState();
  showToast(`🎁 Claimed +${fmt(2500 * mult)} Coins & +${10 * mult} Gems!`);
}

function spinFortuneWheel() {
  if (state.wheelUsed && !state.vipPass) return showToast("⏳ Come back tomorrow or activate VIP Pass!");
  const prizes = [
    () => { state.coins += 3500; return "🪙 +3,500 Coins"; },
    () => { state.gems += 18; return "💎 +18 Gems"; },
    () => { state.chests.rare += 1; return "🧰 +1 Rare Chest"; },
    () => { state.chests.legendary += 1; return "👑 +1 Legendary Chest!"; },
  ];
  const won = prizes[Math.floor(Math.random() * prizes.length)]();
  state.wheelUsed = true;
  saveState();
  showToast(`🎡 Fortune Wheel: Won ${won}`);
}

function renderChestModal() {
  const types = [
    { key: "common", label: "Common", icon: "📦" },
    { key: "rare", label: "Rare", icon: "💠" },
    { key: "legendary", label: "Legend.", icon: "👑" },
    { key: "mystic", label: "Mystic", icon: "🔮" },
    { key: "event", label: "Event", icon: "🎀" },
  ];
  const row = document.getElementById("chestSelectorRow");
  row.innerHTML = types
    .map(
      (t) => `
    <button class="chest-tab ${state.selectedChest === t.key ? "active" : ""}" onclick="selectChestType('${t.key}')">
      <div>${t.icon}</div>
      <b>${t.label}</b>
      <div>×${state.chests[t.key]}</div>
    </button>`
    )
    .join("");

  const cur = types.find((x) => x.key === state.selectedChest) || types[1];
  document.getElementById("modalTotalChests").textContent = totalChests();
  document.getElementById("selectedChestIcon").textContent = cur.icon;
  document.getElementById("selectedChestName").textContent = `${cur.label.toUpperCase()} CHEST · ×${state.chests[cur.key]}`;
  document.getElementById("modalPity").textContent = state.pity;
  document.getElementById("modalPityBadge").textContent = `${state.pity}/10`;
}

function selectChestType(key) {
  state.selectedChest = key;
  renderChestModal();
}

function unboxSelectedChest() {
  const k = state.selectedChest;
  if (state.chests[k] <= 0) return showToast(`❌ No ${k} chests left!`);
  const mults = { common: 1, rare: 3, legendary: 12, mystic: 28, event: 9 };
  const m = mults[k] || 1;
  const cWon = (450 + Math.floor(Math.random() * 500)) * m;
  const gWon = (3 + Math.floor(Math.random() * 6)) * m;
  const xWon = 25 * m;

  state.chests[k] -= 1;
  state.coins += cWon;
  state.gems += gWon;
  state.seasonXp = Math.min(100, state.seasonXp + 15);
  if (k === "rare") {
    state.pity += 1;
    if (state.pity >= 10) {
      state.chests.legendary += 1;
      state.pity = 0;
      showToast("🎉 PITY UNLOCKED: +1 Guaranteed Legendary Chest!");
    }
  }
  document.getElementById("dropCoins").textContent = `+${fmt(cWon)}`;
  document.getElementById("dropGems").textContent = `+${gWon}`;
  document.getElementById("dropXp").textContent = `+${xWon}`;
  document.getElementById("chestDropFeedback").textContent = "1 opened! Rewards added to Vault.";
  saveState();
  renderChestModal();
}

function collectCityIncome() {
  const bonus = 14800;
  state.coins += bonus;
  saveState();
  showToast(`🏙️ Collected +${fmt(bonus)} Coins from City Production!`);
}

function bankAction(mode) {
  if (mode === "deposit") {
    if (state.coins <= 0) return showToast("Wallet is empty!");
    state.bank += state.coins;
    state.coins = 0;
    showToast("🛡️ Deposited 100% into Anti-Theft Vault!");
  } else {
    const amt = Math.floor(state.bank * 0.5);
    state.bank -= amt;
    state.coins += amt;
    showToast(`📤 Withdrew ${fmt(amt)} Coins to Wallet!`);
  }
  saveState();
}

function setTaxPolicy(policy) {
  state.tax = policy;
  document.querySelectorAll(".tax-btn").forEach((b) => b.classList.toggle("active", b.dataset.tax === policy));
  showToast(`🏛️ Tax Policy set to ${policy}`);
}

function fightArenaDuel() {
  if (state.hp < 20) return showToast("❤️ Low HP! Tap Food (+HP) first.");
  const win = Math.random() < 0.58;
  state.hp = Math.max(10, state.hp - 12);
  if (win) {
    state.wins += 1;
    state.coins += 1250;
    showToast("⚔️ Victory! Won +1,250 Coins in Arena!");
  } else {
    state.losses += 1;
    showToast("💀 Defeated! Heal up & try again.");
  }
  saveState();
}

function healArenaHp() {
  state.hp = 100;
  saveState();
  showToast("🍖 Wagyu Feast eaten! HP restored to 100%");
}

function equipHeroStyle(themeId, label) {
  state.heroTheme = themeId;
  saveState();
  showToast(`🎨 Equipped ${label} Style!`);
  if (tg) {
    tg.sendData(JSON.stringify({ action: "set_style", theme: themeId, accent: "#ff2e63" }));
  }
}

function buyShopItem(id, cost, cur) {
  if (cur === "gems" && state.gems < cost) return showToast("❌ Not enough Gems!");
  if (cur === "gems") state.gems -= cost;
  if (id === "starter") {
    state.vipPass = true;
    state.chests.legendary += 1;
    state.gems += 25;
  } else if (id === "double_rare") {
    state.chests.rare += 2;
  }
  saveState();
  showToast("🛍️ Purchase successful!");
}

function activateVipPass() {
  if (state.gems < 120) return showToast("❌ Need 120 Gems!");
  state.gems -= 120;
  state.vipPass = true;
  saveState();
  closeModal("passModal");
  showToast("👑 VIP Donator Pass Activated!");
}

function switchSocialSub(sub, el) {
  document.querySelectorAll(".subtab").forEach((b) => b.classList.remove("active"));
  el.classList.add("active");
  ["Clan", "Ranks", "Family"].forEach((name) => {
    document.getElementById("social" + name + "View").classList.toggle("hidden", name.toLowerCase() !== sub);
  });
}

function syncStateToBot() {
  closeModal("settingsModal");
  showToast("✅ Settings & Dossier synced with POWER Bot!");
  if (tg) {
    tg.sendData(JSON.stringify({ action: "set_style", theme: state.heroTheme, accent: "#ff2e63" }));
  }
}

function renderAll() {
  if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
    const u = tg.initDataUnsafe.user;
    document.getElementById("hudPlayerName").textContent = (u.first_name || "HUNTER").toUpperCase();
    if (u.photo_url) document.getElementById("hudAvatar").src = u.photo_url;
  }

  document.getElementById("hudCoins").textContent = fmt(state.coins);
  document.getElementById("hudGems").textContent = state.gems;
  document.getElementById("hudChests").textContent = totalChests();
  document.getElementById("hudPassBadge").textContent = state.vipPass ? "👑 VIP PASS" : "HUNTER";
  document.getElementById("streakCount").textContent = state.streak;
  document.getElementById("calDayCount").textContent = state.calDay;
  document.getElementById("dailyCardDay").textContent = state.calDay;
  document.getElementById("claimDailyBtn").textContent = state.dailyClaimed ? "✓ Claimed" : "Claim";
  document.getElementById("readyChestsTitle").textContent = `${totalChests()} chests ready`;
  document.getElementById("pityCounterText").textContent = `Rare ${state.pity}/10 → 1 Guaranteed Legendary`;
  document.getElementById("seasonTier").textContent = state.seasonTier;
  document.getElementById("seasonXp").textContent = state.seasonXp;
  document.getElementById("seasonBar").style.width = `${state.seasonXp}%`;
  document.getElementById("bankCoins").textContent = fmt(state.bank);
  document.getElementById("arenaHp").textContent = state.hp;
  document.getElementById("arenaHpPct").textContent = `${state.hp}%`;
  document.getElementById("hpFill").style.width = `${state.hp}%`;
  const wr = Math.round((state.wins / Math.max(1, state.wins + state.losses)) * 100);
  document.getElementById("arenaRecord").textContent = `${state.wins}W · ${state.losses}L · ${wr}%`;

  // Weekly strip
  const days = [
    { d: "SUN", n: 13, i: "🪙", done: true },
    { d: "MON", n: 14, i: "🧰", done: true },
    { d: "TUE", n: 15, i: "🪙", done: true },
    { d: "WED", n: 16, i: "🧰", done: state.dailyClaimed },
    { d: "THU", n: 17, i: "🪙", done: false },
    { d: "FRI", n: 18, i: "💠", done: false },
    { d: "SAT", n: 19, i: "💎", done: false },
  ];
  document.getElementById("weekGrid").innerHTML = days
    .map((x) => `<div class="day-cell ${x.done ? "done" : ""}"><div>${x.d}</div><b>${x.n}</b><div>${x.i}</div></div>`)
    .join("");

  // Daily Quests
  document.getElementById("questList").innerHTML = state.quests
    .map(
      (q) => `
    <div class="quest-item">
      <div>
        <b style="font-size:0.8rem">${q.title}</b>
        <div class="small-muted">${q.prog}/${q.target} · Reward: ${q.reward}</div>
      </div>
      <span class="tag-gold">${q.reward}</span>
    </div>`
    )
    .join("");

  // Buildings
  const bList = [
    { id: "cafe", name: "Devil Hunter Cafe", rate: "+240/hr" },
    { id: "armory", name: "Blood Forge Armory", rate: "+680/hr" },
    { id: "lab", name: "Public Safety Lab", rate: "+1,850/hr" },
    { id: "tower", name: "HQ Citadel Tower", rate: "+4,900/hr" },
  ];
  document.getElementById("buildingsGrid").innerHTML = bList
    .map(
      (b) => `
    <div class="bldg-card">
      <h4>${b.name}</h4>
      <p>Lv.${state.buildings[b.id] || 1} · ${b.rate}</p>
      <button class="btn-purple-sm full-w" onclick="state.buildings['${b.id}']=(state.buildings['${b.id}']||1)+1;saveState();showToast('🏗️ Upgraded ${b.name}!')">Upgrade</button>
    </div>`
    )
    .join("");

  // Hero styles
  const styles = [
    { id: "power", name: "Blood Fiend", icon: "🩸" },
    { id: "jinwoo", name: "Shadow Monarch", icon: "🗡️" },
    { id: "gojo", name: "Infinite Void", icon: "🤞" },
    { id: "uchiha", name: "Sharingan", icon: "👁️" },
  ];
  document.getElementById("heroStylesGrid").innerHTML = styles
    .map(
      (s) => `
    <div class="style-tile ${state.heroTheme === s.id ? "active" : ""}">
      <div style="font-size:1.6rem">${s.icon}</div>
      <b style="font-size:0.8rem">${s.name}</b>
      <button class="btn-gold-sm full-w mt-10" onclick="equipHeroStyle('${s.id}','${s.name}')">${state.heroTheme === s.id ? "Equipped" : "Equip"}</button>
    </div>`
    )
    .join("");

  // Shop frames
  const shopCards = [
    { name: "Royal Crown Frame", price: "75 💎", icon: "👑" },
    { name: "Cyber Pulse Frame", price: "75 💎", icon: "💠" },
    { name: "Sakura Bloom Frame", price: "75 💎", icon: "🌸" },
    { name: "Obsidian Flame Ring", price: "149 💎", icon: "🔥" },
  ];
  document.getElementById("shopItemsGrid").innerHTML = shopCards
    .map(
      (item) => `
    <div class="shop-tile">
      <div style="font-size:1.8rem">${item.icon}</div>
      <b style="font-size:0.78rem">${item.name}</b>
      <button class="btn-gold-sm full-w mt-10" onclick="showToast('✨ Unlocked ${item.name}!')">${item.price}</button>
    </div>`
    )
    .join("");

  // Leaderboard
  const leaders = [
    { r: "#1", n: "ETHEREAL™", v: "170.594 Coins" },
    { r: "#2", n: "Laiba", v: "142.800 Coins" },
    { r: "#3", n: "Denji", v: "98.450 Coins" },
    { r: "#4", n: "Aki Hayakawa", v: "76.120 Coins" },
  ];
  document.getElementById("leaderboardList").innerHTML = leaders
    .map((l) => `<div class="lb-row"><span><b>${l.r}</b> ${l.n}</span><b>${l.v}</b></div>`)
    .join("");
}

renderAll();
