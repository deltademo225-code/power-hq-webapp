// === Real Animated SVG Chest Opening Sequence ===
(function () {
    const REWARDS = [
        { name: "Kurama", rarity: "LEGENDARY PET", color: "#fbbf24", img: "assets/pet_kurama.png" },
        { name: "Enma", rarity: "MYTHIC WEAPON", color: "#c084fc", img: "assets/weapon_enma.png" },
        { name: "Excalibur", rarity: "LEGENDARY WEAPON", color: "#fbbf24", img: "assets/weapon_excalibur.png" },
        { name: "Shenron", rarity: "MYTHIC PET", color: "#34d399", img: "assets/pet_shenron.png" },
        { name: "Pikachu", rarity: "RARE PET", color: "#60a5fa", img: "assets/pet_pikachu.png" },
        { name: "Zangetsu", rarity: "EPIC WEAPON", color: "#818cf8", img: "assets/weapon_zangetsu.png" }
    ];

    // Inject keyframes once
    if (!document.getElementById("hq-chest-v2-style")) {
        const st = document.createElement("style");
        st.id = "hq-chest-v2-style";
        st.textContent = `
            @keyframes hqRumble {
                0%,100% { transform: translate(0,0) rotate(0deg) scale(1); }
                15% { transform: translate(-4px,1px) rotate(-4deg) scale(1.03); }
                30% { transform: translate(4px,-2px) rotate(4deg) scale(1.05); }
                45% { transform: translate(-5px,0px) rotate(-5deg) scale(1.07); }
                60% { transform: translate(5px,-1px) rotate(5deg) scale(1.09); }
                75% { transform: translate(-3px,1px) rotate(-3deg) scale(1.11); }
                90% { transform: translate(3px,0px) rotate(3deg) scale(1.12); }
            }
            @keyframes hqLidOpen {
                0% { transform: rotateX(0deg); }
                70% { transform: rotateX(-138deg); }
                100% { transform: rotateX(-122deg); }
            }
            @keyframes hqBeamUp {
                0% { opacity: 0; transform: scaleY(0.1) scaleX(0.4); }
                50% { opacity: 0.95; transform: scaleY(1.1) scaleX(1.05); }
                100% { opacity: 0.7; transform: scaleY(1) scaleX(1); }
            }
            @keyframes hqRewardRise {
                0% { opacity: 0; transform: translateY(70px) scale(0.25); }
                65% { opacity: 1; transform: translateY(-14px) scale(1.08); }
                100% { opacity: 1; transform: translateY(0px) scale(1); }
            }
            @keyframes hqRewardFloat {
                0%,100% { transform: translateY(0px); }
                50% { transform: translateY(-8px); }
            }
            @keyframes hqSparkle {
                0% { opacity: 0; transform: translate(0,0) scale(0.3); }
                35% { opacity: 1; transform: translate(var(--tx), var(--ty)) scale(1.1); }
                100% { opacity: 0; transform: translate(calc(var(--tx)*1.5), calc(var(--ty)*1.5)) scale(0.1); }
            }
            #hq-chest-stage.rumble { animation: hqRumble 0.75s ease-in-out forwards; }
            #hq-lid-wrap.open { animation: hqLidOpen 0.55s cubic-bezier(.22,1.35,.36,1) forwards; }
            #hq-beam.on { animation: hqBeamUp 0.5s ease-out forwards; }
            #hq-reveal-card.show { animation: hqRewardRise 0.55s cubic-bezier(.22,1.35,.36,1) forwards; }
            #hq-reveal-img.float { animation: hqRewardFloat 2.2s ease-in-out infinite; }
            .hq-spark {
                position: absolute;
                width: 8px; height: 8px;
                border-radius: 50%;
                background: #fde047;
                box-shadow: 0 0 12px #fbbf24;
                animation: hqSparkle 0.9s ease-out forwards;
                pointer-events: none;
            }
        `;
        document.head.appendChild(st);
    }

    function createModal() {
        const old = document.getElementById("hq-chest-v2-overlay");
        if (old) old.remove();

        const ov = document.createElement("div");
        ov.id = "hq-chest-v2-overlay";
        ov.style.cssText = [
            "position:fixed","inset:0","z-index:9999",
            "background:radial-gradient(circle at 50% 45%, rgba(30,41,59,0.94), rgba(5,8,18,0.97))",
            "backdrop-filter:blur(8px)",
            "display:flex","flex-direction:column","align-items:center","justify-content:center",
            "gap:18px","padding:20px","opacity:0","transition:opacity 0.25s ease"
        ].join(";");

        ov.innerHTML = `
            <div id="hq-reveal-card" style="opacity:0;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;z-index:3;">
                <div id="hq-reveal-rarity" style="font-size:11px;font-weight:800;letter-spacing:1.4px;padding:5px 14px;border-radius:99px;background:rgba(251,191,36,0.16);border:1px solid #fbbf24;color:#fbbf24;"></div>
                <img id="hq-reveal-img" src="" alt="Reward" style="width:145px;height:145px;object-fit:contain;filter:drop-shadow(0 12px 24px rgba(251,191,36,0.5));">
                <div id="hq-reveal-name" style="font-size:24px;font-weight:800;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,0.6);"></div>
            </div>

            <div id="hq-chest-stage" style="position:relative;width:190px;height:150px;perspective:650px;display:flex;align-items:flex-end;justify-content:center;z-index:2;">
                <!-- Light beam -->
                <div id="hq-beam" style="position:absolute;bottom:68px;left:50%;transform:translateX(-50%) scaleY(0.1);transform-origin:bottom center;width:170px;height:210px;background:linear-gradient(to top, rgba(253,224,71,0.75), rgba(251,191,36,0.22) 55%, transparent);clip-path:polygon(22% 100%, 78% 100%, 100% 0%, 0% 0%);opacity:0;pointer-events:none;"></div>
                <!-- Spark container -->
                <div id="hq-sparks" style="position:absolute;bottom:72px;left:50%;width:0;height:0;pointer-events:none;"></div>

                <!-- Chest Base SVG -->
                <svg viewBox="0 0 200 110" width="180" height="99" style="position:relative;z-index:2;filter:drop-shadow(0 14px 24px rgba(0,0,0,0.65));">
                    <defs>
                        <linearGradient id="woodBase" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stop-color="#8b4513"/>
                            <stop offset="100%" stop-color="#4a2209"/>
                        </linearGradient>
                        <linearGradient id="goldTrim" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stop-color="#fde047"/>
                            <stop offset="50%" stop-color="#f59e0b"/>
                            <stop offset="100%" stop-color="#b45309"/>
                        </linearGradient>
                        <radialGradient id="innerGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stop-color="#fffbeb"/>
                            <stop offset="100%" stop-color="#f59e0b"/>
                        </radialGradient>
                    </defs>
                    <!-- Glowing inside cavity -->
                    <rect x="20" y="6" width="160" height="22" rx="4" fill="url(#innerGlow)"/>
                    <!-- Main wooden box -->
                    <rect x="16" y="18" width="168" height="82" rx="12" fill="url(#woodBase)" stroke="url(#goldTrim)" stroke-width="6"/>
                    <!-- Vertical gold straps -->
                    <rect x="44" y="18" width="14" height="82" fill="url(#goldTrim)"/>
                    <rect x="142" y="18" width="14" height="82" fill="url(#goldTrim)"/>
                    <!-- Center lock plate -->
                    <rect x="84" y="12" width="32" height="34" rx="7" fill="url(#goldTrim)" stroke="#78350f" stroke-width="2"/>
                    <circle cx="100" cy="27" r="6" fill="#451a03"/>
                    <rect x="97" y="29" width="6" height="10" rx="2" fill="#451a03"/>
                </svg>

                <!-- Hinged Lid Wrap -->
                <div id="hq-lid-wrap" style="position:absolute;bottom:78px;left:50%;margin-left:-90px;width:180px;height:66px;transform-origin:50% 95%;transform-style:preserve-3d;z-index:3;">
                    <svg viewBox="0 0 200 72" width="180" height="66" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,0.45));">
                        <defs>
                            <linearGradient id="woodLid" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#a0522d"/>
                                <stop offset="100%" stop-color="#5c2a0c"/>
                            </linearGradient>
                        </defs>
                        <path d="M16,66 L16,38 Q16,10 52,10 L148,10 Q184,10 184,38 L184,66 Z" fill="url(#woodLid)" stroke="url(#goldTrim)" stroke-width="6"/>
                        <rect x="44" y="10" width="14" height="56" fill="url(#goldTrim)"/>
                        <rect x="142" y="10" width="14" height="56" fill="url(#goldTrim)"/>
                        <rect x="88" y="48" width="24" height="18" rx="4" fill="url(#goldTrim)"/>
                    </svg>
                </div>
            </div>

            <button id="hq-chest-v2-close" style="opacity:0;pointer-events:none;transition:opacity 0.3s ease;margin-top:4px;min-width:200px;padding:12px 28px;border:none;border-radius:14px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#0f172a;font-size:15px;font-weight:800;box-shadow:0 8px 20px rgba(245,158,11,0.38);cursor:pointer;">Collect ✨</button>
        `;

        document.body.appendChild(ov);
        requestAnimationFrame(() => { ov.style.opacity = "1"; });
        return ov;
    }

    function spawnSparks(container) {
        for (let i = 0; i < 18; i++) {
            const s = document.createElement("div");
            s.className = "hq-spark";
            const angle = -Math.PI * (0.1 + Math.random() * 0.8);
            const dist = 65 + Math.random() * 90;
            s.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
            s.style.setProperty("--ty", `${Math.sin(angle) * dist}px`);
            s.style.animationDelay = `${Math.random() * 0.18}s`;
            container.appendChild(s);
        }
    }

    let busy = false;
    function launchAnimatedChest() {
        if (busy) return;
        busy = true;

        const pick = REWARDS[Math.floor(Math.random() * REWARDS.length)];
        const ov = createModal();
        const stage = ov.querySelector("#hq-chest-stage");
        const lid = ov.querySelector("#hq-lid-wrap");
        const beam = ov.querySelector("#hq-beam");
        const sparks = ov.querySelector("#hq-sparks");
        const card = ov.querySelector("#hq-reveal-card");
        const rImg = ov.querySelector("#hq-reveal-img");
        const rName = ov.querySelector("#hq-reveal-name");
        const rRar = ov.querySelector("#hq-reveal-rarity");
        const btn = ov.querySelector("#hq-chest-v2-close");

        rImg.src = pick.img;
        rName.textContent = pick.name;
        rRar.textContent = pick.rarity;
        rRar.style.color = pick.color;
        rRar.style.borderColor = pick.color;

        // 1. Shake / charge
        setTimeout(() => stage.classList.add("rumble"), 80);

        // 2. Pop lid open + light beam + sparks
        setTimeout(() => {
            lid.classList.add("open");
            beam.classList.add("on");
            spawnSparks(sparks);
        }, 820);

        // 3. Reward rises out of the chest
        setTimeout(() => {
            card.classList.add("show");
            setTimeout(() => rImg.classList.add("float"), 560);
            btn.style.opacity = "1";
            btn.style.pointerEvents = "auto";
        }, 1050);

        btn.addEventListener("click", () => {
            ov.style.opacity = "0";
            setTimeout(() => {
                ov.remove();
                busy = false;
            }, 250);
        });
    }

    // Bind cleanly by replacing old listeners on chest & Open button
    document.addEventListener("DOMContentLoaded", () => {
        [".main-chest-animated", ".btn-open-chest"].forEach(sel => {
            const el = document.querySelector(sel);
            if (!el) return;
            const clone = el.cloneNode(true);
            el.parentNode.replaceChild(clone, el);
            clone.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                launchAnimatedChest();
            });
        });
    });
})();
