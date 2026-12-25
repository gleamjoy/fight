// 3D Articulated Zombies, Airborne/Slam Physics & Colosseum Wave Manager
window.ZombieSystem = (function () {
    const GRAVITY = 24;

    const ARCHETYPES = {
        walker: {
            name: '일반 좀비',
            hp: 95,
            speed: 4.3,
            damage: 10,
            attackCooldown: 1.1,
            scale: 1.0,
            radius: 0.72,
            height: 2.05,
            mass: 1.0,
            score: 100,
            skinColor: 0x628056,
            shirtColor: 0x4b3f35,
            pantsColor: 0x2d2c33,
            eyeColor: 0xffd147
        },
        runner: {
            name: '질주 좀비',
            hp: 65,
            speed: 7.4,
            damage: 8,
            attackCooldown: 0.85,
            scale: 0.92,
            radius: 0.65,
            height: 1.9,
            mass: 0.8,
            score: 140,
            skinColor: 0x4f6d6a,
            shirtColor: 0x5c2329,
            pantsColor: 0x242126,
            eyeColor: 0xff3b3b
        },
        brute: {
            name: '거대 좀비',
            hp: 290,
            speed: 3.1,
            damage: 20,
            attackCooldown: 1.45,
            scale: 1.52,
            radius: 1.15,
            height: 3.1,
            mass: 1.9,
            score: 260,
            skinColor: 0x655573,
            shirtColor: 0x2f2836,
            pantsColor: 0x1d1b22,
            eyeColor: 0xc86bff
        },
        boss: {
            name: '콜로세움 군주',
            hp: 950,
            speed: 3.8,
            damage: 28,
            attackCooldown: 1.35,
            scale: 2.05,
            radius: 1.5,
            height: 4.15,
            mass: 2.6,
            score: 1000,
            skinColor: 0x543f5e,
            shirtColor: 0x4f1119,
            pantsColor: 0x1a151e,
            eyeColor: 0xff3df0
        }
    };

    function createHpSprite() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 18;
        const ctx = canvas.getContext('2d');
        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(1.6, 0.22, 1);
        sprite.visible = false;
        return { sprite, canvas, ctx, tex };
    }

    function updateHpSprite(hpBar, ratio) {
        const { ctx, canvas, tex, sprite } = hpBar;
        const clamped = Math.max(0, Math.min(1, ratio));
        sprite.visible = clamped < 0.999 && clamped > 0;
        if (!sprite.visible) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(12, 10, 18, 0.78)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

        const fillW = Math.floor((canvas.width - 6) * clamped);
        ctx.fillStyle = clamped > 0.5 ? '#4ade80' : clamped > 0.25 ? '#facc15' : '#f43f5e';
        ctx.fillRect(3, 3, fillW, canvas.height - 6);
        tex.needsUpdate = true;
    }

    function createZombieMesh(typeKey) {
        const cfg = ARCHETYPES[typeKey];
        const root = new THREE.Group();

        const skinMat = new THREE.MeshStandardMaterial({
            color: cfg.skinColor,
            roughness: 0.82,
            metalness: 0.05
        });
        const shirtMat = new THREE.MeshStandardMaterial({
            color: cfg.shirtColor,
            roughness: 0.9
        });
        const pantsMat = new THREE.MeshStandardMaterial({
            color: cfg.pantsColor,
            roughness: 0.9
        });
        const eyeMat = new THREE.MeshBasicMaterial({ color: cfg.eyeColor });
        const armorMat = new THREE.MeshStandardMaterial({
            color: typeKey === 'boss' ? 0xd9a738 : 0x525763,
            roughness: 0.38,
            metalness: 0.78
        });

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.38), shirtMat);
        torso.position.y = 1.16;
        torso.castShadow = true;
        root.add(torso);

        // Head
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 1.62, 0.04);
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), skinMat);
        head.position.y = 0.22;
        head.castShadow = true;
        headGroup.add(head);

        // Glowing eyes
        const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.05), eyeMat);
        leftEye.position.set(-0.11, 0.25, 0.23);
        headGroup.add(leftEye);
        const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 0.05), eyeMat);
        rightEye.position.set(0.11, 0.25, 0.23);
        headGroup.add(rightEye);

        // Dark mouth
        const mouth = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.07, 0.05),
            new THREE.MeshBasicMaterial({ color: 0x1a0b0e })
        );
        mouth.position.set(0, 0.1, 0.23);
        headGroup.add(mouth);

        // Boss golden gladiator crown!
        if (typeKey === 'boss') {
            const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.16, 6), armorMat);
            crown.position.set(0, 0.5, 0);
            headGroup.add(crown);
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), armorMat);
                spike.position.set(Math.cos(a) * 0.24, 0.65, Math.sin(a) * 0.24);
                headGroup.add(spike);
            }
        }
        root.add(headGroup);

        // Shoulder armor for Brute & Boss
        if (typeKey === 'brute' || typeKey === 'boss') {
            [-0.45, 0.45].forEach((sx) => {
                const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), armorMat);
                pauldron.position.set(sx, 1.52, 0);
                pauldron.scale.set(1, 0.75, 1);
                root.add(pauldron);
            });
        }

        // Arms (pivoted at shoulders, stretched forward like classic zombies)
        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-0.46, 1.48, 0);
        const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.22), skinMat);
        leftArm.position.set(0, -0.32, 0);
        leftArm.castShadow = true;
        leftArmPivot.add(leftArm);
        leftArmPivot.rotation.x = -Math.PI * 0.42;
        root.add(leftArmPivot);

        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(0.46, 1.48, 0);
        const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.76, 0.22), skinMat);
        rightArm.position.set(0, -0.32, 0);
        rightArm.castShadow = true;
        rightArmPivot.add(rightArm);
        rightArmPivot.rotation.x = -Math.PI * 0.42;
        root.add(rightArmPivot);

        // Legs (pivoted at hips)
        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-0.18, 0.76, 0);
        const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.76, 0.26), pantsMat);
        leftLeg.position.set(0, -0.38, 0);
        leftLeg.castShadow = true;
        leftLegPivot.add(leftLeg);
        root.add(leftLegPivot);

        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(0.18, 0.76, 0);
        const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.76, 0.26), pantsMat);
        rightLeg.position.set(0, -0.38, 0);
        rightLeg.castShadow = true;
        rightLegPivot.add(rightLeg);
        root.add(rightLegPivot);

        // Arcane Telekinesis Aura Rings (visible only when lifted!)
        const auraGroup = new THREE.Group();
        auraGroup.visible = false;
        const auraRingMat = new THREE.MeshBasicMaterial({
            color: 0xc066ff,
            transparent: true,
            opacity: 0.85,
            side: THREE.DoubleSide
        });
        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 8, 28), auraRingMat);
        ring1.rotation.x = Math.PI / 2;
        ring1.position.y = 1.05;
        auraGroup.add(ring1);

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(0.75, 0.035, 8, 24),
            new THREE.MeshBasicMaterial({
                color: 0xffd166,
                transparent: true,
                opacity: 0.75,
                side: THREE.DoubleSide
            })
        );
        ring2.position.y = 1.1;
        auraGroup.add(ring2);
        root.add(auraGroup);

        // Hitbox invisible mesh for reliable laser & telekinesis raycasting
        const hitBox = new THREE.Mesh(
            new THREE.CylinderGeometry(0.68, 0.68, 2.05, 8),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.y = 1.02;
        root.add(hitBox);

        // Floating HP bar
        const hpBar = createHpSprite();
        hpBar.sprite.position.set(0, 2.38, 0);
        root.add(hpBar.sprite);

        root.scale.setScalar(cfg.scale);

        return {
            root,
            hitBox,
            headGroup,
            leftArmPivot,
            rightArmPivot,
            leftLegPivot,
            rightLegPivot,
            auraGroup,
            ring1,
            ring2,
            hpBar,
            flashMaterials: [skinMat, shirtMat, pantsMat]
        };
    }

    function createManager(scene, world, callbacks) {
        const zombies = [];
        const hitBoxes = []; // Flat list of hitBox meshes for fast Three.js Raycaster
        let nextId = 1;

        // Wave state
        let wave = 0;
        let toSpawnQueue = [];
        let spawnTimer = 0;
        let betweenWaveTimer = 0;
        let waveActive = false;
        let activeBoss = null;

        function buildWaveQueue(waveNum) {
            const queue = [];
            const totalCount = 6 + waveNum * 3;
            for (let i = 0; i < totalCount; i++) {
                const r = Math.random();
                if (waveNum >= 3 && r < Math.min(0.24, 0.08 + waveNum * 0.025)) {
                    queue.push('brute');
                } else if (waveNum >= 2 && r < Math.min(0.56, 0.25 + waveNum * 0.04)) {
                    queue.push('runner');
                } else {
                    queue.push('walker');
                }
            }
            if (waveNum % 5 === 0) {
                queue.push('boss');
            }
            return queue;
        }

        function startWave(waveNum) {
            wave = waveNum;
            toSpawnQueue = buildWaveQueue(wave);
            spawnTimer = 0.4;
            waveActive = true;
            betweenWaveTimer = 0;
            activeBoss = null;

            GameAudio.playWaveHorn();
            if (callbacks && callbacks.onWaveStart) {
                callbacks.onWaveStart(wave, toSpawnQueue.length);
            }
        }

        function spawnZombie(typeKey) {
            const cfg = ARCHETYPES[typeKey];
            const gates = world.gatePositions;
            const gate = gates[Math.floor(Math.random() * gates.length)];
            const jitterX = (Math.random() - 0.5) * 3.0;
            const jitterZ = (Math.random() - 0.5) * 3.0;

            const parts = createZombieMesh(typeKey);
            const scaleBonus = 1 + (wave - 1) * 0.07; // Gentle wave scaling
            const maxHp = Math.round(cfg.hp * scaleBonus);

            const z = {
                id: nextId++,
                type: typeKey,
                name: cfg.name,
                maxHp,
                hp: maxHp,
                speed: cfg.speed * (1 + Math.min(0.35, (wave - 1) * 0.025)),
                damage: cfg.damage,
                attackCooldown: cfg.attackCooldown,
                attackTimer: 0,
                radius: cfg.radius,
                height: cfg.height,
                mass: cfg.mass,
                score: cfg.score,
                alive: true,

                // Physics & magic state
                pos: new THREE.Vector3(gate.x + jitterX, 0, gate.z + jitterZ),
                vel: new THREE.Vector3(0, 0, 0),
                isHeld: false,
                isAirborne: false,
                wasThrown: false,
                peakY: 0,
                airborneTime: 0,
                spinVel: new THREE.Vector3(0, 0, 0),
                animPhase: Math.random() * Math.PI * 2,
                hitFlashTimer: 0,
                meshParts: parts
            };

            world.clampPosition(z.pos, z.radius);
            parts.root.position.copy(z.pos);
            parts.hitBox.userData.zombie = z;

            scene.add(parts.root);
            zombies.push(z);
            hitBoxes.push(parts.hitBox);

            if (typeKey === 'boss') {
                activeBoss = z;
                if (callbacks && callbacks.onBossSpawn) {
                    callbacks.onBossSpawn(z);
                }
            }
            return z;
        }

        function damageZombie(z, amount, sourceType, hitPoint) {
            if (!z || !z.alive) return false;
            z.hp -= amount;
            z.hitFlashTimer = 0.11;
            updateHpSprite(z.meshParts.hpBar, z.hp / z.maxHp);

            if (z.hp <= 0) {
                killZombie(z, sourceType, hitPoint);
                return true;
            }
            return false;
        }

        function killZombie(z, sourceType, hitPoint) {
            if (!z.alive) return;
            z.alive = false;

            const deathPos = hitPoint ? hitPoint.clone() : z.pos.clone().add(new THREE.Vector3(0, z.height * 0.5, 0));
            scene.remove(z.meshParts.root);

            const idx = zombies.indexOf(z);
            if (idx !== -1) zombies.splice(idx, 1);
            const hIdx = hitBoxes.indexOf(z.meshParts.hitBox);
            if (hIdx !== -1) hitBoxes.splice(hIdx, 1);

            if (activeBoss === z) {
                activeBoss = null;
            }

            GameAudio.playZombieDeath();

            if (callbacks && callbacks.onZombieKilled) {
                callbacks.onZombieKilled(z, sourceType, deathPos);
            }
        }

        function triggerGroundSlam(z, impactSpeed) {
            const fallHeight = Math.max(0, z.peakY);
            const isHardSlam = impactSpeed > 10.5 || fallHeight > 3.2 || z.wasThrown;

            if (isHardSlam) {
                const slamDamage = Math.round((impactSpeed * 4.8 + fallHeight * 7.5) * (z.wasThrown ? 1.45 : 1.0));
                const intensity = Math.min(1, impactSpeed / 26);
                GameAudio.playSlam(intensity);

                if (callbacks && callbacks.onSlamImpact) {
                    callbacks.onSlamImpact(z.pos.clone(), intensity, z.wasThrown);
                }

                // Damage the slammed zombie itself
                damageZombie(z, slamDamage, z.wasThrown ? 'throw' : 'fall', z.pos.clone().add(new THREE.Vector3(0, 0.8, 0)));

                // Shockwave AoE damage & knockback to nearby zombies!
                const splashRadius = z.wasThrown ? 5.8 : 4.2;
                const splashDmg = Math.round(slamDamage * 0.6);
                for (let i = zombies.length - 1; i >= 0; i--) {
                    const other = zombies[i];
                    if (other === z || !other.alive) continue;
                    const dx = other.pos.x - z.pos.x;
                    const dz = other.pos.z - z.pos.z;
                    const dist = Math.hypot(dx, dz);
                    if (dist < splashRadius && dist > 0.01) {
                        const push = (1 - dist / splashRadius) * 14;
                        other.vel.x += (dx / dist) * push;
                        other.vel.z += (dz / dist) * push;
                        other.vel.y = Math.max(other.vel.y, 6.5);
                        other.isAirborne = true;
                        other.peakY = Math.max(other.peakY, other.pos.y + 1.5);
                        damageZombie(other, splashDmg, 'slam_aoe');
                    }
                }
            }
        }

        function update(dt, elapsed, playerPos) {
            // Wave spawning
            if (waveActive) {
                if (toSpawnQueue.length > 0) {
                    spawnTimer -= dt;
                    const maxSimultaneous = Math.min(26, 10 + wave * 2);
                    if (spawnTimer <= 0 && zombies.length < maxSimultaneous) {
                        const nextType = toSpawnQueue.shift();
                        spawnZombie(nextType);
                        spawnTimer = Math.max(0.38, 1.35 - wave * 0.08);
                    }
                } else if (zombies.length === 0) {
                    waveActive = false;
                    betweenWaveTimer = 3.6;
                    GameAudio.playWaveClear();
                    if (callbacks && callbacks.onWaveClear) {
                        callbacks.onWaveClear(wave);
                    }
                }
            } else if (betweenWaveTimer > 0) {
                betweenWaveTimer -= dt;
                if (betweenWaveTimer <= 0) {
                    startWave(wave + 1);
                }
            }

            // Update each zombie
            for (let i = zombies.length - 1; i >= 0; i--) {
                const z = zombies[i];
                if (!z.alive) continue;
                const m = z.meshParts;

                // Hit flash emissive feedback
                if (z.hitFlashTimer > 0) {
                    z.hitFlashTimer -= dt;
                    const flashOn = z.hitFlashTimer > 0;
                    for (let k = 0; k < m.flashMaterials.length; k++) {
                        m.flashMaterials[k].emissive.setHex(flashOn ? 0xaa3366 : 0x000000);
                    }
                }

                // Telekinesis aura animation
                m.auraGroup.visible = z.isHeld;
                if (z.isHeld) {
                    m.ring1.rotation.z = elapsed * 5.2;
                    m.ring2.rotation.x = elapsed * 4.4;
                    m.ring2.rotation.y = elapsed * 3.1;
                }

                if (z.isHeld) {
                    // Held in telekinesis! Flail limbs wildly in the air
                    z.peakY = Math.max(z.peakY, z.pos.y);
                    z.airborneTime += dt;
                    const flail = elapsed * 16 + z.animPhase;
                    m.leftArmPivot.rotation.x = -Math.PI * 0.65 + Math.sin(flail) * 0.85;
                    m.rightArmPivot.rotation.x = -Math.PI * 0.65 - Math.sin(flail) * 0.85;
                    m.leftArmPivot.rotation.z = 0.4 + Math.cos(flail) * 0.35;
                    m.rightArmPivot.rotation.z = -0.4 - Math.cos(flail) * 0.35;
                    m.leftLegPivot.rotation.x = Math.sin(flail * 1.1) * 0.75;
                    m.rightLegPivot.rotation.x = -Math.sin(flail * 1.1) * 0.75;
                    m.root.rotation.x = Math.sin(elapsed * 4.2 + z.animPhase) * 0.25;
                    m.root.rotation.z = Math.cos(elapsed * 3.7 + z.animPhase) * 0.22;
                    m.root.rotation.y += dt * 1.4;
                } else if (z.isAirborne || z.pos.y > 0.05 || z.vel.y > 0.1) {
                    // Airborne physics (falling or launched!)
                    z.isAirborne = true;
                    z.vel.y -= GRAVITY * dt;
                    z.pos.addScaledVector(z.vel, dt);
                    z.peakY = Math.max(z.peakY, z.pos.y);

                    // Spin while tumbling through the air
                    m.root.rotation.x += z.spinVel.x * dt;
                    m.root.rotation.z += z.spinVel.z * dt;
                    m.root.rotation.y += z.spinVel.y * dt;

                    // Flail limbs while flying
                    const flail = elapsed * 18 + z.animPhase;
                    m.leftArmPivot.rotation.x = -Math.PI * 0.8 + Math.sin(flail) * 0.7;
                    m.rightArmPivot.rotation.x = -Math.PI * 0.8 - Math.sin(flail) * 0.7;
                    m.leftLegPivot.rotation.x = Math.sin(flail) * 0.6;
                    m.rightLegPivot.rotation.x = -Math.sin(flail) * 0.6;

                    // Bowling collision with other zombies when thrown fast!
                    const horizSpeed = Math.hypot(z.vel.x, z.vel.z);
                    if (horizSpeed > 9.5) {
                        for (let j = zombies.length - 1; j >= 0; j--) {
                            const other = zombies[j];
                            if (other === z || !other.alive || other.isHeld) continue;
                            const dist3D = z.pos.distanceTo(other.pos);
                            if (dist3D < z.radius + other.radius + 0.85) {
                                // Bowling strike!
                                const bowlDmg = Math.round(horizSpeed * 3.8);
                                other.vel.x += z.vel.x * 0.7;
                                other.vel.z += z.vel.z * 0.7;
                                other.vel.y = Math.max(other.vel.y, 7.5);
                                other.isAirborne = true;
                                other.wasThrown = true;
                                other.spinVel.set(4, 3, -4);
                                GameAudio.playSlam(0.75);
                                if (callbacks && callbacks.onSlamImpact) {
                                    callbacks.onSlamImpact(other.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0.7, true);
                                }
                                damageZombie(other, bowlDmg, 'bowling');
                                damageZombie(z, Math.round(bowlDmg * 0.45), 'bowling');
                                z.vel.multiplyScalar(0.68);
                                break;
                            }
                        }
                    }

                    // Arena outer wall bounce slam!
                    const maxR = world.ARENA_RADIUS - z.radius - 0.5;
                    const rDist = Math.hypot(z.pos.x, z.pos.z);
                    if (rDist > maxR) {
                        const nx = z.pos.x / rDist;
                        const nz = z.pos.z / rDist;
                        z.pos.x = nx * maxR;
                        z.pos.z = nz * maxR;
                        const impactSpd = Math.hypot(z.vel.x, z.vel.z);
                        if (impactSpd > 11) {
                            GameAudio.playSlam(Math.min(1, impactSpd / 24));
                            if (callbacks && callbacks.onSlamImpact) {
                                callbacks.onSlamImpact(z.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0.8, true);
                            }
                            damageZombie(z, Math.round(impactSpd * 4.5), 'wall_slam');
                        }
                        z.vel.x *= -0.35;
                        z.vel.z *= -0.35;
                    }

                    // Ground landing check
                    if (z.pos.y <= 0) {
                        const impactSpeed = Math.abs(z.vel.y) + Math.hypot(z.vel.x, z.vel.z) * 0.4;
                        z.pos.y = 0;
                        z.isAirborne = false;
                        triggerGroundSlam(z, impactSpeed);
                        z.vel.set(0, 0, 0);
                        z.spinVel.set(0, 0, 0);
                        z.peakY = 0;
                        z.wasThrown = false;
                        m.root.rotation.x = 0;
                        m.root.rotation.z = 0;
                    }
                } else {
                    // Grounded chasing behavior
                    z.pos.y = 0;
                    z.peakY = 0;
                    z.wasThrown = false;
                    m.root.rotation.x *= 0.8;
                    m.root.rotation.z *= 0.8;

                    const dx = playerPos.x - z.pos.x;
                    const dz = playerPos.z - z.pos.z;
                    const distToPlayer = Math.hypot(dx, dz);

                    // Apply any knockback velocity with friction
                    if (z.vel.lengthSq() > 0.01) {
                        z.pos.x += z.vel.x * dt;
                        z.pos.z += z.vel.z * dt;
                        z.vel.multiplyScalar(Math.max(0, 1 - dt * 6));
                    }

                    const attackReach = z.radius + 1.45;
                    if (distToPlayer > attackReach) {
                        const dirX = dx / (distToPlayer || 1);
                        const dirZ = dz / (distToPlayer || 1);
                        z.pos.x += dirX * z.speed * dt;
                        z.pos.z += dirZ * z.speed * dt;

                        // Smoothly face player
                        const targetYaw = Math.atan2(dirX, dirZ);
                        m.root.rotation.y = targetYaw;

                        // Shamble/run limb animation
                        const strideRate = z.speed * 2.1;
                        const t = elapsed * strideRate + z.animPhase;
                        m.leftLegPivot.rotation.x = Math.sin(t) * 0.65;
                        m.rightLegPivot.rotation.x = -Math.sin(t) * 0.65;
                        m.leftArmPivot.rotation.x = -Math.PI * 0.44 + Math.sin(t) * 0.25;
                        m.rightArmPivot.rotation.x = -Math.PI * 0.44 - Math.sin(t) * 0.25;
                        m.leftArmPivot.rotation.z = 0.08;
                        m.rightArmPivot.rotation.z = -0.08;
                        m.headGroup.rotation.z = Math.sin(t * 0.5) * 0.1;
                    } else {
                        // Attack player!
                        const targetYaw = Math.atan2(dx, dz);
                        m.root.rotation.y = targetYaw;
                        z.attackTimer -= dt;
                        const swing = Math.sin(elapsed * 10 + z.animPhase) * 0.55;
                        m.leftArmPivot.rotation.x = -Math.PI * 0.52 + swing;
                        m.rightArmPivot.rotation.x = -Math.PI * 0.52 - swing;

                        if (z.attackTimer <= 0) {
                            z.attackTimer = z.attackCooldown;
                            if (callbacks && callbacks.onPlayerHit) {
                                callbacks.onPlayerHit(z.damage, z);
                            }
                        }
                    }

                    // Soft separation from other grounded zombies
                    for (let j = i - 1; j >= 0; j--) {
                        const other = zombies[j];
                        if (!other.alive || other.isHeld || other.isAirborne) continue;
                        const sx = z.pos.x - other.pos.x;
                        const sz = z.pos.z - other.pos.z;
                        const minSep = z.radius + other.radius;
                        const d2 = sx * sx + sz * sz;
                        if (d2 < minSep * minSep && d2 > 0.0001) {
                            const d = Math.sqrt(d2);
                            const push = (minSep - d) * 0.5;
                            const nx = sx / d;
                            const nz = sz / d;
                            z.pos.x += nx * push;
                            z.pos.z += nz * push;
                            other.pos.x -= nx * push;
                            other.pos.z -= nz * push;
                        }
                    }

                    world.clampPosition(z.pos, z.radius);
                }

                if (z.alive) {
                    m.root.position.copy(z.pos);
                }
            }
        }

        function reset() {
            for (let i = 0; i < zombies.length; i++) {
                scene.remove(zombies[i].meshParts.root);
            }
            zombies.length = 0;
            hitBoxes.length = 0;
            toSpawnQueue = [];
            wave = 0;
            waveActive = false;
            betweenWaveTimer = 0;
            activeBoss = null;
        }

        return {
            zombies,
            hitBoxes,
            startWave,
            damageZombie,
            update,
            reset,
            getWave: () => wave,
            getRemainingCount: () => zombies.length + toSpawnQueue.length,
            getActiveBoss: () => activeBoss
        };
    }

    return {
        createManager
    };
})();
