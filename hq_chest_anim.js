// === Real 3D Clay Chest Open Animation (Uses Your Own Chest Image) ===
(function () {
    const REWARDS = [
        { name: "Kurama", rarity: "LEGENDARY PET", color: "#fbbf24", img: "assets/pet_kurama.png" },
        { name: "Enma", rarity: "MYTHIC WEAPON", color: "#c084fc", img: "assets/weapon_enma.png" },
        { name: "Excalibur", rarity: "LEGENDARY WEAPON", color: "#fbbf24", img: "assets/weapon_excalibur.png" },
        { name: "Shenron", rarity: "MYTHIC PET", color: "#34d399", img: "assets/pet_shenron.png" },
        { name: "Pikachu", rarity: "RARE PET", color: "#60a5fa", img: "assets/pet_pikachu.png" },
        { name: "Zangetsu", rarity: "EPIC WEAPON", color: "#818cf8", img: "assets/weapon_zangetsu.png" }
    ];

    if (!document.getElementById("hq-chest-v3-style")) {
        const st = document.createElement("style");
        st.id = "hq-chest-v3-style";
        st.textContent = `
            @keyframes hqClayShake {
                0%,100% { transform: translate(0,0) rotate(0deg) scale(1); }
                15% { transform: translate(-5px,1px) rotate(-4deg) scale(1.04); }
                30% { transform: translate(5px,-2px) rotate(4deg) scale(1.06); }
                45% { transform: translate(-6px,0px) rotate(-5deg) scale(1.08); }
                60% { transform: translate(6px,-1px) rotate(5deg) scale(1.1); }
                75% { transform: translate(-4px,1px) rotate(-3deg) scale(1.12); }
                90% { transform: translate(3px,0px) rotate(2deg) scale(1.12); }
            }
            @keyframes hqClayLidLift {
                0%   { transform: translateY(0) rotateX(0deg) scale(1); opacity: 1; }
                55%  { transform: translateY(-28px) rotateX(-55deg) scale(1.04); opacity: 1; }
                100% { transform: translateY(-38px) rotateX(-68deg) scale(1.02); opacity: 0.9; }
            }
            @keyframes hqClayBeam {
                0%   { opacity: 0; transform: scaleY(0.1) scaleX(0.4); }
                55%  { opacity: 0.95; transform: scaleY(1.08) scaleX(1.02); }
                100% { opacity: 0.7; transform: scaleY(1) scaleX(1); }
            }
            @keyframes hqClayRise {
                0%   { opacity: 0; transform: translateY(65px) scale(0.3); }
                65%  { opacity: 1; transform: translateY(-10px) scale(1.08); }
                100% { opacity: 1; transform: translateY(0px) scale(1); }
            }
            @keyframes hqClayFloat {
                0%,100% { transform: translateY(0px); }
                50%     { transform: translateY(-8px); }
            }
            @keyframes hqClaySpark {
                0%   { opacity: 0; transform: translate(0,0) scale(0.3); }
                35%  { opacity: 1; transform: translate(var(--tx), var(--ty)) scale(1.1); }
                100% { opacity: 0; transform: translate(calc(var(--tx)*1.5), calc(var(--ty)*1.5)) scale(0.1); }
            }
            #hq-clay-stage.shake { animation: hqClayShake 0.7s ease-in-out forwards; }
            #hq-clay-lid.open    { animation: hqClayLidLift 0.52s cubic-bezier(.22,1.35,.36,1) forwards; }
            #hq-clay-beam.on     { animation: hqClayBeam 0.45s ease-out forwards; }
            #hq-clay-card.show   { animation: hqClayRise 0.5s cubic-bezier(.22,1.35,.36,1) forwards; }
            #hq-clay-rimg.float  { animation: hqClayFloat 2.2s ease-in-out infinite; }
            .hq-cspark {
                position: absolute;
                width: 8px; height: 8px;
                border-radius: 50%;
                background: #fde047;
                box-shadow: 0 0 12px #fbbf24;
                animation: hqClaySpark 0.85s ease-out forwards;
                pointer-events: none;
            }
        `;
        document.head.appendChild(st);
    }

    function spawnSparks(container) {
        for (let i = 0; i < 18; i++) {
            const s = document.createElement("div");
            s.className = "hq-cspark";
            const angle = -Math.PI * (0.12 + Math.random() * 0.76);
            const dist = 60 + Math.random() * 85;
            s.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
            s.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
            s.style.animationDelay = `${Math.random() * 0.16}s`;
            container.appendChild(s);
        }
    }

    let busy = false;
    function launchRealChest() {
        if (busy) return;
        busy = true;

        const activeImg = document.getElementById("current-chest-img");
        const chestSrc = activeImg ? activeImg.getAttribute("src") : "assets/chest_common.png";
        const pick = REWARDS[Math.floor(Math.random() * REWARDS.length)];

        const old = document.getElementById("hq-chest-v3-overlay");
        if (old) old.remove();

        const ov = document.createElement("div");
        ov.id = "hq-chest-v3-overlay";
        ov.style.cssText = [
            "position:fixed","inset:0","z-index:9999",
            "background:radial-gradient(circle at 50% 48%, rgba(30,41,59,0.93), rgba(5,8,18,0.97))",
            "backdrop-filter:blur(8px)",
            "display:flex","flex-direction:column","align-items:center","justify-content:center",
            "gap:14px","padding:20px","opacity:0","transition:opacity 0.25s ease"
        ].join(";");

        ov.innerHTML = `
            <div id="hq-clay-card" style="opacity:0;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;z-index:4;">
                <div style="font-size:11px;font-weight:800;letter-spacing:1.4px;padding:5px 14px;border-radius:99px;background:rgba(251,191,36,0.14);border:1px solid ${pick.color};color:${pick.color};">${pick.rarity}</div>
                <img id="hq-clay-rimg" src="${pick.img}" alt="${pick.name}" style="width:140px;height:140px;object-fit:contain;filter:drop-shadow(0 12px 24px ${pick.color}66);">
                <div style="font-size:24px;font-weight:800;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,0.65);">${pick.name}</div>
            </div>

            <div id="hq-clay-stage" style="position:relative;width:190px;height:190px;display:flex;align-items:center;justify-content:center;perspective:650px;z-index:2;margin-top:-10px;">
                <!-- Centered Light Beam -->
                <div style="position:absolute;bottom:92px;left:0;right:0;display:flex;justify-content:center;pointer-events:none;z-index:1;">
                    <div id="hq-clay-beam" style="width:165px;height:210px;transform-origin:bottom center;opacity:0;background:linear-gradient(to top, rgba(253,224,71,0.72), rgba(251,191,36,0.18) 55%, transparent);clip-path:polygon(24% 100%, 76% 100%, 100% 0%, 0% 0%);"></div>
                </div>
                <!-- Inner glow behind split -->
                <div style="position:absolute;width:110px;height:40px;border-radius:50%;background:radial-gradient(circle, rgba(255,244,180,0.9), transparent 70%);filter:blur(6px);z-index:2;top:74px;opacity:0.85;"></div>
                <!-- Sparks -->
                <div id="hq-clay-sparks" style="position:absolute;top:88px;left:50%;width:0;height:0;z-index:5;pointer-events:none;"></div>

                <!-- Base half of YOUR chest PNG -->
                <img src="${chestSrc}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;clip-path:inset(46% 0 0 0);filter:drop-shadow(0 14px 22px rgba(0,0,0,0.65));z-index:3;">
                <!-- Lid half of YOUR chest PNG -->
                <img id="hq-clay-lid" src="${chestSrc}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;clip-path:inset(0 0 52% 0);transform-origin:50% 46%;filter:drop-shadow(0 8px 16px rgba(0,0,0,0.45));z-index:4;">
            </div>

            <button id="hq-clay-close" style="opacity:0;pointer-events:none;transition:opacity 0.3s ease;min-width:210px;padding:12px 28px;border:none;border-radius:14px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#0f172a;font-size:15px;font-weight:800;box-shadow:0 8px 20px rgba(245,158,11,0.38);cursor:pointer;z-index:5;">Collect ✨</button>
        `;

        document.body.appendChild(ov);
        requestAnimationFrame(() => { ov.style.opacity = "1"; });

        const stage  = ov.querySelector("#hq-clay-stage");
        const lid    = ov.querySelector("#hq-clay-lid");
        const beam   = ov.querySelector("#hq-clay-beam");
        const sparks = ov.querySelector("#hq-clay-sparks");
        const card   = ov.querySelector("#hq-clay-card");
        const rimg   = ov.querySelector("#hq-clay-rimg");
        const btn    = ov.querySelector("#hq-clay-close");

        setTimeout(() => stage.classList.add("shake"), 60);
        setTimeout(() => {
            lid.classList.add("open");
            beam.classList.add("on");
            spawnSparks(sparks);
        }, 780);
        setTimeout(() => {
            card.classList.add("show");
            setTimeout(() => rimg.classList.add("float"), 520);
            btn.style.opacity = "1";
            btn.style.pointerEvents = "auto";
        }, 980);

        btn.addEventListener("click", () => {
            ov.style.opacity = "0";
            setTimeout(() => { ov.remove(); busy = false; }, 250);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        [".main-chest-animated", ".btn-open-chest"].forEach(sel => {
            const el = document.querySelector(sel);
            if (!el) return;
            const clone = el.cloneNode(true);
            el.parentNode.replaceChild(clone, el);
            clone.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                launchRealChest();
            });
        });
    });
})();
