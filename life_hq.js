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
