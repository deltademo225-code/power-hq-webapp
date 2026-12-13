const tg = window.Telegram.WebApp;
tg.expand();

function switchPage(page) {
  const viewAbout = document.getElementById("viewAbout");
  const viewRanking = document.getElementById("viewRanking");
  const tabAbout = document.getElementById("tabAbout");
  const tabRanking = document.getElementById("tabRanking");
  const headerTitle = document.getElementById("headerTitle");

  if (page === "about") {
    viewAbout.style.display = "flex";
    viewRanking.style.display = "none";
    tabAbout.classList.add("active");
    tabRanking.classList.remove("active");
    headerTitle.innerText = "Public Safety HQ — About";
  } else {
    viewAbout.style.display = "none";
    viewRanking.style.display = "flex";
    tabRanking.classList.add("active");
    tabAbout.classList.remove("active");
    headerTitle.innerText = "Public Safety HQ Ranking System";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Auto-select view from ?page=about or ?page=ranking
const urlParams = new URLSearchParams(window.location.search);
const initialPage = urlParams.get("page") === "about" ? "about" : "ranking";
switchPage(initialPage);

if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
  const user = tg.initDataUnsafe.user;
  document.getElementById("previewName").innerText = user.first_name;
  document.getElementById("previewAvatar").innerText = user.first_name.charAt(0).toUpperCase();
}
const navDrawer = document.getElementById("navDrawer");
document.getElementById("menuToggle").onclick = () => navDrawer.classList.add("active");
document.getElementById("menuClose").onclick = () => navDrawer.classList.remove("active");
function closeMenu() { navDrawer.classList.remove("active"); }

const commands = [
  { cmd: "/me", desc: "Check your Anime Rank Card, level, reputation, guild, and badges.", alt: "!lvl, !level, !myrank" },
  { cmd: "/top", desc: "Check group leaderboard of top members by level & XP.", alt: "!leaderboard" },
  { cmd: "/toprep", desc: "Check group leaderboard by Reputation points.", alt: "!topreputation" },
  { cmd: "/use", desc: "Use items from your inventory (Unwarn, Unmute, Pin, Guild Card).", alt: "!inventory" },
  { cmd: "/pfp", desc: "Update profile picture on your Rank Card from Telegram DP.", alt: "!updatepfp" },
  { cmd: "/guildremove", desc: "Remove a member from your guild (Guild Owners only).", alt: "!gkick" },
  { cmd: "/play", desc: "Play any song or YouTube link in Group Voice Chat.", alt: "!p, /vplay" },
  { cmd: "Power <msg>", desc: "Talk to POWER AI Assistant in group chat or reply to her message.", alt: "$power" },
  { cmd: "/rules", desc: "View Public Safety HQ group rules and guidelines.", alt: "/rule {i}" },
  { cmd: "/settitle", desc: "[Admin] Set a custom member title (max 25 chars).", alt: "!setrank" },
  { cmd: "/status", desc: "[Admin] Inspect any member's XP, level, warnings & inventory.", alt: "!whois" }
];
const cmdContainer = document.getElementById("commandsContainer");
commands.forEach(c => {
  cmdContainer.innerHTML += `<div class="cmd-card"><span class="cmd-name">> ${c.cmd}</span><p class="cmd-desc">${c.desc}</p><p class="cmd-alt">Alternative: ${c.alt}</p></div>`;
});

const items = [
  { name: "Update Card", rarity: "Common", icon: "🖼️", info: "Customize your Rank Card theme & colors." },
  { name: "Unwarn Card", rarity: "Rare", icon: "🛡️", info: "Removes 1 active warning from your record." },
  { name: "Warn Reset Card", rarity: "Rare", icon: "✨", info: "Resets all your warnings back to 0." },
  { name: "Pin Message Card", rarity: "Epic", icon: "📌", info: "Allows non-admins to pin 1 message in group." },
  { name: "Unmute Card", rarity: "Epic", icon: "🔊", info: "Instantly unmutes you in the main chat." },
  { name: "Guild Card", rarity: "Legendary", icon: "📜", info: "Create your own Anime Guild at Level 15+." },
  { name: "Guild Update Card", rarity: "Legendary", icon: "🏰", info: "Rename or update your Guild badge." },
  { name: "Adminship Card", rarity: "Mythical", icon: "👑", info: "Grants temporary honorary event moderator perks." }
];
const itemsContainer = document.getElementById("itemsContainer");
items.forEach(item => {
  itemsContainer.innerHTML += `<div class="item-card" onclick="alert('${item.name} (${item.rarity}): ${item.info}')"><div class="item-icon">${item.icon}</div><div class="item-title">${item.name}</div><span class="rarity ${item.rarity}">${item.rarity}</span></div>`;
});

const badges = [
  { icon: "🩸", title: "Blood Fiend", req: "Reach Level 10" },
  { icon: "👁️", title: "Sharingan", req: "Reach 25 Reputation" },
  { icon: "🤞", title: "Special Grade", req: "Reach Level 25" },
  { icon: "🗡️", title: "Shadow Monarch", req: "Reach Level 50" },
  { icon: "🏴‍☠️", title: "Pirate King", req: "Reach Level 75" },
  { icon: "❓", title: "Secret Devil", req: "Hidden Event Badge" }
];
const badgesContainer = document.getElementById("badgesContainer");
badges.forEach(b => {
  badgesContainer.innerHTML += `<div class="badge-box"><span>${b.icon}</span><h4>${b.title}</h4><p style="font-size:0.75rem;color:#64748b;">${b.req}</p></div>`;
});

const themeSelect = document.getElementById("cardTheme");
const colorInput = document.getElementById("accentColor");
const rankPreview = document.getElementById("rankPreview");
const xpBarFill = document.getElementById("xpBarFill");
const previewAvatar = document.getElementById("previewAvatar");
const themeBackgrounds = {
  power: "linear-gradient(135deg, #1f1118 0%, #4c0519 100%)",
  uchiha: "linear-gradient(135deg, #09090b 0%, #7f1d1d 100%)",
  gojo: "linear-gradient(135deg, #020617 0%, #1d4ed8 100%)",
  jinwoo: "linear-gradient(135deg, #09090b 0%, #581c87 100%)",
  survey: "linear-gradient(135deg, #052e16 0%, #15803d 100%)"
};
themeSelect.onchange = () => { rankPreview.style.background = themeBackgrounds[themeSelect.value]; };
colorInput.oninput = () => {
  const c = colorInput.value;
  rankPreview.style.borderColor = c;
  xpBarFill.style.background = c;
  previewAvatar.style.background = c;
};
document.getElementById("saveCardBtn").onclick = () => {
  tg.sendData(JSON.stringify({ action: "update_card", theme: themeSelect.value, accent: colorInput.value }));
};
