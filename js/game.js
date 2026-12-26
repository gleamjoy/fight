// Main Game Loop, First-Person Controller, Combat Stats & HUD Integration
(function () {
    const STORAGE_KEY = 'colosseum_magic_arena_best_v1';

    // DOM Elements
    const canvasContainer = document.getElementById('game-container');
    const titleScreen = document.getElementById('title-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const gameoverScreen = document.getElementById('gameover-screen');
    const victoryScreen = document.getElementById('victory-screen');
    const hud = document.getElementById('hud');

    const btnStart = document.getElementById('btn-start');
    const btnStartGodzilla = document.getElementById('btn-start-godzilla');
    const btnResume = document.getElementById('btn-resume');
    const btnRestartPause = document.getElementById('btn-restart-pause');
    const btnRestartOver = document.getElementById('btn-restart-over');
    const btnVictoryReturn = document.getElementById('btn-victory-return');
    const btnPauseHud = document.getElementById('btn-pause-hud');
    const btnViewHud = document.getElementById('btn-view-hud');
    const btnViewPause = document.getElementById('btn-view-pause');
    const btnTitleFps = document.getElementById('btn-title-fps');
    const btnTitleTps = document.getElementById('btn-title-tps');
    const btnTouchToggle = document.getElementById('btn-touch-toggle');
    const sensitivitySlider = document.getElementById('sensitivity-slider');
    const sensitivityVal = document.getElementById('sensitivity-val');
    const btnMute = document.getElementById('btn-mute');

    // Mobile Touch Elements
    const mobileJoyZone = document.getElementById('mobile-joystick-zone');
    const joyKnob = document.getElementById('joy-knob');
    const mbtnLaser = document.getElementById('mbtn-laser');
    const mbtnKatana = document.getElementById('mbtn-katana');
    const mbtnLift = document.getElementById('mbtn-lift');
    const mbtnMass = document.getElementById('mbtn-mass');
    const mbtnFlyUp = document.getElementById('mbtn-fly-up');
    const mbtnFlyDown = document.getElementById('mbtn-fly-down');

    const elWaveNum = document.getElementById('wave-num');
    const elZombiesLeft = document.getElementById('zombies-left');
    const elScore = document.getElementById('score-val');
    const elBestWave = document.getElementById('best-wave-val');
    const elComboBadge = document.getElementById('combo-badge');
    const elHpFill = document.getElementById('hp-fill');
    const elHpText = document.getElementById('hp-text');
    const elFlightBadge = document.getElementById('flight-badge');
    const elDamageVignette = document.getElementById('damage-vignette');
    const elFlashOverlay = document.getElementById('flash-overlay');
    const elWaveBanner = document.getElementById('wave-banner');
    const elWaveBannerTitle = document.getElementById('wave-banner-title');
    const elWaveBannerSub = document.getElementById('wave-banner-sub');
    const elBossBarWrap = document.getElementById('boss-bar-wrap');
    const elBossBarFill = document.getElementById('boss-bar-fill');
    const elBossBarText = document.getElementById('boss-bar-text');
    const elBossAttackAlert = document.getElementById('boss-attack-alert');
    const elCrosshair = document.getElementById('crosshair');
    const elHitMarker = document.getElementById('hit-marker');
    const elTargetHint = document.getElementById('target-hint');
    const elKillFeed = document.getElementById('kill-feed');

    const cardLaser = document.getElementById('ability-laser');
    const cardTele = document.getElementById('ability-tele');
    const cardKatana = document.getElementById('ability-katana');
    const cardMass = document.getElementById('ability-mass');

    const elStatWave = document.getElementById('stat-wave');
    const elStatKills = document.getElementById('stat-kills');
    const elStatMagicKills = document.getElementById('stat-magic-kills');
    const elStatScore = document.getElementById('stat-score');
    const elStatBest = document.getElementById('stat-best');

    const elVicKills = document.getElementById('vic-kills');
    const elVicMagicKills = document.getElementById('vic-magic-kills');
    const elVicScore = document.getElementById('vic-score');
    const elVicCountdown = document.getElementById('vic-countdown');

    // ============================================================
    // 1. THREE.JS SCENE & RENDERER SETUP
    // ============================================================
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        74,
        window.innerWidth / window.innerHeight,
        0.1,
        350
    );
    scene.add(camera);

    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 900);
    let mobileControlsEnabled = isTouchDevice;

    function applyMobileModeUI() {
        document.body.classList.toggle('mobile-mode', mobileControlsEnabled);
        if (btnTouchToggle) {
            btnTouchToggle.textContent = mobileControlsEnabled ? '터치 조작: 켜짐' : '터치 조작: 꺼짐';
        }
    }
    applyMobileModeUI();

    const renderer = new THREE.WebGLRenderer({ antialias: !isTouchDevice, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = isTouchDevice ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.tabIndex = 0;
    renderer.domElement.style.outline = 'none';
    canvasContainer.appendChild(renderer.domElement);

    // Build Colosseum World & 3D Ninja Character
    const world = ColosseumWorld.build(scene);
    const ninjaChar = NinjaCharacter.create(scene);

    // ============================================================
    // 2. GAME STATE & PLAYER CONTROLLER
    // ============================================================
    let gameState = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
    let hadPointerLock = false;
    let mouseSensitivity = 0.0014; // Gentle, easy-to-control default sensitivity
    let cameraMode = 'third'; // 'first' | 'third' (default 3rd-person Ninja!)
    let camThirdBlend = 1.0; // Smooth 0 (1st) <-> 1 (3rd) transition

    const PLAYER_EYE_HEIGHT = 1.75;
    const PLAYER_RADIUS = 0.72;
    const PLAYER_MAX_HP = 100;
    const THIRD_PERSON_DIST = 5.2;
    const THIRD_PERSON_SHOULDER_X = 0.62;
    const THIRD_PERSON_SHOULDER_Y = 0.34;

    const player = {
        pos: new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 0),
        velY: 0,
        yaw: 0,
        pitch: 0,
        moveForward: 0,
        moveRight: 0,
        onGround: true,
        invincible: true,
        isFlying: false,
        lastSpaceTap: 0,
        spaceHoldTime: 0,
        hp: PLAYER_MAX_HP,
        screenShake: 0,
        hurtFlash: 0
    };

    const tmpCamForward = new THREE.Vector3();
    const tmpCamRight = new THREE.Vector3();
    const tmpCamPivot = new THREE.Vector3();
    const tmpCamDesired = new THREE.Vector3();
    const tmpNinjaFeet = new THREE.Vector3();
    const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

    const keys = Object.create(null);
    const joyInput = { x: 0, y: 0 };
    let joyTouchId = null;
    let lookTouchId = null;
    let lookLastX = 0;
    let lookLastY = 0;
    let lastMouseX = null;
    let lastMouseY = null;
    let cursorNormX = 0;

    let score = 0;
    let totalKills = 0;
    let magicSlamKills = 0;
    let comboCount = 0;
    let comboTimer = 0;
    let bestWave = 1;
    let bannerTimer = 0;
    let hitMarkerTimer = 0;
    let massLiftFlashTimer = 0;
    let victoryReturnTimer = 0;
    let bossAlertTimer = 0;
    let screenFlashAlpha = 0;

    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        if (saved.bestWave && Number.isFinite(saved.bestWave)) {
            bestWave = saved.bestWave;
        }
    } catch (e) {}
    elBestWave.textContent = `WAVE ${bestWave}`;

    function saveBestRecord(waveNum) {
        if (waveNum > bestWave) {
            bestWave = waveNum;
            elBestWave.textContent = `WAVE ${bestWave}`;
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ bestWave }));
            } catch (e) {}
        }
    }

    function showWaveBanner(title, sub, duration) {
        elWaveBannerTitle.textContent = title;
        elWaveBannerSub.textContent = sub;
        elWaveBanner.classList.add('show');
        bannerTimer = duration || 2.6;
    }

    function pushKillFeed(text, cssClass) {
        const item = document.createElement('div');
        item.className = 'kill-item ' + (cssClass || '');
        item.textContent = text;
        elKillFeed.appendChild(item);
        while (elKillFeed.children.length > 4) {
            elKillFeed.removeChild(elKillFeed.firstChild);
        }
        setTimeout(() => {
            item.classList.add('fade');
            setTimeout(() => {
                if (item.parentNode) item.parentNode.removeChild(item);
            }, 350);
        }, 2200);
    }

    // ============================================================
    // 3. ZOMBIE & MAGIC SYSTEMS
    // ============================================================
    let magicSys = null;

    const zombieMgr = ZombieSystem.createManager(scene, world, {
        onWaveStart(waveNum, count) {
            elWaveNum.textContent = `${waveNum} / ${zombieMgr.MAX_WAVE}`;
            saveBestRecord(waveNum);
            const isGodzillaWave = waveNum >= zombieMgr.MAX_WAVE;
            const isBossWave = !isGodzillaWave && (waveNum % 5 === 0);

            if (isGodzillaWave) {
                player.screenShake = Math.max(player.screenShake, 0.85);
                showWaveBanner(
                    `FINAL WAVE ${waveNum} — 최종 보스: 고질라!`,
                    `레이저와 부양을 튕겨내는 괴수! 오직 카타나(E)로 베어 쓰러뜨리세요!`,
                    4.6
                );
            } else {
                showWaveBanner(
                    isBossWave ? `WAVE ${waveNum} / 20 — 보스 출현!` : `WAVE ${waveNum} / 20`,
                    isBossWave
                        ? `콜로세움 군주와 좀비 군단 ${count}마리가 몰려옵니다!`
                        : `콜로세움 성문이 열렸습니다! 좀비 ${count}마리 출현`,
                    2.6
                );
            }
        },
        onWaveClear(waveNum) {
            // Heal player slightly between waves as reward
            const healAmt = 25;
            player.hp = Math.min(PLAYER_MAX_HP, player.hp + healAmt);
            updateHpHud();
            showWaveBanner(
                `WAVE ${waveNum} / 20 클리어!`,
                `잠시 후 WAVE ${waveNum + 1}이(가) 시작됩니다`,
                2.2
            );
        },
        onAllWavesClear(waveNum) {
            saveBestRecord(waveNum);
            triggerVictory();
        },
        onBossSpawn(bossObj) {
            player.screenShake = Math.max(player.screenShake, bossObj && bossObj.type === 'godzilla' ? 0.9 : 0.45);
        },
        onGodzillaDying() {
            player.screenShake = Math.max(player.screenShake, 0.75);
            showWaveBanner(
                '고질라 붕괴 시작!',
                '거대한 몸이 멈추고 눈부신 빛을 내뿜으며 부서지려 합니다!',
                2.3
            );
            if (elBossAttackAlert) {
                elBossAttackAlert.textContent = '✨ 고질라 과부하! 빛이 폭주합니다!';
                elBossAttackAlert.classList.add('show', 'phase2');
                bossAlertTimer = 2.4;
            }
        },
        onGodzillaShatter(z, sourceType, centerBoom) {
            screenFlashAlpha = 0.92;
            player.screenShake = Math.max(player.screenShake, 1.35);
            totalKills++;
            magicSlamKills++;
            score += z.score;
            elScore.textContent = score.toLocaleString();
            pushKillFeed(`✨ 최종 보스 고질라 산산조각 격파! (+${z.score.toLocaleString()})`, 'katana');
            if (magicSys) {
                magicSys.spawnParticles(centerBoom, 0xffffff, 55, 22, 1.3);
                magicSys.spawnParticles(centerBoom, 0x55f6ff, 45, 18, 1.2);
                magicSys.spawnParticles(centerBoom, 0xffd166, 35, 16, 1.1);
            }
        },
        onKaijuAttack(type, label, pos, shakeAmt) {
            player.screenShake = Math.max(player.screenShake, shakeAmt || 0.35);
            if (elBossAttackAlert) {
                elBossAttackAlert.textContent = label;
                elBossAttackAlert.classList.add('show');
                elBossAttackAlert.classList.toggle('phase2', type === 'phase2');
                bossAlertTimer = type === 'phase2' ? 3.5 : 2.1;
            }
            if (type === 'phase2') {
                showWaveBanner('고질라 각성! (PHASE 2)', '등지느러미가 보랏빛으로 폭주하며 공격이 거세집니다!', 3.2);
            }
        },
        onKaijuImpact(pos, colorHex, shakeAmt, shockRadius) {
            if (magicSys) {
                magicSys.spawnParticles(pos, colorHex || 0x38e8ff, 18, 11, 0.55);
            }
            const dist = player.pos.distanceTo(pos);
            if (dist < (shockRadius || 12)) {
                const factor = 1 - dist / (shockRadius || 12);
                player.screenShake = Math.max(player.screenShake, (shakeAmt || 0.5) * (0.4 + factor * 0.8));
                // Thrilling Kaiju knockback shockwave (player stays 100% invincible!)
                const pushX = player.pos.x - pos.x;
                const pushZ = player.pos.z - pos.z;
                const hDist = Math.hypot(pushX, pushZ) || 1;
                const pushAmt = factor * 2.2;
                player.pos.x += (pushX / hDist) * pushAmt;
                player.pos.z += (pushZ / hDist) * pushAmt;
            }
        },
        onZombieKilled(z, sourceType, deathPos) {
            totalKills++;
            comboCount++;
            comboTimer = 3.5;

            let bonusMult = 1;
            let feedLabel = `${z.name} 처치`;
            let feedClass = '';

            if (sourceType === 'aerial_laser') {
                bonusMult = 1.6;
                magicSlamKills++;
                feedLabel = `공중 레이저 콤보! ${z.name} 분쇄`;
                feedClass = 'aerial';
            } else if (sourceType === 'throw' || sourceType === 'wall_slam') {
                bonusMult = 1.5;
                magicSlamKills++;
                feedLabel = `마력 투척 격파! ${z.name}`;
                feedClass = 'magic';
            } else if (sourceType === 'bowling') {
                bonusMult = 1.8;
                magicSlamKills++;
                feedLabel = `좀비 볼링 스트라이크! ${z.name}`;
                feedClass = 'magic';
            } else if (sourceType === 'aerial_katana') {
                bonusMult = 1.9;
                magicSlamKills++;
                feedLabel = `공중 카타나 참격! ${z.name} 양단`;
                feedClass = 'katana';
            } else if (sourceType === 'katana_finisher') {
                bonusMult = 1.7;
                magicSlamKills++;
                feedLabel = `발도 일섬 검기! ${z.name} 격파`;
                feedClass = 'katana';
            } else if (sourceType === 'katana') {
                bonusMult = 1.3;
                feedLabel = `카타나 베기 · ${z.name}`;
                feedClass = 'katana';
            } else if (sourceType === 'fall' || sourceType === 'slam_aoe') {
                bonusMult = 1.4;
                magicSlamKills++;
                feedLabel = `마력 낙하 충격! ${z.name}`;
                feedClass = 'magic';
            } else {
                feedLabel = `레이저파 처치 · ${z.name}`;
                feedClass = 'laser';
            }

            const gained = Math.round(z.score * bonusMult * (1 + Math.min(1.5, (comboCount - 1) * 0.1)));
            score += gained;
            elScore.textContent = score.toLocaleString();

            pushKillFeed(`${feedLabel} (+${gained})`, feedClass);

            if (magicSys) {
                const isKaiju = z.type === 'godzilla';
                const pColor = isKaiju ? 0x38e8ff : (sourceType === 'laser' ? 0x45f5ff : 0xd07aff);
                magicSys.spawnParticles(deathPos, pColor, isKaiju ? 65 : 18, isKaiju ? 16 : 8.5, isKaiju ? 1.2 : 0.65);
                magicSys.spawnShockwave(deathPos, pColor, isKaiju ? 26 : (z.type === 'boss' ? 8 : 3.2), isKaiju ? 0.95 : 0.4);
                if (isKaiju) {
                    magicSys.spawnShockwave(deathPos, 0xffd166, 20, 0.85);
                }
            }
            if (z.type === 'boss' || z.type === 'godzilla') {
                player.screenShake = Math.max(player.screenShake, z.type === 'godzilla' ? 1.0 : 0.55);
            }
        },
        onSlamImpact(pos, intensity, wasThrown) {
            if (magicSys) {
                const color = wasThrown ? 0xffd166 : 0xc066ff;
                magicSys.spawnShockwave(pos, color, wasThrown ? 6.5 : 4.6, 0.42);
                magicSys.spawnParticles(pos.clone().add(new THREE.Vector3(0, 0.4, 0)), color, 16, 9, 0.5);
            }
            player.screenShake = Math.max(player.screenShake, 0.18 + intensity * 0.28);
        },
        onPlayerHit(damage) {
            if (gameState !== 'playing') return;
            // Player is INVINCIBLE (무적) — take 0 damage, never die!
            if (player.invincible) {
                return;
            }
            player.hp = Math.max(0, player.hp - damage);
            player.hurtFlash = 0.45;
            player.screenShake = Math.max(player.screenShake, 0.35);
            GameAudio.playPlayerHurt();
            updateHpHud();

            if (player.hp <= 0) {
                triggerGameOver();
            }
        }
    });

    magicSys = MagicSystem.createSystem(scene, camera, world, zombieMgr, {
        onHitMarker(isAerial) {
            hitMarkerTimer = 0.14;
            elHitMarker.classList.add('active');
            if (isAerial) elHitMarker.classList.add('aerial');
            else elHitMarker.classList.remove('aerial');
        },
        onScreenShake(amt) {
            player.screenShake = Math.max(player.screenShake, amt);
        },
        onMassLift(count) {
            massLiftFlashTimer = 0.35;
            if (count > 0) {
                pushKillFeed(`광역 마력 부양! 몬스터 ${count}마리 공중 제압`, 'magic');
            }
        },
        onGodzillaDeflect(kind) {
            const msg = kind === 'laser'
                ? '🛡️ 고질라가 레이저파를 튕겨냈습니다! 카타나(E)만 통합니다!'
                : '🛡️ 고질라가 마력 부양을 튕겨냈습니다! 카타나(E)로 공격하세요!';
            pushKillFeed(msg, 'katana');
            if (elBossAttackAlert) {
                elBossAttackAlert.textContent = msg;
                elBossAttackAlert.classList.add('show');
                elBossAttackAlert.classList.remove('phase2');
                bossAlertTimer = 2.0;
            }
        }
    });
    magicSys.setNinjaBinding(ninjaChar, () => player.pos);

    function applyCameraModeUI() {
        const isThird = cameraMode === 'third';
        if (btnViewHud) {
            btnViewHud.textContent = isThird ? '3인칭' : '1인칭';
            btnViewHud.classList.toggle('third-active', isThird);
        }
        if (btnViewPause) {
            btnViewPause.textContent = isThird ? '시점: 3인칭 닌자 (V)' : '시점: 1인칭 (V)';
        }
        if (btnTitleFps) btnTitleFps.classList.toggle('active', !isThird);
        if (btnTitleTps) btnTitleTps.classList.toggle('active', isThird);
    }

    function setCameraMode(mode, announce) {
        cameraMode = mode === 'first' ? 'first' : 'third';
        applyCameraModeUI();
        if (announce && gameState === 'playing') {
            pushKillFeed(
                cameraMode === 'third' ? '👁 3인칭 닌자 시점으로 전환 (V)' : '👁 1인칭 시점으로 전환 (V)',
                'laser'
            );
        }
    }

    function toggleCameraMode() {
        setCameraMode(cameraMode === 'third' ? 'first' : 'third', true);
    }

    applyCameraModeUI();
    magicSys.setThirdPersonMode(cameraMode === 'third');

    // ============================================================
    // 4. GAME FLOW (START / PAUSE / RESUME / GAME OVER)
    // ============================================================
    function updateHpHud() {
        if (player.invincible) {
            elHpFill.style.width = '100%';
            elHpFill.classList.remove('low');
            elHpFill.classList.add('invincible');
            elHpText.textContent = '∞ 무적 (INVINCIBLE)';
            return;
        }
        const pct = Math.max(0, Math.min(100, (player.hp / PLAYER_MAX_HP) * 100));
        elHpFill.style.width = `${pct}%`;
        elHpText.textContent = `${Math.ceil(player.hp)} / ${PLAYER_MAX_HP}`;
        if (pct <= 30) elHpFill.classList.add('low');
        else elHpFill.classList.remove('low');
    }

    function setFlying(enabled) {
        player.isFlying = !!enabled;
        if (player.isFlying) {
            player.velY = 0;
            player.onGround = false;
            if (player.pos.y < PLAYER_EYE_HEIGHT + 0.3) {
                player.pos.y = PLAYER_EYE_HEIGHT + 0.5;
            }
        }
    }

    function requestLock() {
        if (mobileControlsEnabled || isTouchDevice) return;
        try {
            if (renderer.domElement.requestPointerLock) {
                renderer.domElement.requestPointerLock();
            }
        } catch (e) {}
    }

    function tryMobileFullscreen() {
        if (!isTouchDevice) return;
        try {
            const el = document.documentElement;
            if (!document.fullscreenElement && el.requestFullscreen) {
                el.requestFullscreen().catch(() => {});
            }
        } catch (e) {}
    }

    function startNewGame(startWaveNum) {
        const initialWave = typeof startWaveNum === 'number' && startWaveNum >= 1 ? startWaveNum : 1;
        GameAudio.ensureContext();
        zombieMgr.reset();
        magicSys.reset();

        // Spawn player in center of the Colosseum (facing North toward Godzilla on Wave 20!)
        player.pos.set(0, PLAYER_EYE_HEIGHT, initialWave === 20 ? 16 : 0);
        player.velY = 0;
        player.yaw = 0;
        player.pitch = initialWave === 20 ? 0.14 : 0;
        player.onGround = true;
        player.invincible = true;
        player.isFlying = false;
        player.lastSpaceTap = 0;
        player.spaceHoldTime = 0;
        player.hp = PLAYER_MAX_HP;
        player.screenShake = 0;
        player.hurtFlash = 0;
        camThirdBlend = cameraMode === 'third' ? 1.0 : 0.0;
        magicSys.setThirdPersonMode(cameraMode === 'third');
        ninjaChar.setVisible(cameraMode === 'third');
        lastMouseX = null;
        lastMouseY = null;
        cursorNormX = 0;

        for (const k in keys) keys[k] = false;
        joyInput.x = 0;
        joyInput.y = 0;
        joyTouchId = null;
        lookTouchId = null;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';

        score = 0;
        totalKills = 0;
        magicSlamKills = 0;
        comboCount = 0;
        comboTimer = 0;
        victoryReturnTimer = 0;
        hadPointerLock = false;

        elScore.textContent = '0';
        elKillFeed.innerHTML = '';
        elBossBarWrap.classList.remove('show');
        updateHpHud();

        gameState = 'playing';
        titleScreen.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        gameoverScreen.classList.add('hidden');
        if (victoryScreen) victoryScreen.classList.add('hidden');
        hud.classList.remove('hidden');

        btnStart.blur();
        if (btnStartGodzilla) btnStartGodzilla.blur();
        renderer.domElement.focus();
        tryMobileFullscreen();
        requestLock();
        zombieMgr.startWave(initialWave);
    }

    function returnToTitle() {
        gameState = 'title';
        victoryReturnTimer = 0;
        magicSys.stopLaser();
        magicSys.setKatanaHolding(false);
        magicSys.releaseZombie(false);
        zombieMgr.reset();
        for (const k in keys) keys[k] = false;
        joyInput.x = 0;
        joyInput.y = 0;
        joyTouchId = null;
        lookTouchId = null;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }

        hud.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        gameoverScreen.classList.add('hidden');
        if (victoryScreen) victoryScreen.classList.add('hidden');
        titleScreen.classList.remove('hidden');
    }

    function triggerVictory() {
        gameState = 'victory';
        victoryReturnTimer = 5.5;
        magicSys.stopLaser();
        magicSys.setKatanaHolding(false);
        magicSys.releaseZombie(false);
        for (const k in keys) keys[k] = false;
        joyInput.x = 0;
        joyInput.y = 0;
        joyTouchId = null;
        lookTouchId = null;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }

        if (elVicKills) elVicKills.textContent = `${totalKills}마리`;
        if (elVicMagicKills) elVicMagicKills.textContent = `${magicSlamKills}마리`;
        if (elVicScore) elVicScore.textContent = score.toLocaleString();
        if (elVicCountdown) elVicCountdown.textContent = '5';
        if (victoryScreen) victoryScreen.classList.remove('hidden');
    }

    function pauseGame() {
        if (gameState !== 'playing') return;
        gameState = 'paused';
        magicSys.stopLaser();
        magicSys.setKatanaHolding(false);
        magicSys.releaseZombie(false);
        for (const k in keys) keys[k] = false;
        joyInput.x = 0;
        joyInput.y = 0;
        joyTouchId = null;
        lookTouchId = null;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
        pauseScreen.classList.remove('hidden');
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }

    function resumeGame() {
        if (gameState !== 'paused') return;
        gameState = 'playing';
        pauseScreen.classList.add('hidden');
        hadPointerLock = false;
        lastMouseX = null;
        lastMouseY = null;
        btnResume.blur();
        renderer.domElement.focus();
        requestLock();
    }

    function triggerGameOver() {
        gameState = 'gameover';
        magicSys.stopLaser();
        magicSys.releaseZombie(false);
        for (const k in keys) keys[k] = false;
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }

        const reachedWave = zombieMgr.getWave();
        saveBestRecord(reachedWave);

        elStatWave.textContent = `WAVE ${reachedWave}`;
        elStatKills.textContent = `${totalKills}마리`;
        elStatMagicKills.textContent = `${magicSlamKills}마리`;
        elStatScore.textContent = score.toLocaleString();
        elStatBest.textContent = `WAVE ${bestWave}`;

        gameoverScreen.classList.remove('hidden');
    }

    // ============================================================
    // 5. INPUT LISTENERS
    // ============================================================
    btnStart.addEventListener('click', () => startNewGame(1));
    if (btnStartGodzilla) {
        btnStartGodzilla.addEventListener('click', () => startNewGame(20));
    }
    btnResume.addEventListener('click', resumeGame);
    btnRestartPause.addEventListener('click', () => startNewGame(1));
    btnRestartOver.addEventListener('click', () => startNewGame(1));
    if (btnVictoryReturn) {
        btnVictoryReturn.addEventListener('click', returnToTitle);
    }
    if (btnPauseHud) {
        btnPauseHud.addEventListener('click', (e) => {
            e.stopPropagation();
            if (gameState === 'playing') pauseGame();
            else if (gameState === 'paused') resumeGame();
        });
    }
    if (btnViewHud) {
        btnViewHud.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleCameraMode();
            btnViewHud.blur();
            renderer.domElement.focus();
        });
        btnViewHud.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleCameraMode();
        }, { passive: false });
    }
    if (btnViewPause) {
        btnViewPause.addEventListener('click', () => toggleCameraMode());
    }
    if (btnTitleFps) {
        btnTitleFps.addEventListener('click', () => setCameraMode('first', false));
    }
    if (btnTitleTps) {
        btnTitleTps.addEventListener('click', () => setCameraMode('third', false));
    }
    if (btnTouchToggle) {
        btnTouchToggle.addEventListener('click', () => {
            mobileControlsEnabled = !mobileControlsEnabled;
            applyMobileModeUI();
        });
    }

    sensitivitySlider.addEventListener('input', () => {
        const val = parseFloat(sensitivitySlider.value);
        mouseSensitivity = val * 0.00055;
        sensitivityVal.textContent = val.toFixed(1);
    });

    function toggleMute() {
        const next = !GameAudio.isMuted();
        GameAudio.setMuted(next);
        btnMute.textContent = next ? '사운드: 꺼짐 (M)' : '사운드: 켜짐 (M)';
    }
    btnMute.addEventListener('click', toggleMute);

    document.addEventListener('pointerlockchange', () => {
        const locked = document.pointerLockElement === renderer.domElement;
        if (locked) {
            hadPointerLock = true;
        } else if (hadPointerLock && gameState === 'playing') {
            pauseGame();
        }
    });

    // Prevent browser context menu on right click (Telekinesis button!)
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    window.addEventListener('mousemove', (e) => {
        if (gameState !== 'playing') return;
        const locked = document.pointerLockElement === renderer.domElement;
        const maxPitch = Math.PI * 0.47;

        if (locked) {
            player.yaw -= e.movementX * mouseSensitivity;
            player.pitch -= e.movementY * mouseSensitivity;
            player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
            cursorNormX = 0;
        } else {
            // Smooth, steady fallback mouse-look when Pointer Lock is not active
            if (lastMouseX !== null && lastMouseY !== null) {
                const dx = e.clientX - lastMouseX;
                const dy = e.clientY - lastMouseY;
                if (Math.abs(dx) < 160 && Math.abs(dy) < 160) {
                    player.yaw -= dx * mouseSensitivity * 1.15;
                    player.pitch -= dy * mouseSensitivity * 1.15;
                    player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
                }
            }
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
            cursorNormX = 0;
        }
    });

    renderer.domElement.addEventListener('mousedown', (e) => {
        if (gameState !== 'playing') return;
        GameAudio.ensureContext();
        renderer.domElement.focus();
        if (document.pointerLockElement !== renderer.domElement) {
            requestLock();
        }
        if (e.button === 0) {
            // Left Click -> Shoot Auto-Aim Laser Wave (NO cooldown!)
            magicSys.startLaser();
        } else if (e.button === 1) {
            // Middle Click -> Instant Katana Slash!
            e.preventDefault();
            magicSys.setKatanaHolding(true);
        } else if (e.button === 2) {
            // Easy 1-Click Right Click -> 1st click lifts monster, 2nd click throws it!
            magicSys.toggleGrabOrThrow();
        }
    });

    window.addEventListener('mouseup', (e) => {
        if (e.button === 0) {
            magicSys.stopLaser();
        } else if (e.button === 1) {
            magicSys.setKatanaHolding(false);
        }
    });

    window.addEventListener('wheel', (e) => {
        if (gameState !== 'playing') return;
        if (magicSys.getHeldZombie()) {
            magicSys.adjustHoldDistance(-Math.sign(e.deltaY) * 1.4);
        }
    }, { passive: true });

    function mapActionKey(e) {
        const c = e.code || '';
        const k = (e.key || '').toLowerCase();
        if (c === 'KeyW' || c === 'ArrowUp' || k === 'w' || k === 'ㅈ') return 'forward';
        if (c === 'KeyS' || c === 'ArrowDown' || k === 's' || k === 'ㄴ') return 'backward';
        if (c === 'KeyA' || c === 'ArrowLeft' || k === 'a' || k === 'ㅁ') return 'left';
        if (c === 'KeyD' || c === 'ArrowRight' || k === 'd' || k === 'ㅇ') return 'right';
        if (c === 'Space' || k === ' ') return 'up';
        if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'ControlLeft' || c === 'ControlRight' || c === 'KeyC' || k === 'c' || k === 'ㅊ') return 'down';
        if (c === 'Digit1') return 'laserKey';
        if (c === 'Digit2' || c === 'KeyR' || k === 'r' || k === 'ㄱ') return 'liftKey';
        if (c === 'KeyE' || c === 'Digit3' || k === 'e' || k === 'ㄷ') return 'katana';
        if (c === 'KeyF' || c === 'Digit4' || k === 'f' || k === 'ㄹ') return 'massLift';
        if (c === 'KeyV' || c === 'F5' || k === 'v' || k === 'ㅍ') return 'toggleView';
        if (c === 'KeyM' || k === 'm' || k === 'ㅡ') return 'mute';
        if (c === 'KeyP' || k === 'p' || k === 'ㅔ') return 'pause';
        return null;
    }

    window.addEventListener('keydown', (e) => {
        const action = mapActionKey(e);
        if (action === 'mute') {
            toggleMute();
            return;
        }
        if (action === 'toggleView') {
            if (e.code === 'F5') e.preventDefault();
            if (!e.repeat) toggleCameraMode();
            return;
        }
        if (action === 'pause' || (e.code === 'Escape' && !hadPointerLock)) {
            if (gameState === 'playing') pauseGame();
            else if (gameState === 'paused') resumeGame();
            return;
        }
        if (gameState !== 'playing') return;

        if (action) {
            if (e.code === 'Space' || (e.code && e.code.startsWith('Arrow'))) {
                e.preventDefault();
            }
            const wasDown = !!keys[action];
            keys[action] = true;

            if (action === 'up') {
                // Super Easy Flight: Pressing Space IMMEDIATELY flies upward & hovers when released!
                player.isFlying = true;
                player.onGround = false;
            } else if (action === 'laserKey' && !wasDown) {
                magicSys.startLaser();
            } else if (action === 'liftKey' && !wasDown) {
                magicSys.toggleGrabOrThrow();
            } else if (action === 'katana') {
                // E key (or 3 / Middle Click): Katana Combo Slash & Crescent Blade Wave!
                magicSys.setKatanaHolding(true);
            } else if (action === 'massLift' && !wasDown) {
                magicSys.castMassLift();
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        const action = mapActionKey(e);
        if (action) {
            keys[action] = false;
            if (action === 'laserKey') {
                magicSys.stopLaser();
            } else if (action === 'katana') {
                magicSys.setKatanaHolding(false);
            }
        }
    });

    window.addEventListener('blur', () => {
        for (const k in keys) keys[k] = false;
        joyInput.x = 0;
        joyInput.y = 0;
        joyTouchId = null;
        lookTouchId = null;
        magicSys.stopLaser();
        magicSys.setKatanaHolding(false);
    });

    // ============================================================
    // 5B. SMARTPHONE MULTI-TOUCH CONTROLS (JOYSTICK + LOOK + BUTTONS)
    // ============================================================
    const JOY_MAX_RADIUS = 44;

    function updateJoystickFromPoint(clientX, clientY) {
        if (!mobileJoyZone) return;
        const rect = mobileJoyZone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > JOY_MAX_RADIUS) {
            dx = (dx / dist) * JOY_MAX_RADIUS;
            dy = (dy / dist) * JOY_MAX_RADIUS;
        }
        joyInput.x = dx / JOY_MAX_RADIUS;   // -1 (left) .. +1 (right)
        joyInput.y = -dy / JOY_MAX_RADIUS;  // +1 (forward) .. -1 (backward)
        if (joyKnob) {
            joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        }
    }

    function resetJoystick() {
        joyTouchId = null;
        joyInput.x = 0;
        joyInput.y = 0;
        if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
    }

    if (mobileJoyZone) {
        mobileJoyZone.addEventListener('touchstart', (e) => {
            if (gameState !== 'playing') return;
            e.preventDefault();
            e.stopPropagation();
            GameAudio.ensureContext();
            if (joyTouchId === null && e.changedTouches.length > 0) {
                const t = e.changedTouches[0];
                joyTouchId = t.identifier;
                updateJoystickFromPoint(t.clientX, t.clientY);
            }
        }, { passive: false });

        mobileJoyZone.addEventListener('touchmove', (e) => {
            if (joyTouchId === null) return;
            e.preventDefault();
            e.stopPropagation();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === joyTouchId) {
                    updateJoystickFromPoint(t.clientX, t.clientY);
                    break;
                }
            }
        }, { passive: false });

        const onJoyEnd = (e) => {
            if (joyTouchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === joyTouchId) {
                    resetJoystick();
                    break;
                }
            }
        };
        mobileJoyZone.addEventListener('touchend', onJoyEnd, { passive: false });
        mobileJoyZone.addEventListener('touchcancel', onJoyEnd, { passive: false });
    }

    // Touch-drag anywhere on the 3D canvas to smoothly rotate camera!
    renderer.domElement.addEventListener('touchstart', (e) => {
        if (gameState !== 'playing') return;
        e.preventDefault();
        GameAudio.ensureContext();
        if (lookTouchId === null && e.changedTouches.length > 0) {
            const t = e.changedTouches[0];
            lookTouchId = t.identifier;
            lookLastX = t.clientX;
            lookLastY = t.clientY;
        }
    }, { passive: false });

    renderer.domElement.addEventListener('touchmove', (e) => {
        if (gameState !== 'playing' || lookTouchId === null) return;
        e.preventDefault();
        const maxPitch = Math.PI * 0.47;
        for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === lookTouchId) {
                const dx = t.clientX - lookLastX;
                const dy = t.clientY - lookLastY;
                lookLastX = t.clientX;
                lookLastY = t.clientY;
                const touchSens = mouseSensitivity * 3.1;
                player.yaw -= dx * touchSens;
                player.pitch -= dy * touchSens;
                player.pitch = Math.max(-maxPitch, Math.min(maxPitch, player.pitch));
                break;
            }
        }
    }, { passive: false });

    const onLookEnd = (e) => {
        if (lookTouchId === null) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === lookTouchId) {
                lookTouchId = null;
                break;
            }
        }
    };
    renderer.domElement.addEventListener('touchend', onLookEnd, { passive: false });
    renderer.domElement.addEventListener('touchcancel', onLookEnd, { passive: false });

    // Helper to bind hold-style mobile buttons cleanly (supports multi-touch & mouse preview!)
    function bindHoldButton(btn, onDown, onUp) {
        if (!btn) return;
        let activeTouchId = null;

        btn.addEventListener('touchstart', (e) => {
            if (gameState !== 'playing') return;
            e.preventDefault();
            e.stopPropagation();
            GameAudio.ensureContext();
            if (activeTouchId === null && e.changedTouches.length > 0) {
                activeTouchId = e.changedTouches[0].identifier;
                btn.classList.add('pressed');
                onDown();
            }
        }, { passive: false });

        const endTouch = (e) => {
            if (activeTouchId === null) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === activeTouchId) {
                    activeTouchId = null;
                    btn.classList.remove('pressed');
                    onUp();
                    break;
                }
            }
        };
        btn.addEventListener('touchend', endTouch, { passive: false });
        btn.addEventListener('touchcancel', endTouch, { passive: false });

        // Also support mouse click if user turns on Touch Controls on PC
        btn.addEventListener('mousedown', (e) => {
            if (gameState !== 'playing') return;
            e.preventDefault();
            e.stopPropagation();
            btn.classList.add('pressed');
            onDown();
        });
        btn.addEventListener('mouseup', (e) => {
            e.stopPropagation();
            btn.classList.remove('pressed');
            onUp();
        });
        btn.addEventListener('mouseleave', () => {
            if (btn.classList.contains('pressed')) {
                btn.classList.remove('pressed');
                onUp();
            }
        });
    }

    function bindTapButton(btn, onTap) {
        if (!btn) return;
        btn.addEventListener('touchstart', (e) => {
            if (gameState !== 'playing') return;
            e.preventDefault();
            e.stopPropagation();
            GameAudio.ensureContext();
            btn.classList.add('pressed');
            onTap();
            setTimeout(() => btn.classList.remove('pressed'), 130);
        }, { passive: false });

        btn.addEventListener('mousedown', (e) => {
            if (gameState !== 'playing') return;
            e.preventDefault();
            e.stopPropagation();
            GameAudio.ensureContext();
            btn.classList.add('pressed');
            onTap();
            setTimeout(() => btn.classList.remove('pressed'), 130);
        });
    }

    bindHoldButton(
        mbtnLaser,
        () => magicSys.startLaser(),
        () => magicSys.stopLaser()
    );
    bindHoldButton(
        mbtnKatana,
        () => magicSys.setKatanaHolding(true),
        () => magicSys.setKatanaHolding(false)
    );
    bindHoldButton(
        mbtnFlyUp,
        () => {
            keys['up'] = true;
            player.isFlying = true;
            player.onGround = false;
        },
        () => { keys['up'] = false; }
    );
    bindHoldButton(
        mbtnFlyDown,
        () => { keys['down'] = true; },
        () => { keys['down'] = false; }
    );
    bindTapButton(mbtnLift, () => magicSys.toggleGrabOrThrow());
    bindTapButton(mbtnMass, () => magicSys.castMassLift());

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // ============================================================
    // 6. MAIN ANIMATION LOOP
    // ============================================================
    let lastTime = performance.now();
    let elapsed = 0;

    function updatePlayer(dt) {
        // Horizontal movement vector relative to camera yaw (WASD + Korean keys + Arrow keys + Mobile Joystick!)
        let moveForward = 0;
        let moveRight = 0;
        if (keys['forward']) moveForward += 1;
        if (keys['backward']) moveForward -= 1;
        if (keys['right']) moveRight += 1;
        if (keys['left']) moveRight -= 1;

        if (Math.abs(joyInput.x) > 0.08 || Math.abs(joyInput.y) > 0.08) {
            moveRight += joyInput.x;
            moveForward += joyInput.y;
        }

        player.moveForward = moveForward;
        player.moveRight = moveRight;

        const isMoving = Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05 || (keys['up'] || keys['down']);

        if (Math.abs(moveForward) > 0.05 || Math.abs(moveRight) > 0.05) {
            const len = Math.hypot(moveForward, moveRight);
            if (len > 1) {
                moveForward /= len;
                moveRight /= len;
            }

            // Fast, smooth comfortable speed (no need to hold a sprint key!)
            const speed = player.isFlying ? 16.5 : 13.0;

            const sinY = Math.sin(player.yaw);
            const cosY = Math.cos(player.yaw);
            const dx = (-sinY * moveForward + cosY * moveRight) * speed * dt;
            const dz = (-cosY * moveForward - sinY * moveRight) * speed * dt;
            player.pos.x += dx;
            player.pos.z += dz;
        }

        // Super Easy Flight: Space = rise smoothly, Release = hover in mid-air, Shift/C = descend to ground!
        if (player.isFlying || keys['up']) {
            const vSpeed = 13.5;
            let moveUp = 0;
            if (keys['up']) moveUp += 1;
            if (keys['down']) moveUp -= 1;

            player.pos.y += moveUp * vSpeed * dt;
            player.velY = 0;

            if (player.pos.y <= PLAYER_EYE_HEIGHT) {
                player.pos.y = PLAYER_EYE_HEIGHT;
                player.isFlying = false;
                player.onGround = true;
            } else {
                player.isFlying = true;
                player.onGround = false;
                if (player.pos.y > 46) player.pos.y = 46;
            }
        } else {
            player.pos.y = PLAYER_EYE_HEIGHT;
            player.velY = 0;
            player.onGround = true;
        }

        // Arena & Pillar collision (when flying high above the arena, allow flying over pillars & rim!)
        if (player.pos.y < 6.8) {
            world.clampPosition(player.pos, PLAYER_RADIUS);
        } else {
            const maxFlyR = world.ARENA_RADIUS + 14;
            const rDist = Math.hypot(player.pos.x, player.pos.z);
            if (rDist > maxFlyR) {
                player.pos.x = (player.pos.x / rDist) * maxFlyR;
                player.pos.z = (player.pos.z / rDist) * maxFlyR;
            }
        }

        // Smooth 1st-Person <-> 3rd-Person Camera Blend!
        const targetBlend = cameraMode === 'third' ? 1.0 : 0.0;
        camThirdBlend += (targetBlend - camThirdBlend) * Math.min(1, dt * 14);
        if (Math.abs(targetBlend - camThirdBlend) < 0.005) camThirdBlend = targetBlend;

        const showThirdBody = camThirdBlend > 0.14;
        magicSys.setThirdPersonMode(showThirdBody);
        ninjaChar.setVisible(showThirdBody);

        // Apply orientation first so we can derive exact forward/right vectors
        tmpEuler.set(player.pitch, player.yaw, 0, 'YXZ');
        camera.quaternion.setFromEuler(tmpEuler);

        // Apply gentle walk/hover bob (reduced in 3rd-person since the ninja animates!) + trauma screen shake
        let shakeX = 0, shakeY = 0;
        if (player.screenShake > 0) {
            player.screenShake = Math.max(0, player.screenShake - dt * 1.8);
            const s = player.screenShake * 0.25;
            shakeX = (Math.random() - 0.5) * s;
            shakeY = (Math.random() - 0.5) * s;
        }

        const bobScale = 1 - camThirdBlend * 0.72;
        const walkBob = (player.isFlying
            ? Math.sin(elapsed * 3.2) * 0.08
            : (isMoving && player.onGround ? Math.sin(elapsed * 11) * 0.065 : 0)) * bobScale;

        if (camThirdBlend <= 0.001) {
            camera.position.set(player.pos.x + shakeX, player.pos.y + walkBob + shakeY, player.pos.z);
        } else {
            tmpCamForward.set(0, 0, -1).applyQuaternion(camera.quaternion);
            tmpCamRight.set(1, 0, 0).applyQuaternion(camera.quaternion);

            // Over-the-right-shoulder pivot so the Ninja stands slightly left of the crosshair!
            tmpCamPivot.set(
                player.pos.x + tmpCamRight.x * THIRD_PERSON_SHOULDER_X * camThirdBlend,
                player.pos.y + (THIRD_PERSON_SHOULDER_Y + walkBob) * camThirdBlend,
                player.pos.z + tmpCamRight.z * THIRD_PERSON_SHOULDER_X * camThirdBlend
            );

            // Slightly pull back when flying for grand aerial view of the ninja & Colosseum
            let desiredDist = (player.isFlying ? THIRD_PERSON_DIST + 1.0 : THIRD_PERSON_DIST) * camThirdBlend;

            // Clamp against Colosseum outer arena walls when below rim height so camera never clips outside!
            if (tmpCamPivot.y < 6.8) {
                const maxCamR = world.ARENA_RADIUS - 0.9;
                for (let step = 0; step < 3; step++) {
                    tmpCamDesired.copy(tmpCamPivot).addScaledVector(tmpCamForward, -desiredDist);
                    const camR = Math.hypot(tmpCamDesired.x, tmpCamDesired.z);
                    if (camR > maxCamR) {
                        desiredDist = Math.max(1.2, desiredDist * (maxCamR / camR) * 0.92);
                    } else {
                        break;
                    }
                }
            }

            tmpCamDesired.copy(tmpCamPivot).addScaledVector(tmpCamForward, -desiredDist);

            // Prevent camera from dipping under the Colosseum sand floor when looking up at Godzilla!
            if (tmpCamDesired.y < 0.45) {
                tmpCamDesired.y = 0.45;
            }

            camera.position.set(
                tmpCamDesired.x + shakeX,
                tmpCamDesired.y + shakeY,
                tmpCamDesired.z
            );
        }

        camera.updateMatrixWorld(true);

        // Update 3D Ninja character BEFORE magicSys so laser & telekinesis beams snap directly to the ninja's hands!
        if (showThirdBody) {
            tmpNinjaFeet.set(player.pos.x, Math.max(0, player.pos.y - PLAYER_EYE_HEIGHT), player.pos.z);
            const kState = magicSys.getKatanaAnimState();
            ninjaChar.update(dt, elapsed, {
                feetPos: tmpNinjaFeet,
                yaw: player.yaw,
                pitch: player.pitch,
                moveForward: player.moveForward,
                moveRight: player.moveRight,
                isMoving,
                isFlying: player.isFlying,
                firingLaser: magicSys.isFiringLaser(),
                holdingZombie: !!magicSys.getHeldZombie(),
                katanaSwingProgress: kState.progress,
                katanaComboStep: kState.comboStep,
                katanaColor: kState.color,
                isTitleShowcase: false
            });
        }

        return isMoving;
    }

    function updateHud(dt) {
        // Zombies remaining
        elZombiesLeft.textContent = zombieMgr.getRemainingCount();

        // Boss bar
        const boss = zombieMgr.getActiveBoss();
        if (boss && boss.alive) {
            elBossBarWrap.classList.add('show');
            elBossBarWrap.classList.toggle('godzilla', boss.type === 'godzilla');
            elBossBarWrap.classList.toggle('phase2', boss.type === 'godzilla' && boss.kaijuPhase >= 2);
            const pct = Math.max(0, (boss.hp / boss.maxHp) * 100);
            elBossBarFill.style.width = `${pct}%`;
            const phaseTag = (boss.type === 'godzilla' && boss.kaijuPhase >= 2) ? ' [각성 PHASE 2]' : '';
            elBossBarText.textContent = `${boss.name}${phaseTag} (${Math.ceil(boss.hp).toLocaleString()} / ${boss.maxHp.toLocaleString()})`;
        } else {
            elBossBarWrap.classList.remove('show', 'godzilla', 'phase2');
            if (elBossAttackAlert) elBossAttackAlert.classList.remove('show', 'phase2');
        }

        if (bossAlertTimer > 0) {
            bossAlertTimer -= dt;
            if (bossAlertTimer <= 0 && elBossAttackAlert) {
                elBossAttackAlert.classList.remove('show', 'phase2');
            }
        }

        // Combo decay
        if (comboTimer > 0) {
            comboTimer -= dt;
            if (comboCount >= 2) {
                elComboBadge.textContent = `${comboCount} COMBO!`;
                elComboBadge.classList.add('show');
            }
        } else {
            comboCount = 0;
            elComboBadge.classList.remove('show');
        }

        // Wave banner fade
        if (bannerTimer > 0) {
            bannerTimer -= dt;
            if (bannerTimer <= 0) elWaveBanner.classList.remove('show');
        }

        // Radiant Shatter Screen Flash fade
        if (elFlashOverlay) {
            if (screenFlashAlpha > 0) {
                screenFlashAlpha = Math.max(0, screenFlashAlpha - dt * 1.15);
                elFlashOverlay.style.opacity = screenFlashAlpha.toFixed(2);
            } else {
                elFlashOverlay.style.opacity = '0';
            }
        }

        // Damage vignette fade
        if (player.hurtFlash > 0) {
            player.hurtFlash = Math.max(0, player.hurtFlash - dt * 1.4);
            elDamageVignette.style.opacity = player.hurtFlash.toFixed(2);
        } else {
            elDamageVignette.style.opacity = '0';
        }

        // Hit marker fade
        if (hitMarkerTimer > 0) {
            hitMarkerTimer -= dt;
            if (hitMarkerTimer <= 0) {
                elHitMarker.classList.remove('active', 'aerial');
            }
        }

        // Flight status indicator
        if (elFlightBadge) {
            if (player.isFlying) {
                const alt = Math.max(0, player.pos.y - PLAYER_EYE_HEIGHT).toFixed(1);
                elFlightBadge.textContent = `공중 비행 중 · 고도 ${alt}m (Space 상승 · Shift 내려오기)`;
                elFlightBadge.classList.add('active');
            } else {
                elFlightBadge.textContent = 'Space 누르면 바로 날기! (떼면 공중 정지)';
                elFlightBadge.classList.remove('active');
            }
        }

        // Ability active highlights & target hint
        const held = magicSys.getHeldZombie();
        const firing = magicSys.isFiringLaser();
        const slashing = magicSys.isSwingingKatana();

        cardLaser.classList.toggle('active', firing);
        cardTele.classList.toggle('active', !!held);
        cardKatana.classList.toggle('active', slashing);
        if (mbtnLift) {
            mbtnLift.classList.toggle('holding', !!held);
            const titleEl = mbtnLift.querySelector('.mbtn-title');
            const subEl = mbtnLift.querySelector('.mbtn-sub');
            if (titleEl) titleEl.textContent = held ? '던지기!' : '부양';
            if (subEl) subEl.textContent = held ? '강타 투척' : '1터치';
        }
        if (massLiftFlashTimer > 0) {
            massLiftFlashTimer -= dt;
            cardMass.classList.add('active');
        } else {
            cardMass.classList.remove('active');
        }

        if (held) {
            elCrosshair.className = 'crosshair holding';
            elTargetHint.textContent = `[공중 부양 중] ${held.name} — 우클릭: 던지기 · E: 공중 카타나 참격 · 좌클릭: 레이저`;
            elTargetHint.classList.add('show', 'holding');
        } else {
            const hover = magicSys.findTargetZombie(75, 22);
            if (hover) {
                elCrosshair.className = firing ? 'crosshair firing' : 'crosshair target';
                if (hover.type === 'godzilla') {
                    elTargetHint.textContent = `🛡️ ${hover.name} — 레이저·부양 반사! 오직 카타나(E)만 통함!`;
                    elTargetHint.classList.add('show', 'holding');
                } else {
                    elTargetHint.textContent = `자동조준: ${hover.name} — 좌클릭: 레이저 · 우클릭: 띄우기 · E: 카타나`;
                    elTargetHint.classList.add('show');
                    elTargetHint.classList.remove('holding');
                }
            } else {
                elCrosshair.className = firing ? 'crosshair firing' : 'crosshair';
                elTargetHint.classList.remove('show', 'holding');
            }
        }
    }

    function animate(now) {
        requestAnimationFrame(animate);
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        if (gameState === 'title') {
            // Dramatic cinematic orbit around our 3D Ninja standing inside the Colosseum!
            elapsed += dt;
            world.update(dt, elapsed);
            magicSys.setThirdPersonMode(true);
            ninjaChar.setVisible(true);
            tmpNinjaFeet.set(0, 0, 0);
            ninjaChar.update(dt, elapsed, {
                feetPos: tmpNinjaFeet,
                yaw: Math.PI * 0.15,
                pitch: 0.04,
                moveForward: 0,
                moveRight: 0,
                isMoving: false,
                isFlying: false,
                firingLaser: false,
                holdingZombie: false,
                katanaSwingProgress: -1,
                katanaComboStep: 0,
                katanaColor: 0x45f5ff,
                isTitleShowcase: true
            });
            const orbitA = elapsed * 0.22;
            camera.position.set(Math.cos(orbitA) * 8.5, 3.3 + Math.sin(elapsed * 0.45) * 0.45, Math.sin(orbitA) * 8.5);
            camera.lookAt(0, 1.45, 0);
            renderer.render(scene, camera);
            return;
        }

        if (gameState === 'playing') {
            elapsed += dt;
            const isMoving = updatePlayer(dt);
            world.update(dt, elapsed);
            zombieMgr.update(dt, elapsed, player.pos);
            magicSys.update(dt, elapsed, isMoving);
            updateHud(dt);
        } else if (gameState === 'victory') {
            elapsed += dt;
            world.update(dt, elapsed);
            magicSys.update(dt, elapsed, false);
            if (victoryReturnTimer > 0) {
                victoryReturnTimer -= dt;
                if (elVicCountdown) {
                    elVicCountdown.textContent = String(Math.max(1, Math.ceil(victoryReturnTimer)));
                }
                if (victoryReturnTimer <= 0) {
                    returnToTitle();
                }
            }
        } else if (gameState === 'gameover') {
            elapsed += dt;
            world.update(dt, elapsed);
            magicSys.update(dt, elapsed, false);
        }

        renderer.render(scene, camera);
    }

    // Expose tiny debug/inspection handle on window for verification if needed
    window.__COLOSSEUM_GAME__ = {
        getState: () => ({
            gameState,
            cameraMode,
            ninjaVisible: ninjaChar.root.visible,
            wave: zombieMgr.getWave(),
            zombiesAlive: zombieMgr.zombies.length,
            zombiesRemaining: zombieMgr.getRemainingCount(),
            hp: player.hp,
            invincible: player.invincible,
            isFlying: player.isFlying,
            score,
            totalKills,
            magicSlamKills,
            firingLaser: magicSys.isFiringLaser(),
            holdingZombie: !!magicSys.getHeldZombie(),
            playerPos: { x: player.pos.x, y: player.pos.y, z: player.pos.z },
            cameraPos: { x: camera.position.x, y: camera.position.y, z: camera.position.z }
        }),
        setCameraMode,
        toggleCameraMode,
        startNewGame
    };

    requestAnimationFrame(animate);
})();
