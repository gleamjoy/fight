// 3D Articulated Zombies, Airborne/Slam Physics & Colosseum Wave Manager
window.ZombieSystem = (function () {
    const GRAVITY = 24;
    const MAX_WAVE = 20;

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
        },
        godzilla: {
            name: '최종 보스 · 고질라',
            hp: 4500,
            speed: 4.2,
            damage: 45,
            attackCooldown: 1.8,
            scale: 1.0, // Built natively at COLOSSAL 22m kaiju scale!
            radius: 5.2,
            height: 22.0,
            mass: 4.2,
            score: 10000,
            skinColor: 0x222c29,
            shirtColor: 0x1a2220,
            pantsColor: 0x141a18,
            eyeColor: 0xffaa22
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

    // COLOSSAL 22-METER 3D GODZILLA KAIJU MODEL!
    function createGodzillaMesh() {
        const root = new THREE.Group();

        const scaleMat = new THREE.MeshStandardMaterial({
            color: 0x25302c,
            roughness: 0.78,
            metalness: 0.16
        });
        const bellyMat = new THREE.MeshStandardMaterial({
            color: 0x3b4840,
            roughness: 0.85,
            metalness: 0.08
        });
        const clawMat = new THREE.MeshStandardMaterial({
            color: 0xd9d2be,
            roughness: 0.5,
            metalness: 0.15
        });
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
        const finMat = new THREE.MeshStandardMaterial({
            color: 0x1e6091,
            emissive: 0x18aaff,
            emissiveIntensity: 0.85,
            roughness: 0.3,
            metalness: 0.35
        });
        const dorsalFins = [];

        // Massive Upright Kaiju Body (Lower Pelvis + Ribcage + Chest Plates)
        const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.3, 6.2, 12), scaleMat);
        lowerBody.position.set(0, 7.6, -0.4);
        lowerBody.castShadow = true;
        root.add(lowerBody);

        const upperBody = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.6, 6.8, 12), scaleMat);
        upperBody.position.set(0, 12.6, 0.3);
        upperBody.rotation.x = 0.22;
        upperBody.castShadow = true;
        root.add(upperBody);

        // Armored Belly Ridges
        for (let b = 0; b < 5; b++) {
            const plate = new THREE.Mesh(new THREE.BoxGeometry(3.6 - b * 0.22, 1.35, 1.4), bellyMat);
            plate.position.set(0, 6.8 + b * 1.9, 2.7 + b * 0.15);
            root.add(plate);
        }

        // Thick Muscular Neck
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.45, 4.2, 10), scaleMat);
        neck.position.set(0, 16.6, 1.45);
        neck.rotation.x = 0.26;
        neck.castShadow = true;
        root.add(neck);

        // Iconic Reptilian Kaiju Head (Snout + Brow + Jaw + White Fangs + Glowing Eyes)
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 18.8, 2.3);
        root.add(headGroup);

        const skull = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.4, 3.6), scaleMat);
        skull.position.set(0, 0.7, 0.5);
        skull.castShadow = true;
        headGroup.add(skull);

        const snout = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.45, 3.4), scaleMat);
        snout.position.set(0, 0.45, 2.8);
        snout.castShadow = true;
        headGroup.add(snout);

        // Fierce Brow Ridges
        [-1.1, 1.1].forEach((bx) => {
            const brow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.6), scaleMat);
            brow.position.set(bx, 1.55, 1.5);
            brow.rotation.z = bx > 0 ? 0.25 : -0.25;
            headGroup.add(brow);
        });

        // Glowing Kaiju Eyes
        [-1.22, 1.22].forEach((ex) => {
            const eye = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 0.55), eyeMat);
            eye.position.set(ex, 1.05, 1.85);
            headGroup.add(eye);
        });

        // Articulated Lower Jaw with Fangs
        const jawPivot = new THREE.Group();
        jawPivot.position.set(0, -0.2, 0.8);
        headGroup.add(jawPivot);

        const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.85, 3.3), bellyMat);
        lowerJaw.position.set(0, -0.35, 1.75);
        jawPivot.add(lowerJaw);

        // Sharp Teeth / Fangs
        for (let t = -3; t <= 3; t++) {
            const topTooth = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 4), clawMat);
            topTooth.position.set(t * 0.3, -0.32, 3.8 - Math.abs(t) * 0.32);
            topTooth.rotation.x = Math.PI;
            headGroup.add(topTooth);

            const botTooth = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 4), clawMat);
            botTooth.position.set(t * 0.28, 0.15, 3.0 - Math.abs(t) * 0.3);
            jawPivot.add(botTooth);
        }

        // Atomic Breath Mouth Core + Beam Mesh (blazing electric blue!)
        const mouthCore = new THREE.Mesh(
            new THREE.SphereGeometry(0.95, 12, 10),
            new THREE.MeshBasicMaterial({
                color: 0x55f6ff,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending
            })
        );
        mouthCore.position.set(0, -0.15, 3.6);
        mouthCore.visible = false;
        headGroup.add(mouthCore);

        const breathGeo = new THREE.CylinderGeometry(0.85, 2.2, 1, 12, 1, true);
        breathGeo.rotateX(Math.PI / 2);
        breathGeo.translate(0, 0, 0.5);
        const breathBeam = new THREE.Mesh(
            breathGeo,
            new THREE.MeshBasicMaterial({
                color: 0x38e8ff,
                transparent: true,
                opacity: 0.82,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        breathBeam.visible = false;
        root.add(breathBeam);

        // Iconic Jagged Glowing Dorsal Fins running down Neck & Back!
        const backFinConfigs = [
            { y: 17.5, z: -0.6, s: 1.0 },
            { y: 15.6, z: -1.8, s: 1.55 },
            { y: 13.4, z: -2.9, s: 2.1 },
            { y: 11.0, z: -3.5, s: 2.35 },
            { y: 8.6,  z: -3.9, s: 1.95 },
            { y: 6.4,  z: -4.4, s: 1.45 }
        ];
        backFinConfigs.forEach((f) => {
            const centerFin = new THREE.Mesh(new THREE.ConeGeometry(0.85 * f.s, 2.5 * f.s, 4), finMat);
            centerFin.position.set(0, f.y, f.z);
            centerFin.rotation.x = -Math.PI * 0.42;
            root.add(centerFin);
            dorsalFins.push(centerFin);

            [-1.05, 1.05].forEach((sideX) => {
                const sideFin = new THREE.Mesh(new THREE.ConeGeometry(0.5 * f.s, 1.65 * f.s, 4), finMat);
                sideFin.position.set(sideX, f.y - 0.25, f.z + 0.3);
                sideFin.rotation.x = -Math.PI * 0.42;
                sideFin.rotation.z = sideX > 0 ? -0.35 : 0.35;
                root.add(sideFin);
                dorsalFins.push(sideFin);
            });
        });

        // Colossal Sweeping Armored Tail (4 articulated segments + dorsal spikes!)
        const tailPivot = new THREE.Group();
        tailPivot.position.set(0, 5.2, -3.5);
        root.add(tailPivot);

        const tailSegments = [
            { len: 5.5, r1: 2.3, r2: 1.7, y: -0.6, z: -2.6, finS: 1.25 },
            { len: 5.5, r1: 1.7, r2: 1.2, y: -1.5, z: -7.6, finS: 1.0 },
            { len: 5.2, r1: 1.2, r2: 0.7, y: -2.0, z: -12.4, finS: 0.78 },
            { len: 4.5, r1: 0.7, r2: 0.25, y: -2.1, z: -16.8, finS: 0.52 }
        ];
        tailSegments.forEach((seg) => {
            const mesh = new THREE.Mesh(
                new THREE.CylinderGeometry(seg.r2, seg.r1, seg.len, 10),
                scaleMat
            );
            mesh.rotation.x = Math.PI * 0.45;
            mesh.position.set(0, seg.y, seg.z);
            mesh.castShadow = true;
            tailPivot.add(mesh);

            const tFin = new THREE.Mesh(new THREE.ConeGeometry(0.45 * seg.finS, 1.6 * seg.finS, 4), finMat);
            tFin.position.set(0, seg.y + seg.r1 * 0.9, seg.z);
            tFin.rotation.x = -0.3;
            tailPivot.add(tFin);
            dorsalFins.push(tFin);
        });

        // Muscular Clawed Arms
        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-3.2, 13.8, 1.2);
        const lArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.6, 1.6), scaleMat);
        lArm.position.set(-0.3, -1.9, 1.1);
        lArm.rotation.x = -0.65;
        lArm.castShadow = true;
        leftArmPivot.add(lArm);
        for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 4), clawMat);
            claw.position.set(-0.3 + c * 0.42, -3.5, 2.7);
            claw.rotation.x = Math.PI * 0.65;
            leftArmPivot.add(claw);
        }
        root.add(leftArmPivot);

        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(3.2, 13.8, 1.2);
        const rArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.6, 1.6), scaleMat);
        rArm.position.set(0.3, -1.9, 1.1);
        rArm.rotation.x = -0.65;
        rArm.castShadow = true;
        rightArmPivot.add(rArm);
        for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 4), clawMat);
            claw.position.set(0.3 + c * 0.42, -3.5, 2.7);
            claw.rotation.x = Math.PI * 0.65;
            rightArmPivot.add(claw);
        }
        root.add(rightArmPivot);

        // Colossal Stomping Legs + Foot Claws
        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-2.5, 6.2, 0.1);
        const lThigh = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.55, 6.2, 10), scaleMat);
        lThigh.position.set(0, -3.1, 0);
        lThigh.castShadow = true;
        leftLegPivot.add(lThigh);
        const lFoot = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 4.0), scaleMat);
        lFoot.position.set(0, -5.6, 0.9);
        leftLegPivot.add(lFoot);
        for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.25, 4), clawMat);
            claw.position.set(c * 0.85, -5.75, 3.1);
            claw.rotation.x = Math.PI * 0.5;
            leftLegPivot.add(claw);
        }
        root.add(leftLegPivot);

        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(2.5, 6.2, 0.1);
        const rThigh = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.55, 6.2, 10), scaleMat);
        rThigh.position.set(0, -3.1, 0);
        rThigh.castShadow = true;
        rightLegPivot.add(rThigh);
        const rFoot = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 4.0), scaleMat);
        rFoot.position.set(0, -5.6, 0.9);
        rightLegPivot.add(rFoot);
        for (let c = -1; c <= 1; c++) {
            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.25, 4), clawMat);
            claw.position.set(c * 0.85, -5.75, 3.1);
            claw.rotation.x = Math.PI * 0.5;
            rightLegPivot.add(claw);
        }
        root.add(rightLegPivot);

        // Giant Telekinesis Aura Rings (scaled for Godzilla!)
        const auraGroup = new THREE.Group();
        auraGroup.visible = false;
        const ring1 = new THREE.Mesh(
            new THREE.TorusGeometry(6.8, 0.35, 8, 32),
            new THREE.MeshBasicMaterial({ color: 0xc066ff, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
        );
        ring1.rotation.x = Math.PI / 2;
        ring1.position.y = 10.5;
        auraGroup.add(ring1);

        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(5.6, 0.28, 8, 28),
            new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
        );
        ring2.position.y = 11.0;
        auraGroup.add(ring2);
        root.add(auraGroup);

        // Oversized Hitbox so lasers, katana waves, & telekinesis reliably hit Godzilla!
        const hitBox = new THREE.Mesh(
            new THREE.CylinderGeometry(5.0, 5.4, 21.5, 10),
            new THREE.MeshBasicMaterial({ visible: false })
        );
        hitBox.position.y = 10.75;
        root.add(hitBox);

        const hpBar = createHpSprite();
        hpBar.sprite.scale.set(9.5, 1.1, 1);
        hpBar.sprite.position.set(0, 23.2, 0);
        root.add(hpBar.sprite);

        return {
            root,
            hitBox,
            headGroup,
            jawPivot,
            tailPivot,
            mouthCore,
            breathBeam,
            finMat,
            dorsalFins,
            leftArmPivot,
            rightArmPivot,
            leftLegPivot,
            rightLegPivot,
            auraGroup,
            ring1,
            ring2,
            hpBar,
            flashMaterials: [scaleMat, bellyMat]
        };
    }

    function createZombieMesh(typeKey) {
        if (typeKey === 'godzilla') {
            return createGodzillaMesh();
        }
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

            // FINAL WAVE 20: COLOSSAL GODZILLA + escort zombies!
            if (waveNum >= MAX_WAVE) {
                queue.push('godzilla');
                for (let i = 0; i < 6; i++) {
                    queue.push(i % 2 === 0 ? 'runner' : 'walker');
                }
                return queue;
            }

            // Fast-paced, fun scaling for Waves 1..19
            const totalCount = Math.min(26, Math.round(5 + waveNum * 1.15));
            for (let i = 0; i < totalCount; i++) {
                const r = Math.random();
                if (waveNum >= 4 && r < Math.min(0.24, 0.08 + waveNum * 0.014)) {
                    queue.push('brute');
                } else if (waveNum >= 2 && r < Math.min(0.52, 0.24 + waveNum * 0.02)) {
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
            wave = Math.min(MAX_WAVE, waveNum);
            toSpawnQueue = buildWaveQueue(wave);
            spawnTimer = 0.25;
            waveActive = true;
            betweenWaveTimer = 0;
            activeBoss = null;

            if (wave === MAX_WAVE) {
                GameAudio.playGodzillaRoar();
            } else {
                GameAudio.playWaveHorn();
            }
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
            const scaleBonus = typeKey === 'godzilla' ? 1 : (1 + (wave - 1) * 0.05);
            const maxHp = Math.round(cfg.hp * scaleBonus);

            // Spawn Godzilla dramatically near the far North edge of the arena so he towers in full view!
            const spawnX = typeKey === 'godzilla' ? 0 : (gate.x + jitterX);
            const spawnZ = typeKey === 'godzilla' ? -26 : (gate.z + jitterZ);

            const z = {
                id: nextId++,
                type: typeKey,
                name: cfg.name,
                maxHp,
                hp: maxHp,
                speed: cfg.speed * (typeKey === 'godzilla' ? 1 : (1 + Math.min(0.35, (wave - 1) * 0.02))),
                damage: cfg.damage,
                attackCooldown: cfg.attackCooldown,
                attackTimer: 0,
                breathTimer: 4.5,
                breathActiveTimer: 0,
                radius: cfg.radius,
                height: cfg.height,
                mass: cfg.mass,
                score: cfg.score,
                alive: true,

                // Physics & magic state
                pos: new THREE.Vector3(spawnX, 0, spawnZ),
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

            if (typeKey === 'boss' || typeKey === 'godzilla') {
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

            // Defeating final boss Godzilla instantly vaporizes any remaining Wave 20 minions!
            if (z.type === 'godzilla') {
                toSpawnQueue = [];
                for (let k = zombies.length - 1; k >= 0; k--) {
                    const minion = zombies[k];
                    if (minion && minion.alive && minion !== z) {
                        minion.alive = false;
                        scene.remove(minion.meshParts.root);
                        const mhIdx = hitBoxes.indexOf(minion.meshParts.hitBox);
                        if (mhIdx !== -1) hitBoxes.splice(mhIdx, 1);
                        zombies.splice(k, 1);
                    }
                }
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
                        spawnTimer = Math.max(0.25, 0.85 - wave * 0.03);
                    }
                } else if (zombies.length === 0) {
                    waveActive = false;
                    if (wave >= MAX_WAVE) {
                        // FINAL WAVE 20 CLEARED!! Trigger Victory & Return to Beginning!
                        betweenWaveTimer = 0;
                        GameAudio.playVictoryFanfare();
                        if (callbacks && callbacks.onAllWavesClear) {
                            callbacks.onAllWavesClear(wave);
                        }
                    } else {
                        betweenWaveTimer = 2.4;
                        GameAudio.playWaveClear();
                        if (callbacks && callbacks.onWaveClear) {
                            callbacks.onWaveClear(wave);
                        }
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
                // Godzilla Kaiju special animations (tail sway, glowing dorsal fins, Atomic Breath!)
                if (z.type === 'godzilla' && m.tailPivot) {
                    m.tailPivot.rotation.y = Math.sin(elapsed * 2.1) * 0.34;
                    if (z.isHeld || z.isAirborne) {
                        m.breathBeam.visible = false;
                        m.mouthCore.visible = false;
                        m.jawPivot.rotation.x = 0.55; // Roaring while lifted!
                    } else {
                        z.breathTimer -= dt;
                        if (z.breathActiveTimer > 0) {
                            z.breathActiveTimer -= dt;
                            m.jawPivot.rotation.x = 0.62;
                            m.mouthCore.visible = true;
                            m.finMat.emissiveIntensity = 2.4 + Math.sin(elapsed * 28) * 0.7;

                            // Aim blazing blue Atomic Breath toward the player!
                            m.breathBeam.visible = true;
                            const mouthLocal = new THREE.Vector3(0, 18.6, 5.8);
                            m.breathBeam.position.copy(mouthLocal);
                            const targetLocal = m.root.worldToLocal(playerPos.clone());
                            targetLocal.y = Math.max(0.5, targetLocal.y - 0.3);
                            const bLen = Math.max(6, mouthLocal.distanceTo(targetLocal));
                            m.breathBeam.lookAt(m.root.localToWorld(targetLocal.clone()));
                            const pulse = 1 + Math.sin(elapsed * 35) * 0.25;
                            m.breathBeam.scale.set(pulse, pulse, bLen);
                        } else {
                            m.breathBeam.visible = false;
                            m.mouthCore.visible = false;
                            m.jawPivot.rotation.x = 0.12 + Math.sin(elapsed * 2.5) * 0.08;
                            m.finMat.emissiveIntensity = 0.75 + Math.sin(elapsed * 4) * 0.25;

                            if (z.breathTimer <= 0) {
                                z.breathTimer = 5.5;
                                z.breathActiveTimer = 1.9;
                                GameAudio.playAtomicBreath();
                            }
                        }
                    }
                }

                if (z.isHeld) {
                    m.ring1.rotation.z = elapsed * 5.2;
                    m.ring2.rotation.x = elapsed * 4.4;
                    m.ring2.rotation.y = elapsed * 3.1;
                }

                // Godzilla Kaiju special animations (tail sway, glowing dorsal fins, Atomic Breath!)
                if (z.type === 'godzilla' && m.tailPivot) {
                    m.tailPivot.rotation.y = Math.sin(elapsed * 2.1) * 0.34;
                    if (z.isHeld || z.isAirborne) {
                        m.breathBeam.visible = false;
                        m.mouthCore.visible = false;
                        m.jawPivot.rotation.x = 0.55; // Roaring while lifted!
                    } else {
                        z.breathTimer -= dt;
                        if (z.breathActiveTimer > 0) {
                            z.breathActiveTimer -= dt;
                            m.jawPivot.rotation.x = 0.62;
                            m.mouthCore.visible = true;
                            m.finMat.emissiveIntensity = 2.4 + Math.sin(elapsed * 28) * 0.7;

                            // Aim blazing blue Atomic Breath toward the player!
                            m.breathBeam.visible = true;
                            const mouthLocal = new THREE.Vector3(0, 18.6, 5.8);
                            m.breathBeam.position.copy(mouthLocal);
                            const targetLocal = m.root.worldToLocal(playerPos.clone());
                            targetLocal.y = Math.max(0.5, targetLocal.y - 0.3);
                            const bLen = Math.max(6, mouthLocal.distanceTo(targetLocal));
                            m.breathBeam.lookAt(m.root.localToWorld(targetLocal.clone()));
                            const pulse = 1 + Math.sin(elapsed * 35) * 0.25;
                            m.breathBeam.scale.set(pulse, pulse, bLen);
                        } else {
                            m.breathBeam.visible = false;
                            m.mouthCore.visible = false;
                            m.jawPivot.rotation.x = 0.12 + Math.sin(elapsed * 2.5) * 0.08;
                            m.finMat.emissiveIntensity = 0.75 + Math.sin(elapsed * 4) * 0.25;

                            if (z.breathTimer <= 0) {
                                z.breathTimer = 5.5;
                                z.breathActiveTimer = 1.9;
                                GameAudio.playAtomicBreath();
                            }
                        }
                    }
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
                        const strideRate = z.type === 'godzilla' ? 3.2 : (z.speed * 2.1);
                        const t = elapsed * strideRate + z.animPhase;
                        const legSwing = z.type === 'godzilla' ? 0.38 : 0.65;
                        m.leftLegPivot.rotation.x = Math.sin(t) * legSwing;
                        m.rightLegPivot.rotation.x = -Math.sin(t) * legSwing;
                        if (z.type !== 'godzilla') {
                            m.leftArmPivot.rotation.x = -Math.PI * 0.44 + Math.sin(t) * 0.25;
                            m.rightArmPivot.rotation.x = -Math.PI * 0.44 - Math.sin(t) * 0.25;
                            m.leftArmPivot.rotation.z = 0.08;
                            m.rightArmPivot.rotation.z = -0.08;
                            m.headGroup.rotation.z = Math.sin(t * 0.5) * 0.1;
                        } else {
                            m.leftArmPivot.rotation.x = Math.sin(t) * 0.18;
                            m.rightArmPivot.rotation.x = -Math.sin(t) * 0.18;
                        }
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
            MAX_WAVE,
            zombies,
            hitBoxes,
            startWave,
            damageZombie,
            update,
            reset,
            getWave: () => wave,
            getMaxWave: () => MAX_WAVE,
            getRemainingCount: () => zombies.length + toSpawnQueue.length,
            getActiveBoss: () => activeBoss
        };
    }

    return {
        createManager
    };
})();
