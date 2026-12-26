// Procedural Web Audio API sound engine for Colosseum Magic Arena
window.GameAudio = (function () {
    let ctx = null;
    let masterGain = null;
    let muted = false;

    // Continuous sound nodes (laser & telekinesis)
    let laserNodes = null;
    let teleNodes = null;

    function ensureContext() {
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
            masterGain = ctx.createGain();
            masterGain.gain.value = muted ? 0 : 0.45;
            masterGain.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    }

    function setMuted(isMuted) {
        muted = !!isMuted;
        if (masterGain && ctx) {
            masterGain.gain.setTargetAtTime(muted ? 0 : 0.45, ctx.currentTime, 0.03);
        }
    }

    function isMuted() {
        return muted;
    }

    // Start/update continuous laser wave sound
    function setLaserActive(active) {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;

        if (active) {
            if (!laserNodes) {
                const gain = c.createGain();
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(0.24, now + 0.04);

                const filter = c.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(900, now);
                filter.Q.setValueAtTime(2.5, now);

                const osc1 = c.createOscillator();
                osc1.type = 'sawtooth';
                osc1.frequency.setValueAtTime(140, now);

                const osc2 = c.createOscillator();
                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(420, now);

                // Wave pulse LFO for "레이저파" feel
                const lfo = c.createOscillator();
                lfo.type = 'sine';
                lfo.frequency.setValueAtTime(18, now);
                const lfoGain = c.createGain();
                lfoGain.gain.setValueAtTime(280, now);
                lfo.connect(lfoGain);
                lfoGain.connect(filter.frequency);

                osc1.connect(filter);
                osc2.connect(filter);
                filter.connect(gain);
                gain.connect(masterGain);

                osc1.start(now);
                osc2.start(now);
                lfo.start(now);

                laserNodes = { gain, filter, osc1, osc2, lfo };
            }
        } else if (laserNodes) {
            const nodes = laserNodes;
            laserNodes = null;
            nodes.gain.gain.cancelScheduledValues(now);
            nodes.gain.gain.setTargetAtTime(0.0001, now, 0.04);
            setTimeout(() => {
                try {
                    nodes.osc1.stop();
                    nodes.osc2.stop();
                    nodes.lfo.stop();
                    nodes.gain.disconnect();
                } catch (e) {}
            }, 180);
        }
    }

    // Start/update continuous telekinesis levitation hum
    function setTelekinesisActive(active) {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;

        if (active) {
            if (!teleNodes) {
                const gain = c.createGain();
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(0.22, now + 0.08);

                const osc1 = c.createOscillator();
                osc1.type = 'sine';
                osc1.frequency.setValueAtTime(196, now);

                const osc2 = c.createOscillator();
                osc2.type = 'triangle';
                osc2.frequency.setValueAtTime(294, now);

                const lfo = c.createOscillator();
                lfo.type = 'sine';
                lfo.frequency.setValueAtTime(5.5, now);
                const lfoGain = c.createGain();
                lfoGain.gain.setValueAtTime(14, now);
                lfo.connect(lfoGain);
                lfoGain.connect(osc2.frequency);

                osc1.connect(gain);
                osc2.connect(gain);
                gain.connect(masterGain);

                osc1.start(now);
                osc2.start(now);
                lfo.start(now);

                teleNodes = { gain, osc1, osc2, lfo };
            }
        } else if (teleNodes) {
            const nodes = teleNodes;
            teleNodes = null;
            nodes.gain.gain.cancelScheduledValues(now);
            nodes.gain.gain.setTargetAtTime(0.0001, now, 0.05);
            setTimeout(() => {
                try {
                    nodes.osc1.stop();
                    nodes.osc2.stop();
                    nodes.lfo.stop();
                    nodes.gain.disconnect();
                } catch (e) {}
            }, 200);
        }
    }

    function playGrab() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(260, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.16);
        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.23);
    }

    function playMassLift() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        [220, 330, 440, 660].forEach((freq, i) => {
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq * 0.7, now + i * 0.03);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + i * 0.03 + 0.35);
            gain.gain.setValueAtTime(0.18, now + i * 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.03 + 0.42);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(now + i * 0.03);
            osc.stop(now + i * 0.03 + 0.45);
        });
    }

    function playForceThrow() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.25);
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.25);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.28);
    }

    function playSlam(intensity) {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const amp = Math.min(1, Math.max(0.25, intensity || 0.7));

        // Sub-bass thud
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
        gain.gain.setValueAtTime(0.55 * amp, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.34);

        // Short noise crunch
        const bufSize = Math.floor(c.sampleRate * 0.14);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.3));
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;
        const nFilter = c.createBiquadFilter();
        nFilter.type = 'lowpass';
        nFilter.frequency.value = 650;
        const nGain = c.createGain();
        nGain.gain.value = 0.35 * amp;
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(masterGain);
        noise.start(now);
    }

    function playHit() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(620 + Math.random() * 180, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    function playKatanaSlash(step) {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const isFinisher = (step % 4) === 3;

        // Sharp air-slicing white noise sweep (whoosh!)
        const dur = isFinisher ? 0.28 : 0.17;
        const bufSize = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            const t = i / bufSize;
            const env = Math.sin(t * Math.PI) * Math.exp(-t * 2.2);
            data[i] = (Math.random() * 2 - 1) * env;
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;

        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(isFinisher ? 2600 : 1800 + (step % 3) * 350, now);
        filter.frequency.exponentialRampToValueAtTime(380, now + dur);
        filter.Q.value = 1.6;

        const nGain = c.createGain();
        nGain.gain.value = isFinisher ? 0.52 : 0.36;

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(masterGain);
        noise.start(now);

        // Metallic steel blade shimmer ring
        const osc = c.createOscillator();
        const oGain = c.createGain();
        osc.type = 'triangle';
        const baseF = isFinisher ? 1180 : 920 + (step % 3) * 140;
        osc.frequency.setValueAtTime(baseF, now);
        osc.frequency.exponentialRampToValueAtTime(baseF * 0.45, now + dur * 1.1);
        oGain.gain.setValueAtTime(isFinisher ? 0.24 : 0.14, now);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + dur * 1.15);
        osc.connect(oGain);
        oGain.connect(masterGain);
        osc.start(now);
        osc.stop(now + dur * 1.2);
    }

    function playKatanaHit() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(860 + Math.random() * 240, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    function playZombieDeath() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(190 + Math.random() * 50, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 500;
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.32);
    }

    function playPlayerHurt() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.26);
    }

    function playWaveHorn() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        // Epic brass-like Colosseum horn chord
        const freqs = [110, 165, 220];
        freqs.forEach((f, idx) => {
            const osc = c.createOscillator();
            const gain = c.createGain();
            const filter = c.createBiquadFilter();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f * 0.96, now);
            osc.frequency.linearRampToValueAtTime(f, now + 0.25);
            osc.frequency.setValueAtTime(f, now + 1.0);
            osc.frequency.linearRampToValueAtTime(f * 0.98, now + 1.5);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(320, now);
            filter.frequency.linearRampToValueAtTime(950, now + 0.35);
            filter.frequency.linearRampToValueAtTime(300, now + 1.5);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(idx === 0 ? 0.24 : 0.14, now + 0.22);
            gain.gain.setValueAtTime(idx === 0 ? 0.22 : 0.12, now + 0.95);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            osc.start(now);
            osc.stop(now + 1.6);
        });
    }

    function playWaveClear() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const notes = [330, 440, 554.37, 659.25];
        notes.forEach((freq, i) => {
            const t = now + i * 0.1;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.22, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.48);
        });
    }

    function playGodzillaRoar() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;

        // Iconic screeching metallic kaiju shriek + earth-shaking sub-bass growl!
        const shriek = c.createOscillator();
        const shriekGain = c.createGain();
        const shriekFilter = c.createBiquadFilter();
        shriek.type = 'sawtooth';
        shriek.frequency.setValueAtTime(520, now);
        shriek.frequency.exponentialRampToValueAtTime(290, now + 0.55);
        shriek.frequency.exponentialRampToValueAtTime(92, now + 1.85);
        shriekFilter.type = 'bandpass';
        shriekFilter.frequency.setValueAtTime(1100, now);
        shriekFilter.frequency.exponentialRampToValueAtTime(240, now + 1.85);
        shriekFilter.Q.value = 3.2;

        shriekGain.gain.setValueAtTime(0.001, now);
        shriekGain.gain.linearRampToValueAtTime(0.45, now + 0.12);
        shriekGain.gain.setValueAtTime(0.38, now + 0.9);
        shriekGain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

        shriek.connect(shriekFilter);
        shriekFilter.connect(shriekGain);
        shriekGain.connect(masterGain);
        shriek.start(now);
        shriek.stop(now + 2.0);

        // Deep sub-bass Kaiju rumble
        const sub = c.createOscillator();
        const subGain = c.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(78, now);
        sub.frequency.linearRampToValueAtTime(42, now + 1.9);
        const subFilter = c.createBiquadFilter();
        subFilter.type = 'lowpass';
        subFilter.frequency.value = 180;
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(0.5, now + 0.2);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.0);

        sub.connect(subFilter);
        subFilter.connect(subGain);
        subGain.connect(masterGain);
        sub.start(now);
        sub.stop(now + 2.05);
    }

    function playAtomicBreath() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.5);
        osc.frequency.linearRampToValueAtTime(140, now + 1.6);
        const filter = c.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, now);
        filter.Q.value = 2.0;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.7);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 1.75);
    }

    function playVictoryFanfare() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const melody = [392.0, 523.25, 659.25, 783.99, 1046.5];
        melody.forEach((freq, i) => {
            const t = now + i * 0.13;
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.28, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.72);
        });
    }

    function playGodzillaStomp() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(95, now);
        osc.frequency.exponentialRampToValueAtTime(24, now + 0.55);
        gain.gain.setValueAtTime(0.65, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.65);

        const bufSize = Math.floor(c.sampleRate * 0.35);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;
        const nf = c.createBiquadFilter();
        nf.type = 'lowpass';
        nf.frequency.value = 340;
        const ng = c.createGain();
        ng.gain.value = 0.48;
        noise.connect(nf);
        nf.connect(ng);
        ng.connect(masterGain);
        noise.start(now);
    }

    function playGodzillaTailWhip() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const dur = 0.45;
        const bufSize = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            const t = i / bufSize;
            data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI);
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;
        const f = c.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(220, now);
        f.frequency.exponentialRampToValueAtTime(920, now + dur * 0.45);
        f.frequency.exponentialRampToValueAtTime(160, now + dur);
        f.Q.value = 1.4;
        const g = c.createGain();
        g.gain.value = 0.52;
        noise.connect(f);
        f.connect(g);
        g.connect(masterGain);
        noise.start(now);
    }

    function playPlasmaFireball() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.32);
        const f = c.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1400, now);
        f.frequency.exponentialRampToValueAtTime(240, now + 0.32);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(f);
        f.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.36);
    }

    function playDeflect() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;
        // Sharp metallic energy ricochet "TING / BWOING!"
        const osc1 = c.createOscillator();
        const osc2 = c.createOscillator();
        const gain = c.createGain();
        osc1.type = 'triangle';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(1450, now);
        osc1.frequency.exponentialRampToValueAtTime(620, now + 0.24);
        osc2.frequency.setValueAtTime(2180, now);
        osc2.frequency.exponentialRampToValueAtTime(980, now + 0.2);

        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(masterGain);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.27);
        osc2.stop(now + 0.27);
    }

    function playGodzillaDeathCharge() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;

        // Rising radiant energy overload + trembling bass hum (2.4s buildup!)
        const rise = c.createOscillator();
        const riseGain = c.createGain();
        rise.type = 'sawtooth';
        rise.frequency.setValueAtTime(110, now);
        rise.frequency.exponentialRampToValueAtTime(880, now + 2.35);
        const f = c.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.setValueAtTime(260, now);
        f.frequency.exponentialRampToValueAtTime(2400, now + 2.35);
        f.Q.value = 2.4;

        riseGain.gain.setValueAtTime(0.02, now);
        riseGain.gain.linearRampToValueAtTime(0.38, now + 2.25);
        riseGain.gain.exponentialRampToValueAtTime(0.001, now + 2.45);

        rise.connect(f);
        f.connect(riseGain);
        riseGain.connect(masterGain);
        rise.start(now);
        rise.stop(now + 2.5);

        // Deep trembling kaiju rumble
        const sub = c.createOscillator();
        const subGain = c.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(55, now);
        sub.frequency.linearRampToValueAtTime(95, now + 2.35);
        subGain.gain.setValueAtTime(0.32, now);
        subGain.gain.linearRampToValueAtTime(0.55, now + 2.2);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.45);
        sub.connect(subGain);
        subGain.connect(masterGain);
        sub.start(now);
        sub.stop(now + 2.5);
    }

    function playGodzillaShatter() {
        const c = ensureContext();
        if (!c) return;
        const now = c.currentTime;

        // Colossal explosion boom
        const boom = c.createOscillator();
        const boomGain = c.createGain();
        boom.type = 'sine';
        boom.frequency.setValueAtTime(120, now);
        boom.frequency.exponentialRampToValueAtTime(22, now + 1.1);
        boomGain.gain.setValueAtTime(0.7, now);
        boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        boom.connect(boomGain);
        boomGain.connect(masterGain);
        boom.start(now);
        boom.stop(now + 1.25);

        // Crystalline shattering explosion noise burst
        const dur = 1.0;
        const bufSize = Math.floor(c.sampleRate * dur);
        const buf = c.createBuffer(1, bufSize, c.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            const t = i / bufSize;
            data[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3.2);
        }
        const noise = c.createBufferSource();
        noise.buffer = buf;
        const nf = c.createBiquadFilter();
        nf.type = 'highpass';
        nf.frequency.setValueAtTime(420, now);
        const ng = c.createGain();
        ng.gain.value = 0.55;
        noise.connect(nf);
        nf.connect(ng);
        ng.connect(masterGain);
        noise.start(now);

        // Shimmering crystal shatter chimes raining down
        [1320, 1760, 2093, 2637, 1568, 2349].forEach((freq, idx) => {
            const t = now + 0.04 + idx * 0.065;
            const osc = c.createOscillator();
            const g = c.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.45);
            g.gain.setValueAtTime(0.18, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
            osc.connect(g);
            g.connect(masterGain);
            osc.start(t);
            osc.stop(t + 0.5);
        });
    }

    return {
        ensureContext,
        setMuted,
        isMuted,
        setLaserActive,
        setTelekinesisActive,
        playGrab,
        playMassLift,
        playForceThrow,
        playSlam,
        playHit,
        playKatanaSlash,
        playKatanaHit,
        playZombieDeath,
        playPlayerHurt,
        playWaveHorn,
        playWaveClear,
        playGodzillaRoar,
        playAtomicBreath,
        playGodzillaStomp,
        playGodzillaTailWhip,
        playPlasmaFireball,
        playDeflect,
        playGodzillaDeathCharge,
        playGodzillaShatter,
        playVictoryFanfare
    };
})();
