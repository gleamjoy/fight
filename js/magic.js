// First-Person Arcane Hands, Zero-Cooldown Laser Wave, Telekinesis Lift & VFX
window.MagicSystem = (function () {
    function createSystem(scene, camera, world, zombieMgr, callbacks) {
        const raycaster = new THREE.Raycaster();
        const screenCenter = new THREE.Vector2(0, 0);

        // ============================================================
        // 1. FIRST-PERSON 3D ARCANE HANDS (attached to camera)
        // ============================================================
        const handsGroup = new THREE.Group();
        camera.add(handsGroup);

        const sleeveMat = new THREE.MeshStandardMaterial({
            color: 0x161824,
            roughness: 0.78,
            metalness: 0.2
        });
        const bracerGoldMat = new THREE.MeshStandardMaterial({
            color: 0xe2b14a,
            roughness: 0.3,
            metalness: 0.85
        });
        const crimsonWrapMat = new THREE.MeshStandardMaterial({
            color: 0xd82349,
            roughness: 0.62,
            metalness: 0.14
        });
        const gloveMat = new THREE.MeshStandardMaterial({
            color: 0x24283b,
            roughness: 0.55,
            metalness: 0.42
        });

        // --- RIGHT HAND: NINJA LASER WAVE EMITTER ---
        const rightHandGroup = new THREE.Group();
        rightHandGroup.position.set(0.46, -0.34, -0.68);
        handsGroup.add(rightHandGroup);

        const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.5, 10), sleeveMat);
        rArm.rotation.x = Math.PI / 2;
        rArm.position.set(0.04, -0.04, 0.24);
        rightHandGroup.add(rArm);

        const rWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.055, 10), crimsonWrapMat);
        rWrap.rotation.x = Math.PI / 2;
        rWrap.position.set(0.025, -0.025, 0.12);
        rightHandGroup.add(rWrap);

        const rBracer = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.075, 0.14, 10), bracerGoldMat);
        rBracer.rotation.x = Math.PI / 2;
        rBracer.position.set(0.02, -0.02, 0.04);
        rightHandGroup.add(rBracer);

        const rPalm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.14), gloveMat);
        rPalm.position.set(0, 0, -0.07);
        rightHandGroup.add(rPalm);

        // Glowing cyan-magenta Laser Core hovering just ahead of right palm
        const laserCoreMat = new THREE.MeshBasicMaterial({ color: 0x55f6ff });
        const laserCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.062, 1), laserCoreMat);
        laserCore.position.set(-0.02, 0.02, -0.2);
        rightHandGroup.add(laserCore);

        const laserHandRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.11, 0.011, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0xff4df0, transparent: true, opacity: 0.9 })
        );
        laserHandRing.position.set(-0.02, 0.02, -0.2);
        rightHandGroup.add(laserHandRing);

        // --- FIRST-PERSON 3D ARCANE KATANA (아케인 카타나!) ---
        const katanaPivot = new THREE.Group();
        katanaPivot.position.set(0.38, -0.26, -0.52);
        handsGroup.add(katanaPivot);

        const katanaMesh = new THREE.Group();
        katanaPivot.add(katanaMesh);

        const handleMat = new THREE.MeshStandardMaterial({ color: 0x1a1524, roughness: 0.8 });
        const bladeSteelMat = new THREE.MeshStandardMaterial({
            color: 0xe2ecff,
            roughness: 0.18,
            metalness: 0.92
        });
        const bladeEdgeMat = new THREE.MeshBasicMaterial({
            color: 0x45f5ff,
            transparent: true,
            opacity: 0.92
        });

        // Hilt (Tsuka)
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.24, 8), handleMat);
        hilt.position.set(0, -0.1, 0);
        katanaMesh.add(hilt);

        // Pommel (Kashira)
        const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.024, 0.035, 8), bracerGoldMat);
        pommel.position.set(0, -0.22, 0);
        katanaMesh.add(pommel);

        // Guard (Tsuba)
        const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 14), bracerGoldMat);
        guard.position.set(0, 0.025, 0);
        katanaMesh.add(guard);

        // Main Steel Blade (slightly curved samurai silhouette using 2 angled segments!)
        const bladeLower = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.56, 0.046), bladeSteelMat);
        bladeLower.position.set(0, 0.31, -0.005);
        katanaMesh.add(bladeLower);

        const bladeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.42, 0.04), bladeSteelMat);
        bladeUpper.position.set(0, 0.78, -0.025);
        bladeUpper.rotation.x = 0.09;
        katanaMesh.add(bladeUpper);

        // Sharp Katana Tip (Kissaki)
        const bladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 4), bladeSteelMat);
        bladeTip.position.set(0, 1.04, -0.048);
        bladeTip.rotation.x = 0.12;
        bladeTip.scale.set(0.4, 1, 1);
        katanaMesh.add(bladeTip);

        // Glowing Arcane Energy Edge along the cutting blade!
        const edgeGlowLower = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.56, 0.016), bladeEdgeMat);
        edgeGlowLower.position.set(0, 0.31, -0.028);
        katanaMesh.add(edgeGlowLower);

        const edgeGlowUpper = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.44, 0.014), bladeEdgeMat);
        edgeGlowUpper.position.set(0, 0.79, -0.045);
        edgeGlowUpper.rotation.x = 0.09;
        katanaMesh.add(edgeGlowUpper);

        // Default sleek samurai ready stance
        katanaMesh.rotation.set(-0.38, -0.28, 0.34);

        // --- LEFT HAND: TELEKINESIS LIFT ORB ---
        const leftHandGroup = new THREE.Group();
        leftHandGroup.position.set(-0.46, -0.34, -0.68);
        handsGroup.add(leftHandGroup);

        const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.5, 10), sleeveMat);
        lArm.rotation.x = Math.PI / 2;
        lArm.position.set(-0.04, -0.04, 0.24);
        leftHandGroup.add(lArm);

        const lWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.055, 10), crimsonWrapMat);
        lWrap.rotation.x = Math.PI / 2;
        lWrap.position.set(-0.025, -0.025, 0.12);
        leftHandGroup.add(lWrap);

        const lBracer = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.075, 0.14, 10), bracerGoldMat);
        lBracer.rotation.x = Math.PI / 2;
        lBracer.position.set(-0.02, -0.02, 0.04);
        leftHandGroup.add(lBracer);

        const lPalm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.14), gloveMat);
        lPalm.position.set(0, 0, -0.07);
        leftHandGroup.add(lPalm);

        // Violet Gravity / Telekinesis Orb hovering ahead of left palm
        const teleCoreMat = new THREE.MeshBasicMaterial({ color: 0xc973ff });
        const teleCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.065, 1), teleCoreMat);
        teleCore.position.set(0.02, 0.03, -0.2);
        leftHandGroup.add(teleCore);

        const teleHandRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.115, 0.011, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.88 })
        );
        teleHandRing.position.set(0.02, 0.03, -0.2);
        leftHandGroup.add(teleHandRing);

        // ============================================================
        // 2. LASER WAVE (레이저파) VISUALS — Core Beam + Traveling Wave Rings!
        // ============================================================
        const laserGroup = new THREE.Group();
        laserGroup.visible = false;
        scene.add(laserGroup);

        // Inner white-cyan beam (unit length along +Z so lookAt aims it cleanly!)
        const coreGeo = new THREE.CylinderGeometry(0.075, 0.075, 1, 10, 1, true);
        coreGeo.rotateX(Math.PI / 2);
        coreGeo.translate(0, 0, 0.5);
        const coreBeam = new THREE.Mesh(
            coreGeo,
            new THREE.MeshBasicMaterial({
                color: 0xe6ffff,
                transparent: true,
                opacity: 0.96,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        laserGroup.add(coreBeam);

        // Outer glowing cyan/magenta energy sheath
        const outerGeo = new THREE.CylinderGeometry(0.24, 0.24, 1, 12, 1, true);
        outerGeo.rotateX(Math.PI / 2);
        outerGeo.translate(0, 0, 0.5);
        const outerBeam = new THREE.Mesh(
            outerGeo,
            new THREE.MeshBasicMaterial({
                color: 0x38d9ff,
                transparent: true,
                opacity: 0.45,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        laserGroup.add(outerBeam);

        // Traveling Wave Rings ("레이저파" pulsing wave rings flying along the beam!)
        const waveRingCount = 10;
        const waveRings = [];
        const waveRingGeo = new THREE.TorusGeometry(0.32, 0.045, 8, 20);
        for (let i = 0; i < waveRingCount; i++) {
            const ring = new THREE.Mesh(
                waveRingGeo,
                new THREE.MeshBasicMaterial({
                    color: i % 2 === 0 ? 0xff4df0 : 0x45f5ff,
                    transparent: true,
                    opacity: 0.88,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                })
            );
            laserGroup.add(ring);
            waveRings.push(ring);
        }

        // Impact glowing orb + dynamic point light
        const impactOrb = new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 12, 10),
            new THREE.MeshBasicMaterial({
                color: 0xaaffff,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        impactOrb.visible = false;
        scene.add(impactOrb);

        const laserLight = new THREE.PointLight(0x45e8ff, 0, 18, 1.5);
        scene.add(laserLight);

        // Deflected Laser Ricochet Beam (when Godzilla bounces the Laser Wave off his armor!)
        const deflectBeamGroup = new THREE.Group();
        deflectBeamGroup.visible = false;
        scene.add(deflectBeamGroup);

        const deflectCore = new THREE.Mesh(
            coreGeo,
            new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        const deflectOuter = new THREE.Mesh(
            outerGeo,
            new THREE.MeshBasicMaterial({
                color: 0xffd166,
                transparent: true,
                opacity: 0.65,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        const deflectShieldRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.4, 0.12, 8, 24),
            new THREE.MeshBasicMaterial({
                color: 0xffd166,
                transparent: true,
                opacity: 0.9,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        deflectBeamGroup.add(deflectCore);
        deflectBeamGroup.add(deflectOuter);
        deflectBeamGroup.add(deflectShieldRing);

        // ============================================================
        // 3. TELEKINESIS TETHER BEAM (좌수 -> 들어올린 몬스터 마력 광선)
        // ============================================================
        const tetherMat = new THREE.MeshBasicMaterial({
            color: 0xc066ff,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const tetherGeo = new THREE.CylinderGeometry(0.045, 0.14, 1, 8, 1, true);
        tetherGeo.rotateX(Math.PI / 2);
        tetherGeo.translate(0, 0, 0.5);
        const tetherBeam = new THREE.Mesh(tetherGeo, tetherMat);
        tetherBeam.visible = false;
        scene.add(tetherBeam);

        const teleLight = new THREE.PointLight(0xb84dff, 0, 16, 1.5);
        scene.add(teleLight);

        // ============================================================
        // 4. PARTICLES & EXPANDING SHOCKWAVE RINGS
        // ============================================================
        const particles = [];
        const shockwaves = [];
        const slashWaves = []; // Flying Katana Crescent Blade Waves!
        const particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
        const shockGeo = new THREE.RingGeometry(0.6, 1.0, 32);
        shockGeo.rotateX(-Math.PI / 2);

        // Crescent blade wave geometry (glowing samurai slash arc!)
        const crescentGeo = new THREE.TorusGeometry(1.5, 0.13, 8, 24, Math.PI * 0.88);
        crescentGeo.rotateZ(-Math.PI * 0.44);

        function spawnParticles(pos, colorHex, count, speed, life) {
            const mat = new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 0.95
            });
            for (let i = 0; i < count; i++) {
                const mesh = new THREE.Mesh(particleGeo, mat.clone());
                mesh.position.copy(pos);
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.random() * Math.PI;
                const spd = speed * (0.4 + Math.random() * 0.85);
                const vel = new THREE.Vector3(
                    Math.sin(phi) * Math.cos(theta) * spd,
                    Math.abs(Math.cos(phi)) * spd + 1.5,
                    Math.sin(phi) * Math.sin(theta) * spd
                );
                scene.add(mesh);
                particles.push({ mesh, vel, life: life * (0.7 + Math.random() * 0.5), maxLife: life });
            }
        }

        function spawnShockwave(pos, colorHex, maxScale, duration) {
            const mesh = new THREE.Mesh(
                shockGeo,
                new THREE.MeshBasicMaterial({
                    color: colorHex,
                    transparent: true,
                    opacity: 0.9,
                    side: THREE.DoubleSide,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                })
            );
            mesh.position.set(pos.x, Math.max(0.08, pos.y), pos.z);
            scene.add(mesh);
            shockwaves.push({ mesh, age: 0, duration, maxScale });
        }

        // ============================================================
        // 5. MAGIC STATE & CONTROLS (ZERO COOLDOWN!)
        // ============================================================
        let firingLaser = false;
        let laserHitSoundTimer = 0;
        let laserSparkTimer = 0;
        let deflectAlertCooldown = 0;

        // Katana Combo State (zero cooldown — rapid continuous combo!)
        let katanaHolding = false;
        let katanaComboStep = 0;
        let katanaSwingTimer = 0;
        let katanaSwingDur = 0.22;
        let katanaAutoTimer = 0;
        let katanaSwingRoll = 0;
        let katanaLastColor = 0x45f5ff;

        // Third-Person View & Ninja Character Binding
        let isThirdPerson = false;
        let ninjaChar = null;
        let getPlayerPosFn = null;

        let heldZombie = null;
        let holdDistance = 10.5;
        const prevHeldPos = new THREE.Vector3();
        const heldVelocity = new THREE.Vector3();

        const tmpDir = new THREE.Vector3();
        const tmpCamPos = new THREE.Vector3();
        const tmpPlayerPos = new THREE.Vector3();
        const tmpOrigin = new THREE.Vector3();
        const tmpTarget = new THREE.Vector3();

        function getActorCenter(outVec) {
            if (getPlayerPosFn) {
                return outVec.copy(getPlayerPosFn());
            }
            return camera.getWorldPosition(outVec);
        }

        function setNinjaBinding(ninja, playerPosGetter) {
            ninjaChar = ninja;
            getPlayerPosFn = playerPosGetter;
        }

        function setThirdPersonMode(enabled) {
            isThirdPerson = !!enabled;
            handsGroup.visible = !isThirdPerson;
        }

        // Find best zombie near crosshair (super generous smart auto-aim cone!)
        function findTargetZombie(maxRange, coneDeg) {
            camera.getWorldPosition(tmpCamPos);
            camera.getWorldDirection(tmpDir);
            getActorCenter(tmpPlayerPos);

            raycaster.setFromCamera(screenCenter, camera);
            const hits = raycaster.intersectObjects(zombieMgr.hitBoxes, false);
            for (let i = 0; i < hits.length; i++) {
                if (hits[i].distance > maxRange) break;
                const z = hits[i].object.userData.zombie;
                if (!z || !z.alive) continue;
                if (isThirdPerson) {
                    const ahead = tmpTarget.copy(hits[i].point).sub(tmpPlayerPos).dot(tmpDir);
                    if (ahead < -1.2) continue;
                }
                return z;
            }

            // Generous magnetic auto-aim cone so hitting & lifting monsters feels effortless!
            let bestZ = null;
            let bestScore = Infinity;
            const angleRad = ((coneDeg || 22) * Math.PI) / 180;
            const minDot = Math.cos(angleRad);

            for (let i = 0; i < zombieMgr.zombies.length; i++) {
                const z = zombieMgr.zombies[i];
                if (!z.alive) continue;
                tmpTarget.set(z.pos.x, z.pos.y + z.height * 0.55, z.pos.z);
                if (isThirdPerson) {
                    const ahead = tmpTarget.clone().sub(tmpPlayerPos).dot(tmpDir);
                    if (ahead < -0.5) continue;
                }
                const toZ = tmpTarget.clone().sub(tmpCamPos);
                const dist = toZ.length();
                if (dist > maxRange || dist < 0.5) continue;
                const dot = toZ.divideScalar(dist).dot(tmpDir);
                if (dot >= minDot) {
                    const anglePenalty = (1 - dot) * 45;
                    const score = anglePenalty + dist * 0.08;
                    if (score < bestScore) {
                        bestScore = score;
                        bestZ = z;
                    }
                }
            }
            return bestZ;
        }

        function startLaser() {
            firingLaser = true;
            GameAudio.setLaserActive(true);
        }

        function stopLaser() {
            firingLaser = false;
            laserGroup.visible = false;
            deflectBeamGroup.visible = false;
            impactOrb.visible = false;
            laserLight.intensity = 0;
            GameAudio.setLaserActive(false);
        }

        // Easy 1-click Telekinesis: 1st click lifts monster, 2nd click throws it!
        function toggleGrabOrThrow() {
            if (heldZombie && heldZombie.alive) {
                releaseZombie(true);
                return 'thrown';
            }
            const ok = tryGrabZombie();
            return ok ? 'grabbed' : 'none';
        }

        function tryGrabZombie() {
            if (heldZombie && heldZombie.alive) return false;
            // Very generous 26-deg cone + fallback to closest zombie in front!
            let target = findTargetZombie(75, 26);
            if (!target && zombieMgr.zombies.length > 0) {
                // If none inside cone, grab closest alive zombie within 22m
                getActorCenter(tmpPlayerPos);
                let bestD = 22;
                for (let i = 0; i < zombieMgr.zombies.length; i++) {
                    const z = zombieMgr.zombies[i];
                    if (!z.alive) continue;
                    const d = z.pos.distanceTo(tmpPlayerPos);
                    if (d < bestD) {
                        bestD = d;
                        target = z;
                    }
                }
            }
            if (!target) return false;

            // GODZILLA DEFLECTS TELEKINESIS LIFT!
            if (target.type === 'godzilla') {
                GameAudio.playDeflect();
                const barrierPos = target.pos.clone().add(new THREE.Vector3(0, target.height * 0.45, 0));
                spawnParticles(barrierPos, 0xffd166, 22, 10, 0.5);
                spawnShockwave(target.pos, 0xffd166, 12.0, 0.48);
                if (callbacks && callbacks.onScreenShake) callbacks.onScreenShake(0.22);
                if (callbacks && callbacks.onGodzillaDeflect) {
                    callbacks.onGodzillaDeflect('lift');
                }
                return false;
            }

            heldZombie = target;
            heldZombie.isHeld = true;
            heldZombie.isAirborne = true;
            heldZombie.wasThrown = false;
            heldZombie.vel.set(0, 0, 0);

            getActorCenter(tmpPlayerPos);
            const dist = tmpPlayerPos.distanceTo(heldZombie.pos);
            if (heldZombie.type === 'godzilla') {
                holdDistance = Math.max(24.0, Math.min(34.0, dist));
            } else {
                holdDistance = Math.max(7.5, Math.min(18.0, dist));
            }
            prevHeldPos.copy(heldZombie.pos);
            heldVelocity.set(0, 0, 0);

            GameAudio.playGrab();
            GameAudio.setTelekinesisActive(true);
            spawnParticles(
                heldZombie.pos.clone().add(new THREE.Vector3(0, heldZombie.height * 0.5, 0)),
                0xc86bff, heldZombie.type === 'godzilla' ? 28 : 14, 7.5, 0.55
            );
            spawnShockwave(heldZombie.pos, 0xc86bff, heldZombie.type === 'godzilla' ? 11.0 : 3.2, 0.45);
            return true;
        }

        function releaseZombie(isForceThrow) {
            if (!heldZombie) return;
            const z = heldZombie;
            heldZombie = null;
            tetherBeam.visible = false;
            teleLight.intensity = 0;
            GameAudio.setTelekinesisActive(false);

            if (!z.alive) return;
            z.isHeld = false;
            z.isAirborne = true;

            if (isForceThrow) {
                // Force Launch (E key): blast zombie forward like a cannonball!
                camera.getWorldDirection(tmpDir);
                const launchSpeed = 38 / Math.sqrt(z.mass);
                z.vel.copy(tmpDir).multiplyScalar(launchSpeed);
                z.vel.y += 4.5;
                z.wasThrown = true;
                z.spinVel.set(7.5, 5.0, -6.5);
                GameAudio.playForceThrow();
                spawnParticles(z.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd166, 20, 9, 0.5);
                if (callbacks && callbacks.onScreenShake) callbacks.onScreenShake(0.28);
            } else {
                // Smooth release with player's mouse swing momentum!
                const fling = heldVelocity.clone().multiplyScalar(1.35);
                const maxFling = 28;
                if (fling.length() > maxFling) fling.setLength(maxFling);
                z.vel.copy(fling);
                if (fling.length() > 11) {
                    z.wasThrown = true;
                }
                z.spinVel.set(
                    (Math.random() - 0.5) * 6,
                    (Math.random() - 0.5) * 6,
                    (Math.random() - 0.5) * 6
                );
            }
        }

        // Katana Slash + Flying Crescent Blade Wave! (Zero Cooldown!)
        function swingKatana() {
            const step = katanaComboStep % 4;
            katanaComboStep++;
            const isFinisher = step === 3;

            katanaSwingDur = isFinisher ? 0.28 : 0.2;
            katanaSwingTimer = katanaSwingDur;
            katanaAutoTimer = isFinisher ? 0.26 : 0.21;

            // Alternate slash tilt angles for stylish 4-hit samurai combo!
            const rollAngles = [-0.25, Math.PI + 0.3, -0.75, 0.0];
            katanaSwingRoll = rollAngles[step];

            const slashColor = isFinisher ? 0xffd166 : (step % 2 === 0 ? 0x45f5ff : 0xff4d9e);
            katanaLastColor = slashColor;
            bladeEdgeMat.color.setHex(slashColor);

            GameAudio.playKatanaSlash(step);

            camera.getWorldPosition(tmpCamPos);
            camera.getWorldDirection(tmpDir);
            getActorCenter(tmpPlayerPos);

            // Aim point along crosshair ray so 3rd-person blade waves converge accurately on crosshair!
            const aimPoint = tmpCamPos.clone().addScaledVector(tmpDir, 42);
            const originBase = isThirdPerson
                ? tmpPlayerPos.clone().add(new THREE.Vector3(0, -0.25, 0))
                : tmpCamPos.clone();
            const launchDir = isThirdPerson
                ? aimPoint.sub(originBase).normalize()
                : tmpDir.clone();

            // Spawn a gleaming Flying Crescent Blade Wave projectile!
            const waveGroup = new THREE.Group();
            const outerArc = new THREE.Mesh(
                crescentGeo,
                new THREE.MeshBasicMaterial({
                    color: slashColor,
                    transparent: true,
                    opacity: 0.92,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                    side: THREE.DoubleSide
                })
            );
            const innerArc = new THREE.Mesh(
                crescentGeo,
                new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0.9,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                    side: THREE.DoubleSide
                })
            );
            innerArc.scale.set(0.95, 0.95, 0.6);
            waveGroup.add(outerArc);
            waveGroup.add(innerArc);

            const startPos = originBase.clone().addScaledVector(launchDir, isThirdPerson ? 1.7 : 2.2);
            waveGroup.position.copy(startPos);
            waveGroup.lookAt(startPos.clone().add(launchDir));
            waveGroup.rotateZ(katanaSwingRoll);
            const waveScale = isFinisher ? 1.85 : 1.15;
            waveGroup.scale.setScalar(waveScale);
            scene.add(waveGroup);

            slashWaves.push({
                mesh: waveGroup,
                mats: [outerArc.material, innerArc.material],
                pos: startPos,
                vel: launchDir.clone().multiplyScalar(isFinisher ? 44 : 36),
                radius: isFinisher ? 3.8 : 2.6,
                damage: isFinisher ? 175 : 95,
                isFinisher,
                color: slashColor,
                hitSet: new Set(),
                age: 0,
                maxAge: isFinisher ? 0.68 : 0.52
            });

            // Instant wide close-range melee cleave right in front of the player/ninja!
            let hitAny = false;
            const cleaveRange = isFinisher ? 8.5 : 6.8;
            const cleaveDmg = isFinisher ? 150 : 88;
            for (let i = zombieMgr.zombies.length - 1; i >= 0; i--) {
                const z = zombieMgr.zombies[i];
                if (!z.alive) continue;
                const zCenter = z.pos.clone().add(new THREE.Vector3(0, z.height * 0.5, 0));
                const toZ = zCenter.sub(tmpPlayerPos);
                const dist = toZ.length();
                // Account for monster radius so colossal Godzilla is reliably hit in close-to-mid range!
                if (dist <= cleaveRange + z.radius) {
                    const dot = toZ.clone().divideScalar(dist || 1).dot(launchDir);
                    if (dot > 0.2 || dist < 3.5 + z.radius) {
                        const isAerial = z.isHeld || z.isAirborne;
                        const dmg = isAerial ? cleaveDmg * 1.7 : cleaveDmg;
                        const src = isAerial ? 'aerial_katana' : (isFinisher ? 'katana_finisher' : 'katana');
                        if (!z.isHeld && z.type !== 'godzilla') {
                            z.vel.x += launchDir.x * (isFinisher ? 16 : 9);
                            z.vel.z += launchDir.z * (isFinisher ? 16 : 9);
                            if (isFinisher) {
                                z.vel.y = Math.max(z.vel.y, 9.5);
                                z.isAirborne = true;
                                z.spinVel.set(5, 4, -5);
                            }
                        }
                        const hitPos = z.type === 'godzilla'
                            ? tmpPlayerPos.clone().addScaledVector(launchDir, Math.max(2, dist - z.radius))
                            : z.pos.clone().add(new THREE.Vector3(0, 1.1, 0));
                        zombieMgr.damageZombie(z, dmg, src, hitPos);
                        spawnParticles(hitPos, slashColor, z.type === 'godzilla' ? 16 : 10, 9, 0.4);
                        hitAny = true;
                    }
                }
            }

            if (hitAny) {
                GameAudio.playKatanaHit();
                if (callbacks && callbacks.onHitMarker) callbacks.onHitMarker(isFinisher);
            }
            if (callbacks && callbacks.onScreenShake) {
                callbacks.onScreenShake(isFinisher ? 0.2 : 0.08);
            }
            if (callbacks && callbacks.onKatanaSwing) {
                callbacks.onKatanaSwing(isFinisher);
            }
        }

        function setKatanaHolding(holding) {
            const wasHolding = katanaHolding;
            katanaHolding = !!holding;
            if (katanaHolding && !wasHolding && katanaAutoTimer <= 0) {
                swingKatana();
            }
        }

        // F key: Mass Levitation Wave (lifts all nearby zombies — Godzilla deflects it!)
        function castMassLift() {
            getActorCenter(tmpPlayerPos);
            if (ninjaChar) ninjaChar.triggerMassLift();

            let liftedCount = 0;
            let deflectedGodzilla = false;
            for (let i = 0; i < zombieMgr.zombies.length; i++) {
                const z = zombieMgr.zombies[i];
                if (!z.alive || z.isHeld) continue;
                const dist = z.pos.distanceTo(tmpPlayerPos);
                if (dist <= 22 + z.radius) {
                    if (z.type === 'godzilla') {
                        deflectedGodzilla = true;
                        spawnShockwave(z.pos, 0xffd166, 13, 0.5);
                        spawnParticles(z.pos.clone().add(new THREE.Vector3(0, 8, 0)), 0xffd166, 20, 10, 0.5);
                        continue;
                    }
                    const liftVel = (14.5 + Math.random() * 4.0) / Math.sqrt(z.mass * 0.75);
                    z.vel.y = Math.max(z.vel.y, liftVel);
                    // Gentle outward push
                    const pushX = z.pos.x - tmpPlayerPos.x;
                    const pushZ = z.pos.z - tmpPlayerPos.z;
                    const d = Math.hypot(pushX, pushZ) || 1;
                    z.vel.x += (pushX / d) * 4.5;
                    z.vel.z += (pushZ / d) * 4.5;
                    z.isAirborne = true;
                    z.peakY = Math.max(z.peakY, z.pos.y + 4);
                    z.spinVel.set(
                        (Math.random() - 0.5) * 6,
                        (Math.random() - 0.5) * 7,
                        (Math.random() - 0.5) * 6
                    );
                    spawnParticles(z.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0xd07aff, 8, 5, 0.45);
                    liftedCount++;
                }
            }

            if (deflectedGodzilla) {
                GameAudio.playDeflect();
                if (callbacks && callbacks.onGodzillaDeflect) {
                    callbacks.onGodzillaDeflect('lift');
                }
            } else {
                GameAudio.playMassLift();
            }
            const waveCenter = tmpPlayerPos.clone();
            waveCenter.y = Math.max(0.2, tmpPlayerPos.y - 1.55);
            spawnShockwave(waveCenter, 0xc86bff, 18, 0.55);
            spawnShockwave(waveCenter, 0xffd166, 12, 0.45);
            if (callbacks && callbacks.onScreenShake) callbacks.onScreenShake(0.22);
            if (callbacks && callbacks.onMassLift) callbacks.onMassLift(liftedCount);
        }

        function adjustHoldDistance(delta) {
            if (!heldZombie) return;
            holdDistance = Math.max(5.5, Math.min(36.0, holdDistance + delta));
        }

        function updateLaser(dt, elapsed) {
            if (deflectAlertCooldown > 0) deflectAlertCooldown -= dt;
            if (!firingLaser) {
                deflectBeamGroup.visible = false;
                return;
            }

            raycaster.setFromCamera(screenCenter, camera);
            getActorCenter(tmpPlayerPos);
            const maxDist = 110;

            // Check direct zombie hitboxes first, then Smart Auto-Aim lock!
            const zHits = raycaster.intersectObjects(zombieMgr.hitBoxes, false);
            let hitDist = maxDist;
            let hitZombie = null;
            let hitPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, maxDist);

            for (let i = 0; i < zHits.length; i++) {
                if (zHits[i].distance >= hitDist) break;
                const cand = zHits[i].object.userData.zombie;
                if (!cand || !cand.alive) continue;
                if (isThirdPerson) {
                    const ahead = tmpTarget.copy(zHits[i].point).sub(tmpPlayerPos).dot(raycaster.ray.direction);
                    if (ahead < -1.0) continue;
                }
                hitDist = zHits[i].distance;
                hitPoint = zHits[i].point.clone();
                hitZombie = cand;
                break;
            }
            if (!hitZombie) {
                // Smart Auto-Aim Assist: automatically locks Laser Wave onto zombie near crosshair!
                const autoTarget = findTargetZombie(maxDist, 16);
                if (autoTarget && autoTarget.alive) {
                    hitZombie = autoTarget;
                    hitPoint = autoTarget.pos.clone().add(new THREE.Vector3(0, autoTarget.height * 0.55, 0));
                    hitDist = raycaster.ray.origin.distanceTo(hitPoint);
                }
            }

            // Also check floor intersection (y = 0) so laser splashes on sand
            if (raycaster.ray.direction.y < -0.001) {
                const tFloor = -raycaster.ray.origin.y / raycaster.ray.direction.y;
                if (tFloor > 0.5 && tFloor < hitDist) {
                    hitDist = tFloor;
                    hitPoint = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, tFloor);
                    hitZombie = null;
                }
            }

            // Also clamp to Colosseum wall radius
            const rHit = Math.hypot(hitPoint.x, hitPoint.z);
            if (rHit > world.ARENA_RADIUS + 1.5 && !hitZombie) {
                const scale = (world.ARENA_RADIUS + 0.6) / rHit;
                hitPoint.x *= scale;
                hitPoint.z *= scale;
                hitDist = raycaster.ray.origin.distanceTo(hitPoint);
            }

            // Position Laser Wave from Right Hand Crystal (Ninja's palm in 3rd-person!) -> Hit Point
            if (isThirdPerson && ninjaChar) {
                ninjaChar.getRightHandOrigin(tmpOrigin);
            } else {
                laserCore.getWorldPosition(tmpOrigin);
            }
            const beamLen = Math.max(0.5, tmpOrigin.distanceTo(hitPoint));

            laserGroup.visible = true;
            laserGroup.position.copy(tmpOrigin);
            laserGroup.lookAt(hitPoint);

            const pulse = 1 + Math.sin(elapsed * 42) * 0.22;
            coreBeam.scale.set(pulse, pulse, beamLen);
            outerBeam.scale.set(pulse * 1.15, pulse * 1.15, beamLen);

            // Animate traveling wave rings racing down the laser beam!
            const waveSpeed = 38;
            for (let i = 0; i < waveRingCount; i++) {
                const ring = waveRings[i];
                const distAlong = ((elapsed * waveSpeed + (i / waveRingCount) * beamLen) % beamLen);
                ring.position.set(0, 0, distAlong);
                const rScale = 0.75 + Math.sin(distAlong * 1.4 - elapsed * 20) * 0.35;
                ring.scale.set(rScale, rScale, 1);
            }

            // Impact orb & dynamic light
            impactOrb.visible = true;
            impactOrb.position.copy(hitPoint);
            const orbScale = 0.8 + Math.sin(elapsed * 55) * 0.3;
            impactOrb.scale.setScalar(orbScale);

            laserLight.position.copy(hitPoint).add(new THREE.Vector3(0, 0.5, 0));
            laserLight.intensity = 2.8 + Math.sin(elapsed * 40) * 0.6;

            // Continuous spark particles at impact point
            laserSparkTimer -= dt;
            if (laserSparkTimer <= 0) {
                laserSparkTimer = 0.045;
                spawnParticles(hitPoint, hitZombie ? 0xff4df0 : 0x55f6ff, 2, 6.5, 0.26);
            }

            // Apply continuous Laser Wave damage (OR DEFLECT off Godzilla!)
            if (hitZombie && hitZombie.alive) {
                if (hitZombie.type === 'godzilla') {
                    // GODZILLA DEFLECTS LASER WAVE! Render blazing ricochet beam bouncing skyward!
                    const bounceDir = raycaster.ray.direction.clone().negate();
                    bounceDir.x += Math.sin(elapsed * 9) * 0.85 + 0.55;
                    bounceDir.y = Math.abs(bounceDir.y) + 0.75;
                    bounceDir.z += Math.cos(elapsed * 7) * 0.65;
                    bounceDir.normalize();
                    const bounceEnd = hitPoint.clone().addScaledVector(bounceDir, 28);

                    deflectBeamGroup.visible = true;
                    deflectBeamGroup.position.copy(hitPoint);
                    deflectBeamGroup.lookAt(bounceEnd);
                    deflectCore.scale.set(pulse * 1.1, pulse * 1.1, 28);
                    deflectOuter.scale.set(pulse * 1.35, pulse * 1.35, 28);
                    deflectShieldRing.rotation.z = elapsed * 10;
                    deflectShieldRing.scale.setScalar(1 + Math.sin(elapsed * 30) * 0.25);

                    laserSparkTimer -= dt;
                    if (laserSparkTimer <= 0) {
                        laserSparkTimer = 0.05;
                        spawnParticles(hitPoint, 0xffd166, 4, 11, 0.32);
                    }

                    laserHitSoundTimer -= dt;
                    if (laserHitSoundTimer <= 0) {
                        laserHitSoundTimer = 0.24;
                        GameAudio.playDeflect();
                        if (deflectAlertCooldown <= 0 && callbacks && callbacks.onGodzillaDeflect) {
                            deflectAlertCooldown = 1.6;
                            callbacks.onGodzillaDeflect('laser');
                        }
                    }
                } else {
                    deflectBeamGroup.visible = false;
                    const isAerialCombo = hitZombie.isHeld || hitZombie.isAirborne;
                    const dps = isAerialCombo ? 195 : 135; // Bonus damage to lifted zombies!
                    const dmg = dps * dt;

                    // Slight laser knockback push (unless currently held)
                    if (!hitZombie.isHeld) {
                        hitZombie.vel.x += raycaster.ray.direction.x * 16 * dt;
                        hitZombie.vel.z += raycaster.ray.direction.z * 16 * dt;
                    }

                    zombieMgr.damageZombie(hitZombie, dmg, isAerialCombo ? 'aerial_laser' : 'laser', hitPoint);

                    // Splash laser wave damage to clustered zombies right next to beam impact
                    for (let i = zombieMgr.zombies.length - 1; i >= 0; i--) {
                        const other = zombieMgr.zombies[i];
                        if (other === hitZombie || !other.alive || other.type === 'godzilla') continue;
                        if (other.pos.distanceTo(hitPoint) < 2.5) {
                            zombieMgr.damageZombie(other, dps * 0.45 * dt, 'laser');
                        }
                    }

                    laserHitSoundTimer -= dt;
                    if (laserHitSoundTimer <= 0) {
                        laserHitSoundTimer = 0.11;
                        GameAudio.playHit();
                        if (callbacks && callbacks.onHitMarker) {
                            callbacks.onHitMarker(isAerialCombo);
                        }
                    }
                }
            } else {
                deflectBeamGroup.visible = false;
            }
        }

        function updateTelekinesis(dt, elapsed) {
            if (!heldZombie) return;
            if (!heldZombie.alive) {
                releaseZombie(false);
                return;
            }

            camera.getWorldPosition(tmpCamPos);
            camera.getWorldDirection(tmpDir);
            getActorCenter(tmpPlayerPos);

            // Compute floating target position along player's aim!
            // In 3rd person, anchor holdDistance from the Ninja's body so held monsters float clearly ahead of the ninja!
            const holdAnchor = isThirdPerson ? tmpPlayerPos : tmpCamPos;
            tmpTarget.copy(holdAnchor).addScaledVector(tmpDir, holdDistance);
            const minHoverY = heldZombie.type === 'godzilla' ? 6.0 : 2.6;
            const maxHoverY = 54.0;
            tmpTarget.y = Math.max(minHoverY, Math.min(maxHoverY, tmpTarget.y));

            // Keep inside Colosseum walls
            const maxR = world.ARENA_RADIUS - heldZombie.radius - 1.0;
            const rDist = Math.hypot(tmpTarget.x, tmpTarget.z);
            if (rDist > maxR) {
                tmpTarget.x = (tmpTarget.x / rDist) * maxR;
                tmpTarget.z = (tmpTarget.z / rDist) * maxR;
            }

            // Smooth spring interpolation toward target + gentle arcane bob
            tmpTarget.y += Math.sin(elapsed * 4.5) * 0.22;
            prevHeldPos.copy(heldZombie.pos);
            const lerpAlpha = Math.min(1, dt * 11.5);
            heldZombie.pos.lerp(tmpTarget, lerpAlpha);

            if (dt > 0.0001) {
                const instVel = heldZombie.pos.clone().sub(prevHeldPos).divideScalar(dt);
                heldVelocity.lerp(instVel, 0.35);
            }

            // Render glowing purple tether beam from Left Hand Orb (Ninja's palm in 3rd-person!) -> Lifted Zombie!
            if (isThirdPerson && ninjaChar) {
                ninjaChar.getLeftHandOrigin(tmpOrigin);
            } else {
                teleCore.getWorldPosition(tmpOrigin);
            }
            const zCenter = heldZombie.pos.clone().add(new THREE.Vector3(0, heldZombie.height * 0.5, 0));
            const dist = Math.max(0.5, tmpOrigin.distanceTo(zCenter));

            tetherBeam.visible = true;
            tetherBeam.position.copy(tmpOrigin);
            tetherBeam.lookAt(zCenter);
            const pulse = 0.85 + Math.sin(elapsed * 18) * 0.25;
            tetherBeam.scale.set(pulse, pulse, dist);

            teleLight.position.copy(zCenter);
            teleLight.intensity = 2.2 + Math.sin(elapsed * 14) * 0.4;
        }

        function updateVFX(dt) {
            // Update flying Katana Crescent Blade Waves (piercing energy slashes!)
            for (let i = slashWaves.length - 1; i >= 0; i--) {
                const sw = slashWaves[i];
                sw.age += dt;
                if (sw.age >= sw.maxAge) {
                    scene.remove(sw.mesh);
                    sw.mats.forEach((m) => m.dispose());
                    slashWaves.splice(i, 1);
                    continue;
                }
                sw.pos.addScaledVector(sw.vel, dt);
                sw.mesh.position.copy(sw.pos);
                const t = sw.age / sw.maxAge;
                const fade = 1 - t * t;
                sw.mats[0].opacity = fade * 0.92;
                sw.mats[1].opacity = fade * 0.85;
                sw.mesh.scale.multiplyScalar(1 + dt * 0.9);

                // Piercing hit detection against all zombies in path
                for (let j = zombieMgr.zombies.length - 1; j >= 0; j--) {
                    const z = zombieMgr.zombies[j];
                    if (!z.alive || sw.hitSet.has(z.id)) continue;
                    const zCenter = z.pos.clone().add(new THREE.Vector3(0, z.height * 0.5, 0));
                    const hitDist = z.type === 'godzilla'
                        ? Math.hypot(z.pos.x - sw.pos.x, z.pos.z - sw.pos.z)
                        : zCenter.distanceTo(sw.pos);
                    const inGodzillaY = z.type !== 'godzilla' || (sw.pos.y >= -1 && sw.pos.y <= z.height + 3);
                    if (inGodzillaY && hitDist < sw.radius + z.radius) {
                        sw.hitSet.add(z.id);
                        const isAerial = z.isHeld || z.isAirborne;
                        const dmg = isAerial ? sw.damage * 1.6 : sw.damage;
                        const src = isAerial ? 'aerial_katana' : (sw.isFinisher ? 'katana_finisher' : 'katana');
                        if (!z.isHeld && z.type !== 'godzilla') {
                            const dir = sw.vel.clone().normalize();
                            z.vel.x += dir.x * (sw.isFinisher ? 15 : 8);
                            z.vel.z += dir.z * (sw.isFinisher ? 15 : 8);
                            if (sw.isFinisher) {
                                z.vel.y = Math.max(z.vel.y, 8.5);
                                z.isAirborne = true;
                            }
                        }
                        zombieMgr.damageZombie(z, dmg, src, sw.pos);
                        spawnParticles(sw.pos, sw.color, z.type === 'godzilla' ? 16 : 10, 8.5, 0.4);
                        GameAudio.playKatanaHit();
                        if (callbacks && callbacks.onHitMarker) callbacks.onHitMarker(isAerial || sw.isFinisher);
                    }
                }
            }

            // Update burst particles
            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.life -= dt;
                if (p.life <= 0) {
                    scene.remove(p.mesh);
                    p.mesh.material.dispose();
                    particles.splice(i, 1);
                    continue;
                }
                p.vel.y -= 14 * dt;
                p.mesh.position.addScaledVector(p.vel, dt);
                p.mesh.rotation.x += 8 * dt;
                p.mesh.rotation.y += 6 * dt;
                const alpha = p.life / p.maxLife;
                p.mesh.material.opacity = alpha;
                p.mesh.scale.setScalar(0.4 + alpha * 0.9);
            }

            // Update expanding shockwave rings
            for (let i = shockwaves.length - 1; i >= 0; i--) {
                const s = shockwaves[i];
                s.age += dt;
                if (s.age >= s.duration) {
                    scene.remove(s.mesh);
                    s.mesh.material.dispose();
                    shockwaves.splice(i, 1);
                    continue;
                }
                const t = s.age / s.duration;
                const scale = 0.6 + (1 - Math.pow(1 - t, 3)) * s.maxScale;
                s.mesh.scale.set(scale, scale, 1);
                s.mesh.material.opacity = (1 - t) * 0.9;
            }
        }

        function updateHands(dt, elapsed, isMoving) {
            const bobAmp = isMoving ? 0.022 : 0.006;
            const bobFreq = isMoving ? 10.5 : 2.4;
            const bobY = Math.sin(elapsed * bobFreq) * bobAmp;
            const bobX = Math.cos(elapsed * bobFreq * 0.5) * bobAmp * 0.6;

            // Right hand animation (recoil + intense spin when firing laser!)
            const rRecoilZ = firingLaser ? 0.06 + Math.sin(elapsed * 45) * 0.015 : 0;
            const rLiftY = firingLaser ? 0.04 : 0;
            rightHandGroup.position.set(0.46 + bobX, -0.34 + bobY + rLiftY, -0.68 + rRecoilZ);
            laserCore.rotation.y = elapsed * (firingLaser ? 14 : 2.5);
            laserCore.rotation.x = elapsed * (firingLaser ? 10 : 1.5);
            laserCore.scale.setScalar(firingLaser ? 1.45 + Math.sin(elapsed * 50) * 0.25 : 1.0);
            laserHandRing.rotation.z = elapsed * (firingLaser ? 12 : 2.0);
            laserHandRing.scale.setScalar(firingLaser ? 1.35 : 1.0);

            // Left hand animation (raises & pulses when lifting a monster!)
            const holding = !!(heldZombie && heldZombie.alive);
            const lLiftY = holding ? 0.1 : 0;
            const lForwardZ = holding ? -0.07 : 0;
            leftHandGroup.position.set(-0.46 - bobX, -0.34 + bobY + lLiftY, -0.68 + lForwardZ);
            teleCore.rotation.y = -elapsed * (holding ? 12 : 2.2);
            teleCore.rotation.z = elapsed * (holding ? 9 : 1.6);
            teleCore.scale.setScalar(holding ? 1.5 + Math.sin(elapsed * 22) * 0.2 : 1.0);
            teleHandRing.rotation.z = -elapsed * (holding ? 10 : 1.8);
            teleHandRing.scale.setScalar(holding ? 1.4 : 1.0);
            // Katana first-person swing animation!
            if (katanaAutoTimer > 0) katanaAutoTimer -= dt;
            if (katanaHolding && katanaAutoTimer <= 0) {
                swingKatana();
            }

            if (katanaSwingTimer > 0) {
                katanaSwingTimer = Math.max(0, katanaSwingTimer - dt);
                const p = 1 - katanaSwingTimer / katanaSwingDur; // 0 -> 1
                const dirSign = (katanaComboStep % 2 === 1) ? 1 : -1;
                const sweep = Math.sin(p * Math.PI);
                // Dramatic diagonal katana slash across the screen!
                katanaPivot.position.set(
                    0.38 - dirSign * (p - 0.35) * 0.95,
                    -0.22 + sweep * 0.22,
                    -0.52 - sweep * 0.35
                );
                katanaMesh.rotation.set(
                    -0.38 - sweep * 1.35,
                    -0.28 + dirSign * (p * 2.2 - 0.8),
                    0.34 + dirSign * sweep * 1.5
                );
            } else {
                // Smooth idle/running samurai ready stance (tucked neatly when firing laser)
                const tuckX = firingLaser ? 0.16 : 0;
                const tuckY = firingLaser ? -0.14 : 0;
                katanaPivot.position.set(
                    0.40 + bobX + tuckX,
                    -0.28 + bobY + tuckY,
                    -0.54
                );
                katanaMesh.rotation.set(
                    -0.38 + Math.sin(elapsed * 2.2) * 0.04,
                    -0.28,
                    0.34 + Math.cos(elapsed * 2.2) * 0.03
                );
                bladeEdgeMat.color.setHex(0x45f5ff);
            }
        }

        function update(dt, elapsed, isMoving) {
            updateLaser(dt, elapsed);
            updateTelekinesis(dt, elapsed);
            updateHands(dt, elapsed, isMoving);
            updateVFX(dt);
        }

        function reset() {
            stopLaser();
            releaseZombie(false);
            katanaHolding = false;
            katanaSwingTimer = 0;
            katanaAutoTimer = 0;
            katanaComboStep = 0;
        }

        return {
            startLaser,
            stopLaser,
            swingKatana,
            setKatanaHolding,
            tryGrabZombie,
            toggleGrabOrThrow,
            releaseZombie,
            castMassLift,
            adjustHoldDistance,
            findTargetZombie,
            spawnParticles,
            spawnShockwave,
            setNinjaBinding,
            setThirdPersonMode,
            getKatanaAnimState: () => ({
                progress: katanaSwingTimer > 0 ? (1 - katanaSwingTimer / katanaSwingDur) : -1,
                comboStep: katanaComboStep,
                color: katanaSwingTimer > 0 ? katanaLastColor : 0x45f5ff
            }),
            update,
            reset,
            isFiringLaser: () => firingLaser,
            isSwingingKatana: () => katanaSwingTimer > 0 || katanaHolding,
            getHeldZombie: () => (heldZombie && heldZombie.alive ? heldZombie : null)
        };
    }

    return {
        createSystem
    };
})();
