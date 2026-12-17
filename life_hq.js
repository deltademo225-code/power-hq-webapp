document.addEventListener("DOMContentLoaded", () => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
        tg.ready();
        tg.expand();
        if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
        if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
        const u = tg.initDataUnsafe?.user;
        if (u?.photo_url) {
            const av = document.getElementById("user-avatar");
            if (av) av.src = u.photo_url;
        }
    }

    // Navigation Logic
    const navItems = document.querySelectorAll(".nav-item");
    const tabContents = document.querySelectorAll(".tab-content");

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            navItems.forEach(n => n.classList.remove("active"));
            tabContents.forEach(t => t.classList.remove("active"));

            item.classList.add("active");
            const targetTab = item.getAttribute("data-tab");
            document.getElementById(targetTab).classList.add("active");
        });
    });

    // Chest Unboxing Data & Animation (Uses local GitHub assets/ folder)
    const chestTabs = document.querySelectorAll(".chest-tab");
    const mainChestImg = document.getElementById("current-chest-img");
    const currentChestTitle = document.getElementById("current-chest-title");
    const chestStatus = document.getElementById("chest-status");
    const btnUnbox = document.getElementById("btn-unbox");

    const chestImages = {
        common: "assets/chest_common.png",
        rare: "assets/chest_rare.png",
        legendary: "assets/chest_legendary.png",
        mystic: "assets/chest_mystic.png",
        event: "assets/chest_event.png"
    };

    chestTabs.forEach(tab => {
        tab.addEventListener("click", () => {
            chestTabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");

            const chestType = tab.getAttribute("data-chest");
            mainChestImg.src = chestImages[chestType];
            currentChestTitle.textContent = `${chestType.toUpperCase()} CHEST`;
            chestStatus.textContent = "Ready to unbox!";
        });
    });

    // Unbox Button Click Animation
    if (btnUnbox) {
        btnUnbox.addEventListener("click", () => {
            mainChestImg.style.transform = "scale(1.2) rotate(5deg)";
            chestStatus.textContent = "Unboxing... 🎁";
            setTimeout(() => {
                mainChestImg.style.transform = "scale(1)";
                chestStatus.textContent = "Opened! Got Rewards ✨";
                if (tg) tg.HapticFeedback?.notificationOccurred("success");
            }, 600);
        });
    }

    // Equip Pet & Weapon buttons
    document.querySelectorAll(".btn-pet-equip").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".btn-pet-equip").forEach(b => {
                b.classList.remove("equipped");
                b.textContent = "Equip Pet";
            });
            btn.classList.add("equipped");
            btn.textContent = "✓ Equipped";
            if (tg) tg.HapticFeedback?.impactOccurred("light");
        });
    });

    document.querySelectorAll(".btn-weapon").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".btn-weapon").forEach(b => {
                b.classList.remove("equipped");
                b.textContent = "Equip Weapon";
            });
            btn.classList.add("equipped");
            btn.textContent = "✓ Equipped";
            if (tg) tg.HapticFeedback?.impactOccurred("medium");
        });
    });
});

// Chest shake animation on click
document.addEventListener("DOMContentLoaded", () => {
    const chestImg = document.querySelector(".main-chest-animated");
    const openBtn = document.querySelector(".btn-open-chest");
    const triggerShake = () => {
        if (!chestImg) return;
        chestImg.classList.remove("shaking");
        void chestImg.offsetWidth;
        chestImg.classList.add("shaking");
        setTimeout(() => chestImg.classList.remove("shaking"), 500);
    };
    if (chestImg) chestImg.addEventListener("click", triggerShake);
    if (openBtn) openBtn.addEventListener("click", triggerShake);
});

// Full Chest Open Animation + Reward Reveal
document.addEventListener("DOMContentLoaded", () => {
    const chestRewards = [
        { name: "Kurama", rarity: "Legendary Pet", img: "assets/pet_kurama.png" },
        { name: "Enma", rarity: "Mythic Weapon", img: "assets/weapon_enma.png" },
        { name: "Excalibur", rarity: "Legendary Weapon", img: "assets/weapon_excalibur.png" },
        { name: "Shenron", rarity: "Mythic Pet", img: "assets/pet_shenron.png" },
        { name: "Pikachu", rarity: "Rare Pet", img: "assets/pet_pikachu.png" },
        { name: "Zangetsu", rarity: "Epic Weapon", img: "assets/weapon_zangetsu.png" }
    ];

    let flash = document.querySelector(".hq-flash");
    if (!flash) {
        flash = document.createElement("div");
        flash.className = "hq-flash";
        document.body.appendChild(flash);
    }

    let overlay = document.querySelector(".hq-open-overlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.className = "hq-open-overlay";
        overlay.innerHTML = `
            <div class="hq-rays" style="width:440px;height:440px;"></div>
            <div class="hq-reward-box" style="width:min(82vw,310px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:28px 24px 24px;border-radius:24px;">
                <div class="hq-reward-rarity" id="hq-r-rarity" style="display:inline-block;margin:0;padding:5px 14px;border-radius:99px;"></div>
                <img class="hq-reward-img" id="hq-r-img" src="" alt="Reward" style="display:block;width:150px;height:150px;object-fit:contain;margin:4px auto;">
                <div class="hq-reward-name" id="hq-r-name" style="font-size:22px;font-weight:800;margin:0 0 4px;"></div>
                <button class="hq-reward-btn" id="hq-r-close" style="width:100%;padding:12px 24px;border-radius:14px;font-size:15px;">Collect ✨</button>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.querySelector("#hq-r-close").addEventListener("click", () => {
            overlay.classList.remove("show");
        });
    }

    let isOpening = false;
    const openChestFX = () => {
        if (isOpening) return;
        const chestImg = document.querySelector(".main-chest-animated");
        if (!chestImg) return;
        isOpening = true;

        chestImg.classList.remove("opening", "shaking");
        void chestImg.offsetWidth;
        chestImg.classList.add("opening");

        setTimeout(() => {
            flash.classList.remove("boom");
            void flash.offsetWidth;
            flash.classList.add("boom");
        }, 720);

        setTimeout(() => {
            const pick = chestRewards[Math.floor(Math.random() * chestRewards.length)];
            document.getElementById("hq-r-rarity").textContent = pick.rarity;
            document.getElementById("hq-r-name").textContent = pick.name;
            document.getElementById("hq-r-img").src = pick.img;
            overlay.classList.add("show");
            chestImg.classList.remove("opening");
            isOpening = false;
        }, 880);
    };

    const chestEl = document.querySelector(".main-chest-animated");
    const openBtn = document.querySelector(".btn-open-chest");
    if (chestEl) chestEl.addEventListener("click", openChestFX);
    if (openBtn) openBtn.addEventListener("click", openChestFX);
});
