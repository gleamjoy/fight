// 3D Roman-Arcane Colosseum Arena Builder
window.ColosseumWorld = (function () {
    const ARENA_RADIUS = 38;

    function createSandTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Base warm arena sand
        ctx.fillStyle = '#c8a675';
        ctx.fillRect(0, 0, 512, 512);

        // Organic sand grain and subtle stone specks
        for (let i = 0; i < 16000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const v = Math.random();
            ctx.fillStyle = v > 0.65 ? 'rgba(230,205,155,0.35)' :
                            v > 0.3 ? 'rgba(155,120,76,0.3)' :
                                      'rgba(105,82,52,0.22)';
            const s = 1 + Math.random() * 2.5;
            ctx.fillRect(x, y, s, s);
        }

        // Subtle wind-swept sand ripples
        ctx.strokeStyle = 'rgba(180,145,95,0.22)';
        ctx.lineWidth = 2;
        for (let y = 0; y < 512; y += 16) {
            ctx.beginPath();
            for (let x = 0; x <= 512; x += 32) {
                const dy = Math.sin(x * 0.03 + y * 0.05) * 3;
                if (x === 0) ctx.moveTo(x, y + dy);
                else ctx.lineTo(x, y + dy);
            }
            ctx.stroke();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(10, 10);
        return tex;
    }

    function createStoneTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#b9a68b';
        ctx.fillRect(0, 0, 512, 512);

        const rows = 8;
        const cols = 4;
        const rowH = 512 / rows;
        const colW = 512 / cols;

        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (colW / 2);
            for (let c = -1; c <= cols; c++) {
                const x = c * colW + offset;
                const y = r * rowH;
                const shade = 165 + Math.floor((Math.random() - 0.5) * 30);
                ctx.fillStyle = `rgb(${shade}, ${shade - 16}, ${shade - 36})`;
                ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);
            }
        }

        // Weathering noise
        for (let i = 0; i < 6000; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(70,58,44,0.16)' : 'rgba(245,236,215,0.14)';
            ctx.fillRect(x, y, 2, 2);
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 2);
        return tex;
    }

    function createCenterEmblemTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');
        const cx = 256, cy = 256;

        ctx.clearRect(0, 0, 512, 512);

        // Outer concentric stone/magic rings
        ctx.strokeStyle = 'rgba(218, 178, 92, 0.72)';
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(cx, cy, 232, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(130, 215, 255, 0.45)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 205, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(186, 118, 255, 0.45)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, 130, 0, Math.PI * 2);
        ctx.stroke();

        // 8-point arcane compass lines
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.strokeStyle = i % 2 === 0 ? 'rgba(218, 178, 92, 0.55)' : 'rgba(130, 215, 255, 0.35)';
            ctx.lineWidth = i % 2 === 0 ? 5 : 3;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a) * 65, cy + Math.sin(a) * 65);
            ctx.lineTo(cx + Math.cos(a) * 228, cy + Math.sin(a) * 228);
            ctx.stroke();
        }

        // Inner rune star
        ctx.strokeStyle = 'rgba(218, 178, 92, 0.6)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const px = cx + Math.cos(a) * 128;
            const py = cy + Math.sin(a) * 128;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();

        const tex = new THREE.CanvasTexture(canvas);
        return tex;
    }

    function createSkyDome() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Epic golden twilight sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 512);
        grad.addColorStop(0.0, '#0d1530');
        grad.addColorStop(0.28, '#1e2852');
        grad.addColorStop(0.50, '#5a395c');
        grad.addColorStop(0.68, '#b85c48');
        grad.addColorStop(0.82, '#e89954');
        grad.addColorStop(1.0, '#f7c97e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 512);

        // Subtle high stars
        for (let i = 0; i < 240; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 210;
            const alpha = (1 - y / 210) * (0.3 + Math.random() * 0.7);
            ctx.fillStyle = `rgba(255,250,235,${alpha.toFixed(2)})`;
            const r = Math.random() * 1.6;
            ctx.fillRect(x, y, r, r);
        }

        const tex = new THREE.CanvasTexture(canvas);
        const geo = new THREE.SphereGeometry(220, 32, 20);
        const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
        return new THREE.Mesh(geo, mat);
    }

    function build(scene) {
        const group = new THREE.Group();
        const colliders = []; // { x, z, radius } for inner arena obstacles
        const gatePositions = []; // Spawn positions at the 4 iron gates
        const torchFlames = [];
        const banners = [];

        // Fog & lighting
        scene.fog = new THREE.FogExp2(0x3a2a38, 0.0068);

        // Sky dome
        scene.add(createSkyDome());

        // Ambient & Hemisphere lighting
        const hemiLight = new THREE.HemisphereLight(0xffd4a3, 0x3b2c25, 0.75);
        scene.add(hemiLight);

        // Warm sunset directional light with crisp shadows
        const sunLight = new THREE.DirectionalLight(0xffb56b, 1.35);
        sunLight.position.set(55, 68, -42);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 10;
        sunLight.shadow.camera.far = 180;
        const d = 52;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        sunLight.shadow.bias = -0.0006;
        scene.add(sunLight);

        // Cool violet arcane rim fill light from opposite side
        const fillLight = new THREE.DirectionalLight(0x8877dd, 0.42);
        fillLight.position.set(-45, 30, 50);
        scene.add(fillLight);

        const sandTex = createSandTexture();
        const stoneTex = createStoneTexture();

        const stoneMat = new THREE.MeshStandardMaterial({
            map: stoneTex,
            roughness: 0.85,
            metalness: 0.06
        });
        const darkStoneMat = new THREE.MeshStandardMaterial({
            color: 0x6f6254,
            map: stoneTex,
            roughness: 0.9,
            metalness: 0.08
        });
        const trimStoneMat = new THREE.MeshStandardMaterial({
            color: 0xd9cab0,
            roughness: 0.75,
            metalness: 0.1
        });
        const ironMat = new THREE.MeshStandardMaterial({
            color: 0x262930,
            roughness: 0.45,
            metalness: 0.82
        });
        const bannerMat = new THREE.MeshStandardMaterial({
            color: 0x991b22,
            roughness: 0.7,
            side: THREE.DoubleSide
        });
        const goldMat = new THREE.MeshStandardMaterial({
            color: 0xd8a845,
            roughness: 0.35,
            metalness: 0.75
        });

        // 1. Arena Sand Floor
        const floorGeo = new THREE.CircleGeometry(ARENA_RADIUS + 2, 64);
        const floorMat = new THREE.MeshStandardMaterial({
            map: sandTex,
            roughness: 0.94,
            metalness: 0.02
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        group.add(floor);

        // Central Arcane-Roman Floor Emblem
        const emblemGeo = new THREE.PlaneGeometry(20, 20);
        const emblemMat = new THREE.MeshBasicMaterial({
            map: createCenterEmblemTexture(),
            transparent: true,
            depthWrite: false,
            opacity: 0.85
        });
        const emblem = new THREE.Mesh(emblemGeo, emblemMat);
        emblem.rotation.x = -Math.PI / 2;
        emblem.position.y = 0.03;
        group.add(emblem);

        // Stone floor border ring around perimeter
        const borderRing = new THREE.Mesh(
            new THREE.RingGeometry(ARENA_RADIUS - 1.6, ARENA_RADIUS + 0.6, 64),
            trimStoneMat
        );
        borderRing.rotation.x = -Math.PI / 2;
        borderRing.position.y = 0.04;
        borderRing.receiveShadow = true;
        group.add(borderRing);

        // 2. Inner Podium Wall (with 4 dramatic Monster Gates at N, E, S, W)
        const numSegments = 32;
        const gateIndices = new Set([0, 8, 16, 24]);
        const podiumHeight = 5.4;

        for (let i = 0; i < numSegments; i++) {
            const a0 = (i / numSegments) * Math.PI * 2;
            const aMid = ((i + 0.5) / numSegments) * Math.PI * 2;
            const segWidth = (2 * Math.PI * ARENA_RADIUS) / numSegments + 0.25;
            const wx = Math.cos(aMid) * (ARENA_RADIUS + 0.8);
            const wz = Math.sin(aMid) * (ARENA_RADIUS + 0.8);

            if (gateIndices.has(i)) {
                // Build a Monster Spawn Gate Archway!
                const gateGroup = new THREE.Group();
                gateGroup.position.set(wx, 0, wz);
                gateGroup.lookAt(0, 0, 0);

                // Dark recessed chamber behind gate
                const recess = new THREE.Mesh(
                    new THREE.BoxGeometry(segWidth * 0.92, podiumHeight, 4.5),
                    new THREE.MeshBasicMaterial({ color: 0x0c0910 })
                );
                recess.position.set(0, podiumHeight / 2, -2.5);
                gateGroup.add(recess);

                // Glowing ominous portal mist inside gate
                const mist = new THREE.Mesh(
                    new THREE.PlaneGeometry(segWidth * 0.72, 4.2),
                    new THREE.MeshBasicMaterial({
                        color: 0x3b1548,
                        transparent: true,
                        opacity: 0.65
                    })
                );
                mist.position.set(0, 2.2, -0.7);
                gateGroup.add(mist);

                // Left & Right Stone Gate Pillars
                [-segWidth * 0.42, segWidth * 0.42].forEach((px) => {
                    const pillar = new THREE.Mesh(
                        new THREE.BoxGeometry(1.4, podiumHeight + 0.8, 2.2),
                        trimStoneMat
                    );
                    pillar.position.set(px, (podiumHeight + 0.8) / 2, 0);
                    pillar.castShadow = true;
                    pillar.receiveShadow = true;
                    gateGroup.add(pillar);
                });

                // Gate Lintel (top stone beam)
                const lintel = new THREE.Mesh(
                    new THREE.BoxGeometry(segWidth + 0.8, 1.5, 2.4),
                    trimStoneMat
                );
                lintel.position.set(0, podiumHeight + 0.1, 0);
                lintel.castShadow = true;
                gateGroup.add(lintel);

                // Raised Iron Portcullis Bars (lifted halfway so zombies pour through!)
                for (let b = -3; b <= 3; b++) {
                    const bar = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.07, 0.07, 2.2, 6),
                        ironMat
                    );
                    bar.position.set(b * 0.72, 4.2, -0.2);
                    gateGroup.add(bar);
                }
                const crossbar = new THREE.Mesh(
                    new THREE.BoxGeometry(segWidth * 0.76, 0.18, 0.18),
                    ironMat
                );
                crossbar.position.set(0, 3.25, -0.2);
                gateGroup.add(crossbar);

                // Gold Roman gate crest
                const crest = new THREE.Mesh(
                    new THREE.OctahedronGeometry(0.55, 0),
                    goldMat
                );
                crest.position.set(0, podiumHeight + 0.2, 1.25);
                gateGroup.add(crest);

                group.add(gateGroup);

                // Record zombie spawn point just inside the gate
                gatePositions.push({
                    x: Math.cos(aMid) * (ARENA_RADIUS - 1.5),
                    z: Math.sin(aMid) * (ARENA_RADIUS - 1.5),
                    angle: aMid
                });
            } else {
                // Solid Podium Wall Segment
                const wall = new THREE.Mesh(
                    new THREE.BoxGeometry(segWidth, podiumHeight, 1.8),
                    stoneMat
                );
                wall.position.set(wx, podiumHeight / 2, wz);
                wall.lookAt(0, podiumHeight / 2, 0);
                wall.castShadow = true;
                wall.receiveShadow = true;
                group.add(wall);

                // Top marble cornice ledge
                const ledge = new THREE.Mesh(
                    new THREE.BoxGeometry(segWidth + 0.1, 0.45, 2.3),
                    trimStoneMat
                );
                ledge.position.set(wx, podiumHeight + 0.15, wz);
                ledge.lookAt(0, podiumHeight + 0.15, 0);
                group.add(ledge);

                // Hanging crimson & gold banners on alternating wall segments
                if (i % 4 === 2) {
                    const banner = new THREE.Mesh(
                        new THREE.PlaneGeometry(1.7, 3.6),
                        bannerMat
                    );
                    const bx = Math.cos(aMid) * (ARENA_RADIUS - 0.18);
                    const bz = Math.sin(aMid) * (ARENA_RADIUS - 0.18);
                    banner.position.set(bx, podiumHeight - 2.1, bz);
                    banner.lookAt(0, podiumHeight - 2.1, 0);
                    banner.userData.phase = i * 0.7;
                    group.add(banner);
                    banners.push(banner);

                    // Gold trim bar
                    const rod = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 0.16), goldMat);
                    rod.position.set(bx, podiumHeight - 0.3, bz);
                    rod.lookAt(0, podiumHeight - 0.3, 0);
                    group.add(rod);
                }
            }

            // Decorative Wall Pilasters between segments
            const px = Math.cos(a0) * (ARENA_RADIUS + 0.2);
            const pz = Math.sin(a0) * (ARENA_RADIUS + 0.2);
            const pilaster = new THREE.Mesh(
                new THREE.BoxGeometry(0.9, podiumHeight + 0.4, 0.9),
                trimStoneMat
            );
            pilaster.position.set(px, (podiumHeight + 0.4) / 2, pz);
            pilaster.lookAt(0, (podiumHeight + 0.4) / 2, 0);
            group.add(pilaster);
        }

        // 3. Stepped Spectator Bleachers (Tiers rising behind the podium wall)
        const numSteps = 7;
        for (let s = 0; s < numSteps; s++) {
            const innerR = ARENA_RADIUS + 1.6 + s * 2.1;
            const stepY = podiumHeight + s * 1.45;
            const ringGeo = new THREE.CylinderGeometry(
                innerR + 2.2, innerR + 2.2, 1.45, 48, 1, true
            );
            const stepWall = new THREE.Mesh(ringGeo, s % 2 === 0 ? stoneMat : darkStoneMat);
            stepWall.material = stepWall.material.clone();
            stepWall.material.side = THREE.DoubleSide;
            stepWall.position.y = stepY + 0.72;
            group.add(stepWall);

            // Top seat surface
            const seatRing = new THREE.Mesh(
                new THREE.RingGeometry(innerR, innerR + 2.25, 48),
                s % 2 === 0 ? trimStoneMat : stoneMat
            );
            seatRing.rotation.x = -Math.PI / 2;
            seatRing.position.y = stepY + 1.45;
            group.add(seatRing);
        }

        // 4. Iconic Multi-Tiered Colosseum Outer Arched Facade (2 grand tiers of arches!)
        const facadeRadius = ARENA_RADIUS + 16.8;
        const archCount = 36;
        const archColGeo = new THREE.BoxGeometry(1.5, 7.2, 2.6);
        const archTopGeo = new THREE.BoxGeometry(
            (2 * Math.PI * facadeRadius) / archCount + 0.4, 2.2, 2.8
        );

        for (let tier = 0; tier < 2; tier++) {
            const baseY = podiumHeight + 9.5 + tier * 9.0;
            for (let i = 0; i < archCount; i++) {
                // Slightly weathered ruined silhouette on the top tier for Roman drama!
                if (tier === 1 && (i >= 5 && i <= 11)) continue;

                const a = (i / archCount) * Math.PI * 2;
                const ax = Math.cos(a) * facadeRadius;
                const az = Math.sin(a) * facadeRadius;

                const col = new THREE.Mesh(archColGeo, stoneMat);
                col.position.set(ax, baseY + 3.6, az);
                col.lookAt(0, baseY + 3.6, 0);
                group.add(col);

                const aMid = ((i + 0.5) / archCount) * Math.PI * 2;
                const tx = Math.cos(aMid) * facadeRadius;
                const tz = Math.sin(aMid) * facadeRadius;
                const beam = new THREE.Mesh(archTopGeo, trimStoneMat);
                beam.position.set(tx, baseY + 7.9, tz);
                beam.lookAt(0, baseY + 7.9, 0);
                group.add(beam);

                // Curved arch keystone illusion inside each opening
                const archCap = new THREE.Mesh(
                    new THREE.CylinderGeometry(1.8, 1.8, 2.2, 8, 1, false, 0, Math.PI),
                    darkStoneMat
                );
                archCap.position.set(tx, baseY + 6.4, tz);
                archCap.lookAt(0, baseY + 6.4, 0);
                archCap.rotateZ(Math.PI / 2);
                group.add(archCap);
            }
        }

        // 5. Burning Braziers around the Arena Rim (8 blazing fire bowls!)
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c24 });
        const flameCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff099 });

        for (let i = 0; i < 8; i++) {
            const a = ((i + 0.5) / 8) * Math.PI * 2;
            const bx = Math.cos(a) * (ARENA_RADIUS + 0.7);
            const bz = Math.sin(a) * (ARENA_RADIUS + 0.7);

            const bowl = new THREE.Mesh(
                new THREE.CylinderGeometry(1.15, 0.65, 1.0, 10),
                ironMat
            );
            bowl.position.set(bx, podiumHeight + 0.8, bz);
            group.add(bowl);

            const outerFlame = new THREE.Mesh(
                new THREE.ConeGeometry(0.85, 2.2, 7),
                flameMat
            );
            outerFlame.position.set(bx, podiumHeight + 2.2, bz);
            outerFlame.userData = { baseY: podiumHeight + 2.2, phase: i * 1.3 };
            group.add(outerFlame);
            torchFlames.push(outerFlame);

            const innerFlame = new THREE.Mesh(
                new THREE.ConeGeometry(0.45, 1.4, 6),
                flameCoreMat
            );
            innerFlame.position.set(bx, podiumHeight + 1.9, bz);
            innerFlame.userData = { baseY: podiumHeight + 1.9, phase: i * 1.3 + 0.5 };
            group.add(innerFlame);
            torchFlames.push(innerFlame);

            // Real warm fire point lights on 4 alternating braziers for performance
            if (i % 2 === 0) {
                const fireLight = new THREE.PointLight(0xff7722, 1.4, 28, 1.6);
                fireLight.position.set(bx, podiumHeight + 3.2, bz);
                fireLight.userData = { baseIntensity: 1.4, phase: i * 1.7 };
                group.add(fireLight);
                torchFlames.push(fireLight);
            }
        }

        // 6. Four Ruined Marble Columns inside outer ring (tactical landmarks, center stays wide open!)
        const pillarConfigs = [
            { angle: Math.PI * 0.25, dist: 21, height: 6.2 },
            { angle: Math.PI * 0.75, dist: 21, height: 4.5 },
            { angle: Math.PI * 1.25, dist: 21, height: 5.8 },
            { angle: Math.PI * 1.75, dist: 21, height: 4.9 }
        ];

        pillarConfigs.forEach((cfg) => {
            const x = Math.cos(cfg.angle) * cfg.dist;
            const z = Math.sin(cfg.angle) * cfg.dist;

            // Square stone pedestal
            const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 2.6), trimStoneMat);
            base.position.set(x, 0.45, z);
            base.castShadow = true;
            base.receiveShadow = true;
            group.add(base);

            // Fluted marble column
            const shaft = new THREE.Mesh(
                new THREE.CylinderGeometry(0.95, 1.08, cfg.height, 14),
                stoneMat
            );
            shaft.position.set(x, 0.9 + cfg.height / 2, z);
            shaft.castShadow = true;
            shaft.receiveShadow = true;
            group.add(shaft);

            // Broken top cap
            const cap = new THREE.Mesh(
                new THREE.CylinderGeometry(1.12, 0.95, 0.45, 10),
                trimStoneMat
            );
            cap.position.set(x, 0.9 + cfg.height + 0.15, z);
            cap.rotation.z = 0.12;
            group.add(cap);

            colliders.push({ x, z, radius: 1.55 });
        });

        // 7. Ambient floating golden dust / arena embers
        const dustCount = 260;
        const dustPositions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
            const r = Math.sqrt(Math.random()) * (ARENA_RADIUS - 1);
            const a = Math.random() * Math.PI * 2;
            dustPositions[i * 3] = Math.cos(a) * r;
            dustPositions[i * 3 + 1] = 0.6 + Math.random() * 14;
            dustPositions[i * 3 + 2] = Math.sin(a) * r;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        const dustMat = new THREE.PointsMaterial({
            color: 0xffd599,
            size: 0.18,
            transparent: true,
            opacity: 0.55,
            depthWrite: false
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        group.add(dustPoints);

        scene.add(group);

        function update(dt, elapsed) {
            // Animate flames & fire lights
            for (let i = 0; i < torchFlames.length; i++) {
                const obj = torchFlames[i];
                const ph = obj.userData.phase || 0;
                if (obj.isLight) {
                    obj.intensity = obj.userData.baseIntensity +
                        Math.sin(elapsed * 11 + ph) * 0.22 +
                        Math.cos(elapsed * 17 + ph * 2) * 0.12;
                } else {
                    const s = 0.9 + Math.sin(elapsed * 14 + ph) * 0.16;
                    obj.scale.set(1, s, 1);
                    obj.position.y = obj.userData.baseY + (s - 1) * 0.5;
                }
            }

            // Gentle wind sway on banners
            for (let i = 0; i < banners.length; i++) {
                const b = banners[i];
                b.rotation.x = Math.sin(elapsed * 2.4 + b.userData.phase) * 0.08;
            }

            // Drift golden dust gently upward
            const posAttr = dustGeo.attributes.position;
            for (let i = 0; i < dustCount; i++) {
                let y = posAttr.getY(i) + dt * 0.35;
                if (y > 15) y = 0.5;
                posAttr.setY(i, y);
            }
            posAttr.needsUpdate = true;
        }

        // Resolve circle collision against arena boundary and inner pillars
        function clampPosition(pos, entityRadius) {
            const maxR = ARENA_RADIUS - entityRadius - 0.3;
            const distSq = pos.x * pos.x + pos.z * pos.z;
            if (distSq > maxR * maxR) {
                const dist = Math.sqrt(distSq);
                pos.x = (pos.x / dist) * maxR;
                pos.z = (pos.z / dist) * maxR;
            }
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                const dx = pos.x - c.x;
                const dz = pos.z - c.z;
                const minDist = c.radius + entityRadius;
                const d2 = dx * dx + dz * dz;
                if (d2 < minDist * minDist && d2 > 0.0001) {
                    const d = Math.sqrt(d2);
                    pos.x = c.x + (dx / d) * minDist;
                    pos.z = c.z + (dz / d) * minDist;
                }
            }
        }

        return {
            ARENA_RADIUS,
            colliders,
            gatePositions,
            update,
            clampPosition
        };
    }

    return {
        ARENA_RADIUS,
        build
    };
})();
