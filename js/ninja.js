// Stylized 3D Arcane Ninja Character Model & Procedural Combat Animations
window.NinjaCharacter = (function () {
    function create(scene) {
        const root = new THREE.Group();
        root.visible = false;
        scene.add(root);

        // ============================================================
        // MATERIALS (Midnight Shinobi + Crimson Scarf + Arcane Trim)
        // ============================================================
        const suitDarkMat = new THREE.MeshStandardMaterial({
            color: 0x161824,
            roughness: 0.78,
            metalness: 0.18
        });
        const suitArmorMat = new THREE.MeshStandardMaterial({
            color: 0x24283b,
            roughness: 0.45,
            metalness: 0.48
        });
        const wrapMat = new THREE.MeshStandardMaterial({
            color: 0x11131d,
            roughness: 0.85,
            metalness: 0.1
        });
        const crimsonMat = new THREE.MeshStandardMaterial({
            color: 0xd82349,
            roughness: 0.62,
            metalness: 0.12,
            emissive: 0x3b0614,
            emissiveIntensity: 0.35
        });
        const goldMat = new THREE.MeshStandardMaterial({
            color: 0xe2b14a,
            roughness: 0.28,
            metalness: 0.86
        });
        const steelMat = new THREE.MeshStandardMaterial({
            color: 0xdce8ff,
            roughness: 0.2,
            metalness: 0.92
        });
        const skinMat = new THREE.MeshStandardMaterial({
            color: 0xe3b896,
            roughness: 0.72,
            metalness: 0.05
        });
        const eyeGlowMat = new THREE.MeshBasicMaterial({
            color: 0x55f6ff
        });
        const cyanGlowMat = new THREE.MeshBasicMaterial({
            color: 0x45f5ff,
            transparent: true,
            opacity: 0.92
        });
        const magentaGlowMat = new THREE.MeshBasicMaterial({
            color: 0xff4df0,
            transparent: true,
            opacity: 0.88
        });
        const teleGlowMat = new THREE.MeshBasicMaterial({
            color: 0xc973ff
        });

        function enableShadow(mesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            return mesh;
        }

        // ============================================================
        // HIERARCHY: root -> bodyPivot (height ~1.76m, facing -Z)
        // ============================================================
        const bodyPivot = new THREE.Group();
        root.add(bodyPivot);

        // Pelvis / Hips (y = 0.88)
        const hips = new THREE.Group();
        hips.position.set(0, 0.88, 0);
        bodyPivot.add(hips);

        const pelvisMesh = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.18, 0.24),
            suitDarkMat
        ));
        hips.add(pelvisMesh);

        // Shinobi Waist Sash (Obi) + Crimson Belt Knot on back
        const sashMesh = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 0.13, 0.27),
            crimsonMat
        ));
        sashMesh.position.set(0, 0.05, 0);
        hips.add(sashMesh);

        const beltBuckle = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.09, 0.05),
            goldMat
        ));
        beltBuckle.position.set(0, 0.05, -0.14);
        hips.add(beltBuckle);

        // Back Sash Knot + Hanging Tails
        const backKnot = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.11, 0.08),
            crimsonMat
        ));
        backKnot.position.set(0, 0.04, 0.15);
        hips.add(backKnot);

        // Hip Kunai Pouch (left hip) + Shuriken Holster (right hip)
        const pouchL = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.08, 0.15, 0.12),
            suitArmorMat
        ));
        pouchL.position.set(-0.23, 0.0, 0.02);
        hips.add(pouchL);

        const scrollBack = enableShadow(new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.045, 0.28, 10),
            suitArmorMat
        ));
        scrollBack.rotation.z = Math.PI / 2;
        scrollBack.position.set(0, -0.02, 0.17);
        hips.add(scrollBack);

        const scrollCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 10), goldMat);
        scrollCapL.rotation.z = Math.PI / 2;
        scrollCapL.position.set(-0.14, -0.02, 0.17);
        hips.add(scrollCapL);
        const scrollCapR = scrollCapL.clone();
        scrollCapR.position.x = 0.14;
        hips.add(scrollCapR);

        // ============================================================
        // LEGS (Articulated Thigh + Shin + Tabi Boot)
        // ============================================================
        function createLeg(sideSign) {
            const legPivot = new THREE.Group();
            legPivot.position.set(sideSign * 0.125, -0.05, 0);
            hips.add(legPivot);

            // Baggy shinobi thigh (hakama)
            const thigh = enableShadow(new THREE.Mesh(
                new THREE.CylinderGeometry(0.095, 0.075, 0.42, 8),
                suitDarkMat
            ));
            thigh.position.set(0, -0.21, 0);
            legPivot.add(thigh);

            // Thigh bandage wrap & kunai strap on right leg
            if (sideSign > 0) {
                const strap = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.09, 0.085, 0.07, 8),
                    crimsonMat
                );
                strap.position.set(0, -0.18, 0);
                legPivot.add(strap);
            }

            // Knee pivot
            const kneePivot = new THREE.Group();
            kneePivot.position.set(0, -0.42, 0);
            legPivot.add(kneePivot);

            const kneePad = enableShadow(new THREE.Mesh(
                new THREE.BoxGeometry(0.11, 0.1, 0.11),
                suitArmorMat
            ));
            kneePad.position.set(0, 0, -0.03);
            kneePivot.add(kneePad);

            // Wrapped shin (suneate)
            const shin = enableShadow(new THREE.Mesh(
                new THREE.CylinderGeometry(0.068, 0.052, 0.36, 8),
                wrapMat
            ));
            shin.position.set(0, -0.19, 0);
            kneePivot.add(shin);

            // Armored greave plate
            const greave = enableShadow(new THREE.Mesh(
                new THREE.BoxGeometry(0.085, 0.24, 0.04),
                suitArmorMat
            ));
            greave.position.set(0, -0.18, -0.055);
            kneePivot.add(greave);

            // Crimson shin ties
            const shinTie = new THREE.Mesh(
                new THREE.CylinderGeometry(0.066, 0.062, 0.035, 8),
                crimsonMat
            );
            shinTie.position.set(0, -0.11, 0);
            kneePivot.add(shinTie);

            // Tabi boot
            const foot = enableShadow(new THREE.Mesh(
                new THREE.BoxGeometry(0.11, 0.09, 0.24),
                wrapMat
            ));
            foot.position.set(0, -0.38, -0.05);
            kneePivot.add(foot);

            return { legPivot, kneePivot };
        }

        const leftLeg = createLeg(-1);
        const rightLeg = createLeg(1);

        // ============================================================
        // UPPER TORSO (Chest Armor, Shoulder Pauldrons, Scarf, Scabbard)
        // ============================================================
        const torsoPivot = new THREE.Group();
        torsoPivot.position.set(0, 0.08, 0);
        hips.add(torsoPivot);

        // Tapered V-shaped shinobi torso
        const chest = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.44, 0.48, 0.25),
            suitDarkMat
        ));
        chest.position.set(0, 0.25, 0);
        torsoPivot.add(chest);

        // Chest Armor Vest (front & back tactical plates)
        const chestPlateFront = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.36, 0.06),
            suitArmorMat
        ));
        chestPlateFront.position.set(0, 0.28, -0.12);
        torsoPivot.add(chestPlateFront);

        const chestPlateBack = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.38, 0.06),
            suitArmorMat
        ));
        chestPlateBack.position.set(0, 0.28, 0.12);
        torsoPivot.add(chestPlateBack);

        // Glowing Arcane Clan Emblem on the back armor (looks awesome in 3rd person!)
        const backEmblemRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.075, 0.012, 8, 18),
            cyanGlowMat
        );
        backEmblemRing.position.set(0, 0.31, 0.156);
        torsoPivot.add(backEmblemRing);

        const backEmblemDiamond = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.042, 0),
            goldMat
        );
        backEmblemDiamond.scale.set(0.8, 1.3, 0.35);
        backEmblemDiamond.position.set(0, 0.31, 0.158);
        torsoPivot.add(backEmblemDiamond);

        // Diagonal Chest Straps
        const strapDiag = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.065, 0.56, 0.28),
            wrapMat
        ));
        strapDiag.position.set(0, 0.26, 0);
        strapDiag.rotation.z = -0.62;
        torsoPivot.add(strapDiag);

        // Layered Shoulder Pauldrons (Sode)
        [-1, 1].forEach((side) => {
            const pauldron = enableShadow(new THREE.Mesh(
                new THREE.BoxGeometry(0.18, 0.11, 0.26),
                suitArmorMat
            ));
            pauldron.position.set(side * 0.28, 0.45, 0);
            pauldron.rotation.z = -side * 0.28;
            torsoPivot.add(pauldron);

            const trim = new THREE.Mesh(
                new THREE.BoxGeometry(0.19, 0.025, 0.27),
                goldMat
            );
            trim.position.set(side * 0.29, 0.41, 0);
            trim.rotation.z = -side * 0.28;
            torsoPivot.add(trim);
        });

        // --- BACK-MOUNTED KATANA SCABBARD (Saya) ---
        const scabbardGroup = new THREE.Group();
        scabbardGroup.position.set(0.02, 0.32, 0.185);
        scabbardGroup.rotation.z = -0.68;
        torsoPivot.add(scabbardGroup);

        const scabbardBody = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.042, 0.92, 0.055),
            wrapMat
        ));
        scabbardGroup.add(scabbardBody);

        const scabbardTrimTop = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.06, 0.062),
            goldMat
        );
        scabbardTrimTop.position.set(0, 0.44, 0);
        scabbardGroup.add(scabbardTrimTop);

        const scabbardTrimBot = scabbardTrimTop.clone();
        scabbardTrimBot.position.set(0, -0.44, 0);
        scabbardGroup.add(scabbardTrimBot);

        const scabbardRune = new THREE.Mesh(
            new THREE.BoxGeometry(0.015, 0.72, 0.06),
            cyanGlowMat
        );
        scabbardRune.position.set(0, 0, 0.004);
        scabbardGroup.add(scabbardRune);

        // Sheathed Katana Hilt protruding above right shoulder when katana is sheathed!
        const sheathedHiltGroup = new THREE.Group();
        sheathedHiltGroup.position.set(0, 0.56, 0);
        scabbardGroup.add(sheathedHiltGroup);

        const sheathedGuard = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.022, 12),
            goldMat
        );
        sheathedGuard.position.set(0, -0.09, 0);
        sheathedHiltGroup.add(sheathedGuard);

        const sheathedHandle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.024, 0.026, 0.24, 8),
            crimsonMat
        );
        sheathedHandle.position.set(0, 0.04, 0);
        sheathedHiltGroup.add(sheathedHandle);

        const sheathedPommel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.028, 0.025, 0.035, 8),
            goldMat
        );
        sheathedPommel.position.set(0, 0.17, 0);
        sheathedHiltGroup.add(sheathedPommel);

        // --- FLOWING CRIMSON NINJA SCARF (3 Animated Segments!) ---
        const scarfCollar = enableShadow(new THREE.Mesh(
            new THREE.CylinderGeometry(0.155, 0.18, 0.13, 12),
            crimsonMat
        ));
        scarfCollar.position.set(0, 0.51, 0);
        torsoPivot.add(scarfCollar);

        const scarfSeg1 = new THREE.Group();
        scarfSeg1.position.set(-0.07, 0.50, 0.15);
        torsoPivot.add(scarfSeg1);
        const scarfMesh1 = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.03, 0.34),
            crimsonMat
        ));
        scarfMesh1.position.set(0, -0.02, 0.17);
        scarfSeg1.add(scarfMesh1);

        const scarfSeg2 = new THREE.Group();
        scarfSeg2.position.set(0, -0.02, 0.33);
        scarfSeg1.add(scarfSeg2);
        const scarfMesh2 = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.125, 0.025, 0.34),
            crimsonMat
        ));
        scarfMesh2.position.set(0, 0, 0.17);
        scarfSeg2.add(scarfMesh2);

        const scarfSeg3 = new THREE.Group();
        scarfSeg3.position.set(0, 0, 0.33);
        scarfSeg2.add(scarfSeg3);
        const scarfMesh3 = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.095, 0.02, 0.28),
            crimsonMat
        ));
        scarfMesh3.position.set(0, 0, 0.14);
        scarfSeg3.add(scarfMesh3);

        // ============================================================
        // HEAD (Shinobi Hood, Face Mask, Metal Headband, Glowing Eyes, Ribbons)
        // ============================================================
        const headPivot = new THREE.Group();
        headPivot.position.set(0, 0.56, 0);
        torsoPivot.add(headPivot);

        const cowl = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.30, 0.29),
            suitDarkMat
        ));
        cowl.position.set(0, 0.15, 0);
        headPivot.add(cowl);

        // Rounded top hood cap
        const hoodTop = enableShadow(new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 12, 10),
            suitDarkMat
        ));
        hoodTop.scale.set(1.0, 0.72, 1.04);
        hoodTop.position.set(0, 0.27, 0);
        headPivot.add(hoodTop);

        // Eye slit skin strip (front -Z)
        const eyeSlit = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.068, 0.03),
            skinMat
        );
        eyeSlit.position.set(0, 0.165, -0.138);
        headPivot.add(eyeSlit);

        // Glowing Arcane Cyan Ninja Eyes
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.02), eyeGlowMat);
        eyeL.position.set(-0.052, 0.166, -0.148);
        eyeL.rotation.z = -0.12;
        headPivot.add(eyeL);

        const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.022, 0.02), eyeGlowMat);
        eyeR.position.set(0.052, 0.166, -0.148);
        eyeR.rotation.z = 0.12;
        headPivot.add(eyeR);

        // Face Mask (lower face)
        const faceMask = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.26, 0.12, 0.05),
            wrapMat
        ));
        faceMask.position.set(0, 0.075, -0.132);
        headPivot.add(faceMask);

        // Forehead Headband (Hitai-ate)
        const headband = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.295, 0.065, 0.305),
            crimsonMat
        ));
        headband.position.set(0, 0.23, 0);
        headPivot.add(headband);

        const foreheadPlate = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.17, 0.058, 0.03),
            steelMat
        ));
        foreheadPlate.position.set(0, 0.23, -0.152);
        headPivot.add(foreheadPlate);

        const plateSymbol = new THREE.Mesh(
            new THREE.BoxGeometry(0.05, 0.022, 0.015),
            cyanGlowMat
        );
        plateSymbol.position.set(0, 0.23, -0.166);
        headPivot.add(plateSymbol);

        // Back Headband Knot + 2 Fluttering Crimson Ribbons!
        const hbKnot = enableShadow(new THREE.Mesh(
            new THREE.BoxGeometry(0.075, 0.06, 0.05),
            crimsonMat
        ));
        hbKnot.position.set(0, 0.23, 0.16);
        headPivot.add(hbKnot);

        const ribbonL = new THREE.Group();
        ribbonL.position.set(-0.025, 0.23, 0.175);
        headPivot.add(ribbonL);
        const ribbonLMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.038, 0.016, 0.36),
            crimsonMat
        );
        ribbonLMesh.position.set(-0.02, -0.02, 0.18);
        ribbonL.add(ribbonLMesh);

        const ribbonR = new THREE.Group();
        ribbonR.position.set(0.025, 0.23, 0.175);
        headPivot.add(ribbonR);
        const ribbonRMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.036, 0.016, 0.30),
            crimsonMat
        );
        ribbonRMesh.position.set(0.02, -0.03, 0.15);
        ribbonR.add(ribbonRMesh);

        // ============================================================
        // ARMS, ARCANE EMITTERS & WIELDED 3D KATANA
        // ============================================================
        function createArm(sideSign) {
            const armPivot = new THREE.Group();
            armPivot.position.set(sideSign * 0.285, 0.43, 0);
            torsoPivot.add(armPivot);

            const upperArm = enableShadow(new THREE.Mesh(
                new THREE.CylinderGeometry(0.066, 0.058, 0.29, 8),
                suitDarkMat
            ));
            upperArm.position.set(0, -0.145, 0);
            armPivot.add(upperArm);

            const forearmPivot = new THREE.Group();
            forearmPivot.position.set(0, -0.28, 0);
            armPivot.add(forearmPivot);

            const forearm = enableShadow(new THREE.Mesh(
                new THREE.CylinderGeometry(0.056, 0.048, 0.26, 8),
                wrapMat
            ));
            forearm.position.set(0, -0.13, 0);
            forearmPivot.add(forearm);

            // Armored Shinobi Bracer (Kote)
            const bracer = enableShadow(new THREE.Mesh(
                new THREE.CylinderGeometry(0.062, 0.056, 0.15, 8),
                suitArmorMat
            ));
            bracer.position.set(0, -0.15, 0);
            forearmPivot.add(bracer);

            const bracerTrim = new THREE.Mesh(
                new THREE.CylinderGeometry(0.065, 0.065, 0.025, 8),
                goldMat
            );
            bracerTrim.position.set(0, -0.09, 0);
            forearmPivot.add(bracerTrim);

            // Hand
            const hand = enableShadow(new THREE.Mesh(
                new THREE.BoxGeometry(0.085, 0.095, 0.095),
                wrapMat
            ));
            hand.position.set(0, -0.28, 0);
            forearmPivot.add(hand);

            const tipAnchor = new THREE.Object3D();
            tipAnchor.position.set(0, -0.35, -0.04);
            forearmPivot.add(tipAnchor);

            return { armPivot, forearmPivot, hand, tipAnchor };
        }

        const leftArm = createArm(-1);
        const rightArm = createArm(1);

        // Right Hand Laser Emitter Crystal + Ring (visible on right palm!)
        const rightLaserCore = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.052, 1),
            cyanGlowMat
        );
        rightArm.tipAnchor.add(rightLaserCore);

        const rightLaserRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.095, 0.011, 8, 20),
            magentaGlowMat
        );
        rightLaserRing.rotation.x = Math.PI / 2;
        rightArm.tipAnchor.add(rightLaserRing);

        // Left Hand Telekinesis Orb + Gold Ring
        const leftTeleCore = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.055, 1),
            teleGlowMat
        );
        leftArm.tipAnchor.add(leftTeleCore);

        const leftTeleRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.098, 0.011, 8, 20),
            new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.88 })
        );
        leftTeleRing.rotation.x = Math.PI / 2;
        leftArm.tipAnchor.add(leftTeleRing);

        // --- WIELDED 3D ARCANE KATANA (in Ninja's Right Hand!) ---
        const wieldedKatana = new THREE.Group();
        wieldedKatana.position.set(0, -0.28, -0.02);
        // Point blade forward along -Z / slightly up relative to forearm
        wieldedKatana.rotation.set(-Math.PI * 0.45, 0, 0);
        rightArm.forearmPivot.add(wieldedKatana);

        const kHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.24, 8), crimsonMat);
        kHilt.position.set(0, -0.06, 0);
        wieldedKatana.add(kHilt);

        const kPommel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.03, 8), goldMat);
        kPommel.position.set(0, -0.18, 0);
        wieldedKatana.add(kPommel);

        const kGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), goldMat);
        kGuard.position.set(0, 0.06, 0);
        wieldedKatana.add(kGuard);

        const kBladeLower = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.56, 0.044), steelMat);
        kBladeLower.position.set(0, 0.35, -0.005);
        wieldedKatana.add(kBladeLower);

        const kBladeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.44, 0.038), steelMat);
        kBladeUpper.position.set(0, 0.83, -0.024);
        kBladeUpper.rotation.x = 0.08;
        wieldedKatana.add(kBladeUpper);

        const kBladeTip = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 4), steelMat);
        kBladeTip.position.set(0, 1.10, -0.046);
        kBladeTip.rotation.x = 0.11;
        kBladeTip.scale.set(0.4, 1, 1);
        wieldedKatana.add(kBladeTip);

        const kEdgeMat = new THREE.MeshBasicMaterial({
            color: 0x45f5ff,
            transparent: true,
            opacity: 0.94
        });
        const kEdgeLower = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 0.016), kEdgeMat);
        kEdgeLower.position.set(0, 0.35, -0.028);
        wieldedKatana.add(kEdgeLower);

        const kEdgeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.46, 0.015), kEdgeMat);
        kEdgeUpper.position.set(0, 0.84, -0.044);
        kEdgeUpper.rotation.x = 0.08;
        wieldedKatana.add(kEdgeUpper);

        // ============================================================
        // FLIGHT CHAKRA AURA RING (Glowing underfoot ring while flying!)
        // ============================================================
        const flightAuraGroup = new THREE.Group();
        flightAuraGroup.position.set(0, 0.06, 0);
        flightAuraGroup.visible = false;
        bodyPivot.add(flightAuraGroup);

        const flightRingOuter = new THREE.Mesh(
            new THREE.TorusGeometry(0.56, 0.026, 8, 28),
            new THREE.MeshBasicMaterial({
                color: 0x45f5ff,
                transparent: true,
                opacity: 0.78,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        flightRingOuter.rotation.x = Math.PI / 2;
        flightAuraGroup.add(flightRingOuter);

        const flightRingInner = new THREE.Mesh(
            new THREE.TorusGeometry(0.36, 0.02, 8, 22),
            new THREE.MeshBasicMaterial({
                color: 0xd07aff,
                transparent: true,
                opacity: 0.72,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        flightRingInner.rotation.x = Math.PI / 2;
        flightAuraGroup.add(flightRingInner);

        // Subtle shadow contact disc under feet on ground
        const footShadow = new THREE.Mesh(
            new THREE.CircleGeometry(0.45, 20),
            new THREE.MeshBasicMaterial({
                color: 0x09060d,
                transparent: true,
                opacity: 0.38,
                depthWrite: false
            })
        );
        footShadow.rotation.x = -Math.PI / 2;
        footShadow.position.set(0, 0.02, 0);
        root.add(footShadow);

        // ============================================================
        // ANIMATION STATE & HELPERS
        // ============================================================
        let currentYaw = 0;
        let runCycle = 0;
        let katanaDrawnTimer = 2.5;
        let massLiftPulse = 0;

        function angleLerp(a, b, t) {
            let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
            if (diff < -Math.PI) diff += Math.PI * 2;
            return a + diff * t;
        }

        function setVisible(visible) {
            root.visible = !!visible;
        }

        function triggerMassLift() {
            massLiftPulse = 0.45;
        }

        function getRightHandOrigin(targetVec) {
            root.updateMatrixWorld(true);
            return rightArm.tipAnchor.getWorldPosition(targetVec);
        }

        function getLeftHandOrigin(targetVec) {
            root.updateMatrixWorld(true);
            return leftArm.tipAnchor.getWorldPosition(targetVec);
        }

        function update(dt, elapsed, state) {
            // state: {
            //   feetPos: THREE.Vector3,
            //   yaw, pitch,
            //   moveForward, moveRight, isMoving, isFlying,
            //   firingLaser, holdingZombie,
            //   katanaSwingProgress (0..1 or -1), katanaComboStep, katanaColor,
            //   isTitleShowcase
            // }
            if (!root.visible) return;

            root.position.copy(state.feetPos);

            // Ground shadow fades when flying high
            const altitude = Math.max(0, state.feetPos.y);
            footShadow.position.y = -altitude + 0.025;
            footShadow.material.opacity = Math.max(0, 0.38 * (1 - altitude / 14));
            const sScale = 1 + Math.min(1.2, altitude * 0.08);
            footShadow.scale.set(sScale, sScale, 1);

            const firingLaser = !!state.firingLaser;
            const holdingZombie = !!state.holdingZombie;
            const slashing = state.katanaSwingProgress >= 0;
            const isAttacking = firingLaser || holdingZombie || slashing;
            const isMovingHoriz = Math.hypot(state.moveForward || 0, state.moveRight || 0) > 0.08;

            // Body yaw: face aim direction during combat/idle, smoothly lean into strafe/run direction while running
            let desiredYaw = state.yaw;
            if (isMovingHoriz && !isAttacking && !state.isTitleShowcase) {
                const moveAngleOffset = Math.atan2(-(state.moveRight || 0), state.moveForward || 0);
                // Keep back mostly facing camera even when strafing backward
                if ((state.moveForward || 0) >= -0.2) {
                    desiredYaw = state.yaw + moveAngleOffset * 0.55;
                } else {
                    desiredYaw = state.yaw - (state.moveRight || 0) * 0.35;
                }
            }
            currentYaw = angleLerp(currentYaw, desiredYaw, Math.min(1, dt * 14));
            bodyPivot.rotation.y = currentYaw;

            // Katana drawn vs sheathed on back
            if (slashing) {
                katanaDrawnTimer = 3.2;
            } else if (firingLaser) {
                katanaDrawnTimer = 0;
            } else if (katanaDrawnTimer > 0) {
                katanaDrawnTimer = Math.max(0, katanaDrawnTimer - dt);
            }
            const showKatanaInHand = slashing || (!firingLaser && (katanaDrawnTimer > 0 || state.isTitleShowcase));
            wieldedKatana.visible = showKatanaInHand;
            sheathedHiltGroup.visible = !showKatanaInHand;
            if (state.katanaColor) {
                kEdgeMat.color.setHex(state.katanaColor);
            } else {
                kEdgeMat.color.setHex(0x45f5ff);
            }

            if (massLiftPulse > 0) massLiftPulse = Math.max(0, massLiftPulse - dt);

            // ---- LOCOMOTION: IDLE / NINJA RUN / FLIGHT ----
            if (state.isFlying) {
                flightAuraGroup.visible = true;
                flightRingOuter.rotation.z = elapsed * 4.5;
                flightRingInner.rotation.z = -elapsed * 6.5;
                const auraPulse = 0.94 + Math.sin(elapsed * 12) * 0.08;
                flightAuraGroup.scale.set(auraPulse, 1, auraPulse);

                bodyPivot.position.y = Math.sin(elapsed * 3.8) * 0.09;
                hips.rotation.x = isMovingHoriz ? -0.26 * Math.max(-0.5, state.moveForward || 0.6) : -0.06;
                torsoPivot.rotation.x = isMovingHoriz ? -0.18 : -0.04;
                torsoPivot.rotation.y = 0;
                torsoPivot.rotation.z = -(state.moveRight || 0) * 0.14;

                // Cool floating ninja leg pose (one knee slightly higher!)
                leftLeg.legPivot.rotation.x = 0.42 + Math.sin(elapsed * 3.0) * 0.08;
                leftLeg.kneePivot.rotation.x = -0.68;
                rightLeg.legPivot.rotation.x = -0.15 + Math.cos(elapsed * 3.0) * 0.08;
                rightLeg.kneePivot.rotation.x = -0.38;
            } else {
                flightAuraGroup.visible = false;
                if (isMovingHoriz) {
                    runCycle += dt * 13.5;
                    const s = Math.sin(runCycle);
                    const c = Math.cos(runCycle);

                    // Classic Shinobi forward-leaning sprint!
                    bodyPivot.position.y = Math.abs(c) * 0.09;
                    hips.rotation.x = -0.14;
                    torsoPivot.rotation.x = isAttacking ? -0.14 : -0.34;
                    torsoPivot.rotation.y = s * 0.14;
                    torsoPivot.rotation.z = -(state.moveRight || 0) * 0.12;

                    leftLeg.legPivot.rotation.x = s * 0.85;
                    leftLeg.kneePivot.rotation.x = -Math.max(0.08, -c * 0.95 + 0.32);

                    rightLeg.legPivot.rotation.x = -s * 0.85;
                    rightLeg.kneePivot.rotation.x = -Math.max(0.08, c * 0.95 + 0.32);
                } else {
                    // Ready shinobi combat stance
                    bodyPivot.position.y = Math.sin(elapsed * 2.8) * 0.025;
                    hips.rotation.x = 0;
                    torsoPivot.rotation.x = -0.06 + Math.sin(elapsed * 2.8) * 0.02;
                    torsoPivot.rotation.y = 0.12;
                    torsoPivot.rotation.z = 0;

                    leftLeg.legPivot.rotation.x = 0.14;
                    leftLeg.kneePivot.rotation.x = -0.18;
                    rightLeg.legPivot.rotation.x = -0.12;
                    rightLeg.kneePivot.rotation.x = -0.16;
                }
            }

            // Head subtle pitch tracking
            const clampedPitch = Math.max(-0.55, Math.min(0.65, state.pitch || 0));
            headPivot.rotation.x = clampedPitch * 0.55 - torsoPivot.rotation.x * 0.6;
            headPivot.rotation.y = angleLerp(headPivot.rotation.y, 0, Math.min(1, dt * 10));

            // ---- ARMS & COMBAT POSES ----
            // Default arm pose (Ninja Run swept-back arms OR ready stance)
            if (isMovingHoriz && !state.isFlying) {
                // Iconic Shinobi swept-back arms while sprinting!
                leftArm.armPivot.rotation.set(-0.78, 0.15, -0.28);
                leftArm.forearmPivot.rotation.set(0.28, 0, 0);

                rightArm.armPivot.rotation.set(-0.75, -0.15, 0.3);
                rightArm.forearmPivot.rotation.set(0.26, 0, 0);
            } else if (state.isFlying) {
                leftArm.armPivot.rotation.set(-0.25, 0, -0.45);
                leftArm.forearmPivot.rotation.set(0.45, 0, 0);

                rightArm.armPivot.rotation.set(-0.25, 0, 0.45);
                rightArm.forearmPivot.rotation.set(0.45, 0, 0);
            } else {
                // Idle ninja ready pose
                const breath = Math.sin(elapsed * 2.8) * 0.04;
                leftArm.armPivot.rotation.set(0.32 + breath, 0.18, -0.22);
                leftArm.forearmPivot.rotation.set(0.68, 0, 0);

                rightArm.armPivot.rotation.set(0.22 - breath, -0.22, 0.25);
                rightArm.forearmPivot.rotation.set(0.52, 0, 0);
            }

            // Override Left Arm when holding a monster with Telekinesis!
            if (holdingZombie) {
                leftArm.armPivot.rotation.set(1.42 + clampedPitch * 0.85, 0.12, -0.12);
                leftArm.forearmPivot.rotation.set(0.22, 0, 0);
            } else if (massLiftPulse > 0) {
                const mp = Math.sin((massLiftPulse / 0.45) * Math.PI);
                leftArm.armPivot.rotation.set(1.65 * mp, 0, -0.75 * mp);
                rightArm.armPivot.rotation.set(1.65 * mp, 0, 0.75 * mp);
            }

            // Override Right Arm for Katana 4-Hit Combo Slash OR Laser Wave!
            if (slashing) {
                const p = state.katanaSwingProgress; // 0 -> 1
                const step = (state.katanaComboStep || 1) % 4;
                const dirSign = (step % 2 === 1) ? 1 : -1;
                const swingArc = Math.sin(p * Math.PI);

                // Dynamic torso twist into slash!
                torsoPivot.rotation.y += dirSign * (p * 1.4 - 0.7);
                rightArm.armPivot.rotation.set(
                    1.25 + clampedPitch * 0.6 + swingArc * 0.45,
                    dirSign * (p * 2.1 - 1.05),
                    0.35 + dirSign * swingArc * 0.85
                );
                rightArm.forearmPivot.rotation.set(0.25 + swingArc * 0.35, 0, 0);
                wieldedKatana.rotation.set(-Math.PI * 0.48 - swingArc * 0.3, 0, dirSign * 0.35);
            } else if (firingLaser) {
                const recoil = Math.sin(elapsed * 45) * 0.04;
                rightArm.armPivot.rotation.set(1.48 + clampedPitch * 0.9 + recoil, -0.06, 0.08);
                rightArm.forearmPivot.rotation.set(0.12, 0, 0);
            } else {
                wieldedKatana.rotation.set(-Math.PI * 0.45, 0, 0);
            }

            // ---- SPINNING HAND ORBS (Laser & Telekinesis) ----
            rightLaserCore.visible = firingLaser || !showKatanaInHand;
            rightLaserRing.visible = firingLaser || !showKatanaInHand;
            rightLaserCore.rotation.y = elapsed * (firingLaser ? 15 : 3.0);
            rightLaserCore.scale.setScalar(firingLaser ? 1.45 + Math.sin(elapsed * 48) * 0.22 : 0.85);
            rightLaserRing.rotation.z = elapsed * (firingLaser ? 14 : 2.5);
            rightLaserRing.scale.setScalar(firingLaser ? 1.4 : 0.9);

            leftTeleCore.rotation.y = -elapsed * (holdingZombie ? 12 : 2.4);
            leftTeleCore.scale.setScalar(holdingZombie ? 1.55 + Math.sin(elapsed * 22) * 0.2 : 0.88);
            leftTeleRing.rotation.z = -elapsed * (holdingZombie ? 10 : 2.0);
            leftTeleRing.scale.setScalar(holdingZombie ? 1.45 : 0.9);

            // ---- FLOWING SCARF & HEADBAND RIBBONS (Wind + Speed Physics!) ----
            const windFactor = (isMovingHoriz ? 1.0 : 0.25) + (state.isFlying ? 0.8 : 0);
            const flutterSpeed = 6.5 + windFactor * 7.5;

            // Scarf trails downward when still (+X tilts +Z downward), streams horizontally back when running/flying!
            scarfSeg1.rotation.x = Math.max(0.08, 0.96 - windFactor * 0.56) + Math.sin(elapsed * flutterSpeed) * (0.08 + windFactor * 0.08);
            scarfSeg1.rotation.y = Math.cos(elapsed * flutterSpeed * 0.65) * (0.12 + windFactor * 0.14);

            scarfSeg2.rotation.x = -0.12 + Math.sin(elapsed * flutterSpeed - 1.1) * (0.14 + windFactor * 0.12);
            scarfSeg2.rotation.y = Math.cos(elapsed * flutterSpeed * 0.65 - 1.0) * (0.16 + windFactor * 0.16);

            scarfSeg3.rotation.x = -0.10 + Math.sin(elapsed * flutterSpeed - 2.2) * (0.18 + windFactor * 0.14);
            scarfSeg3.rotation.y = Math.cos(elapsed * flutterSpeed * 0.65 - 2.0) * (0.2 + windFactor * 0.18);

            // Headband ribbons flutter briskly
            ribbonL.rotation.x = Math.max(0.06, 0.72 - windFactor * 0.44) + Math.sin(elapsed * flutterSpeed * 1.15) * 0.15;
            ribbonL.rotation.y = -0.22 + Math.cos(elapsed * flutterSpeed * 0.85) * 0.18;

            ribbonR.rotation.x = Math.max(0.06, 0.82 - windFactor * 0.48) + Math.sin(elapsed * flutterSpeed * 1.15 + 1.2) * 0.17;
            ribbonR.rotation.y = 0.24 + Math.cos(elapsed * flutterSpeed * 0.85 + 0.9) * 0.18;
        }

        return {
            root,
            setVisible,
            triggerMassLift,
            getRightHandOrigin,
            getLeftHandOrigin,
            update
        };
    }

    return {
        create
    };
})();
