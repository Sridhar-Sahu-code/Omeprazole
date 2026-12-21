// ---------- THEME TOGGLE ----------
    function applyTheme(isDark) {
      const html = document.documentElement;
      const sun = document.getElementById('icon-sun');
      const moon = document.getElementById('icon-moon');
      if (isDark) {
        html.classList.add('dark');
        sun.classList.remove('hidden');
        moon.classList.add('hidden');
      } else {
        html.classList.remove('dark');
        sun.classList.add('hidden');
        moon.classList.remove('hidden');
      }
      localStorage.setItem('drl-studio-theme', isDark ? 'dark' : 'light');
      updateThreeTheme(isDark);
    }

    function toggleTheme() {
      applyTheme(!document.documentElement.classList.contains('dark'));
    }

    // ---------- THREE.JS HERO WIREFRAME SPHERE & NODES ----------
    let heroScene, heroCamera, heroRenderer, heroGroup;
    let heroWireMat, heroOrbitMat, heroSpokeMat;
    let heroAutoRotate = true, isDraggingHero = false, prevHeroMouse = { x: 0, y: 0 };
    let heroTargetRot = { x: 0.2, y: 0.3 };

    function initHero3D() {
      const container = document.getElementById('three-hero-container');
      if (!container || typeof THREE === 'undefined') return;

      heroScene = new THREE.Scene();
      const w = container.clientWidth || 600, h = container.clientHeight || 480;
      heroCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      heroCamera.position.set(0, 0, 8.2);

      heroRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      heroRenderer.setSize(w, h);
      heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(heroRenderer.domElement);

      heroScene.add(new THREE.AmbientLight(0xffffff, 0.65));
      const key = new THREE.PointLight(0x7ce7dc, 1.4, 30);
      key.position.set(6, 5, 7);
      heroScene.add(key);
      const rim = new THREE.PointLight(0x64d97b, 0.9, 25);
      rim.position.set(-5, -4, 4);
      heroScene.add(rim);

      heroGroup = new THREE.Group();
      heroScene.add(heroGroup);

      // Core Wireframe Icosahedron Sphere
      const wireGeo = new THREE.IcosahedronGeometry(1.75, 2);
      heroWireMat = new THREE.MeshBasicMaterial({ color: 0x3b8a88, wireframe: true, transparent: true, opacity: 0.38 });
      heroGroup.add(new THREE.Mesh(wireGeo, heroWireMat));

      // Glowing Orbital Ring
      const orbitGeo = new THREE.TorusGeometry(2.95, 0.022, 12, 120);
      heroOrbitMat = new THREE.MeshBasicMaterial({ color: 0x66e2d5, transparent: true, opacity: 0.55 });
      const orbit1 = new THREE.Mesh(orbitGeo, heroOrbitMat);
      orbit1.rotation.set(1.22, 0.45, 0.25);
      heroGroup.add(orbit1);

      // Floating Spokes + Glowing Spheres (Lime, Cyan, Coral)
      heroSpokeMat = new THREE.LineBasicMaterial({ color: 0x5cc4bc, transparent: true, opacity: 0.35 });
      const matLime = new THREE.MeshStandardMaterial({ color: 0x64d97b, emissive: 0x3ca854, emissiveIntensity: 0.35, roughness: 0.25 });
      const matCyan = new THREE.MeshStandardMaterial({ color: 0x53c7be, emissive: 0x207f78, emissiveIntensity: 0.25, roughness: 0.3 });
      const matCoral = new THREE.MeshStandardMaterial({ color: 0xe58d65, emissive: 0x8f4322, emissiveIntensity: 0.25, roughness: 0.35 });

      const nodeCount = 34;
      for (let i = 0; i < nodeCount; i++) {
        const phi = Math.acos(1 - 2 * (i + 0.5) / nodeCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const len = 2.0 + (i % 4) * 0.32;
        const x = len * Math.sin(phi) * Math.cos(theta);
        const y = len * Math.sin(phi) * Math.sin(theta);
        const z = len * Math.cos(phi);

        const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(x, y, z)]);
        heroGroup.add(new THREE.Line(lineGeo, heroSpokeMat));

        const isLime = i % 5 === 0;
        const isCoral = i % 7 === 0 && !isLime;
        const rad = isLime ? 0.2 : isCoral ? 0.12 : 0.095;
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 18), isLime ? matLime : isCoral ? matCoral : matCyan);
        sphere.position.set(x, y, z);
        heroGroup.add(sphere);
      }

      // Drag to rotate & zoom
      container.addEventListener('pointerdown', (e) => { isDraggingHero = true; prevHeroMouse = { x: e.clientX, y: e.clientY }; });
      window.addEventListener('pointermove', (e) => {
        if (!isDraggingHero) return;
        heroTargetRot.y += (e.clientX - prevHeroMouse.x) * 0.007;
        heroTargetRot.x += (e.clientY - prevHeroMouse.y) * 0.007;
        prevHeroMouse = { x: e.clientX, y: e.clientY };
      });
      window.addEventListener('pointerup', () => { isDraggingHero = false; });
      container.addEventListener('wheel', (e) => {
        e.preventDefault();
        heroCamera.position.z = Math.max(5.2, Math.min(11.5, heroCamera.position.z + e.deltaY * 0.004));
      }, { passive: false });

      window.addEventListener('resize', () => {
        const nw = container.clientWidth, nh = container.clientHeight;
        heroCamera.aspect = nw / nh;
        heroCamera.updateProjectionMatrix();
        heroRenderer.setSize(nw, nh);
      });
    }

    function toggleHeroRotate() {
      heroAutoRotate = !heroAutoRotate;
      document.getElementById('hero-rot-btn').textContent = `Auto-Rotate: ${heroAutoRotate ? 'ON' : 'OFF'}`;
    }

    function updateThreeTheme(isDark) {
      if (heroWireMat) {
        heroWireMat.color.setHex(isDark ? 0x3b8a88 : 0x0e8a80);
        heroWireMat.opacity = isDark ? 0.38 : 0.28;
      }
      if (heroOrbitMat) heroOrbitMat.color.setHex(isDark ? 0x66e2d5 : 0x0e8a80);
      if (heroSpokeMat) heroSpokeMat.color.setHex(isDark ? 0x5cc4bc : 0x0e8a80);
    }

    // ---------- THREE.JS 3D CAPSULE DEMO ----------
    let capScene, capCamera, capRenderer, capLeft, capRight, capGroup;
    const capPellets = [], acidIons = [];
    let currentPH = 1.5;

    function initCapsule3D() {
      const container = document.getElementById('three-capsule-container');
      if (!container || typeof THREE === 'undefined') return;

      capScene = new THREE.Scene();
      const w = container.clientWidth || 500, h = container.clientHeight || 340;
      capCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      capCamera.position.set(0, 0.25, 6.2);

      capRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      capRenderer.setSize(w, h);
      capRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(capRenderer.domElement);

      capScene.add(new THREE.AmbientLight(0xffffff, 0.75));
      const dl = new THREE.DirectionalLight(0x7ce7dc, 0.9);
      dl.position.set(4, 6, 5);
      capScene.add(dl);

      capGroup = new THREE.Group();
      capScene.add(capGroup);

      const leftMat = new THREE.MeshStandardMaterial({ color: 0x0e8a80, roughness: 0.3, metalness: 0.2 });
      capLeft = new THREE.Group();
      const lCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 28), leftMat);
      lCyl.rotation.z = Math.PI / 2; lCyl.position.x = -0.55;
      const lCap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 28, 20), leftMat);
      lCap.position.x = -1.1;
      capLeft.add(lCyl, lCap);
      capGroup.add(capLeft);

      const rightMat = new THREE.MeshStandardMaterial({ color: 0x64d97b, roughness: 0.28, metalness: 0.2 });
      capRight = new THREE.Group();
      const rCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 1.1, 28), rightMat);
      rCyl.rotation.z = Math.PI / 2; rCyl.position.x = 0.55;
      const rCap = new THREE.Mesh(new THREE.SphereGeometry(0.77, 28, 20), rightMat);
      rCap.position.x = 1.1;
      capRight.add(rCyl, rCap);
      capGroup.add(capRight);

      const pMat = new THREE.MeshStandardMaterial({ color: 0xe58d65, emissive: 0x8f4322, emissiveIntensity: 0.35, roughness: 0.25 });
      for (let i = 0; i < 14; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), pMat);
        const target = new THREE.Vector3((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 2.1, (Math.random() - 0.5) * 1.4);
        capGroup.add(p);
        capPellets.push({ mesh: p, base: new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3), target });
      }

      const ionMat = new THREE.MeshStandardMaterial({ color: 0xe58d65, transparent: true, opacity: 0.6 });
      for (let i = 0; i < 10; i++) {
        const ion = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 12), ionMat);
        capScene.add(ion);
        acidIons.push({ mesh: ion, angle: (i / 10) * Math.PI * 2, speed: 0.8 + Math.random() * 0.6, r: 2.1 + Math.random() * 0.6 });
      }

      window.addEventListener('resize', () => {
        const nw = container.clientWidth, nh = container.clientHeight;
        capCamera.aspect = nw / nh;
        capCamera.updateProjectionMatrix();
        capRenderer.setSize(nw, nh);
      });
    }

    function updateCapsulePH(val) {
      currentPH = parseFloat(val);
      const readout = document.getElementById('capsule-ph-readout');
      const dot = document.getElementById('capsule-ph-dot');
      const tag = document.getElementById('capsule-status-tag');
      const title = document.getElementById('capsule-status-title');
      const desc = document.getElementById('capsule-status-desc');
      if (currentPH < 5.0) {
        readout.textContent = `pH ${currentPH.toFixed(1)} · Acidic Stomach`;
        dot.style.background = 'var(--coral)';
        tag.textContent = 'Shell Locked · Shielding Pellets'; tag.style.color = 'var(--coral)';
        title.textContent = 'Surviving Strong Stomach Acid';
        desc.textContent = 'At low pH, acid ions bounce harmlessly off the capsule’s enteric coating. Inside, dozens of omeprazole pellets stay safe, dry, and intact.';
      } else if (currentPH < 6.0) {
        readout.textContent = `pH ${currentPH.toFixed(1)} · Entering Intestine`;
        dot.style.background = 'var(--lime)';
        tag.textContent = 'Coating Softening · Approaching Trigger'; tag.style.color = 'var(--lime)';
        title.textContent = 'The Environment Turns Gentle';
        desc.textContent = 'As the capsule moves toward the small intestine, rising pH begins softening the enteric shell—preparing it to open.';
      } else {
        readout.textContent = `pH ${currentPH.toFixed(1)} · Neutral Intestine`;
        dot.style.background = 'var(--accent)';
        tag.textContent = 'Shell Open · Pellets Released!'; tag.style.color = 'var(--accent)';
        title.textContent = 'Safe Release Into the Bloodstream';
        desc.textContent = 'Past pH 6.0, the protective shield splits open and releases the omeprazole pellets right where they can safely absorb into the bloodstream.';
      }
    }

    function setSliderPreset(val) {
      document.getElementById('ph-slider').value = val;
      updateCapsulePH(val);
    }

    // Master Animation Loop
    const clock = new THREE.Clock();
    function animateAll() {
      requestAnimationFrame(animateAll);
      const t = clock.getElapsedTime();

      if (heroRenderer && heroScene && heroCamera) {
        if (heroAutoRotate && !isDraggingHero) heroTargetRot.y += 0.0035;
        heroGroup.rotation.y += (heroTargetRot.y - heroGroup.rotation.y) * 0.08;
        heroGroup.rotation.x += (heroTargetRot.x - heroGroup.rotation.x) * 0.08;
        heroGroup.position.y = Math.sin(t * 1.1) * 0.08;
        heroRenderer.render(heroScene, heroCamera);
      }

      if (capRenderer && capScene && capCamera) {
        const openFactor = Math.max(0, Math.min(1, (currentPH - 5.6) / 1.4));
        capLeft.position.x += (-openFactor * 1.35 - capLeft.position.x) * 0.08;
        capRight.position.x += (openFactor * 1.35 - capRight.position.x) * 0.08;
        capGroup.rotation.y = Math.sin(t * 0.7) * 0.25;
        capGroup.rotation.z = Math.sin(t * 0.9) * 0.06 - 0.1;
        capPellets.forEach(p => p.mesh.position.lerp(openFactor > 0.1 ? p.target : p.base, 0.07));
        acidIons.forEach(ion => {
          ion.mesh.visible = currentPH < 6.0;
          if (ion.mesh.visible) {
            const a = ion.angle + t * ion.speed;
            ion.mesh.position.set(Math.cos(a) * ion.r, Math.sin(a * 1.2) * 1.1, Math.sin(a) * 0.9);
          }
        });
        capRenderer.render(capScene, capCamera);
      }
    }

    // ---------- 3D MOUSE-TILT CARDS ----------
    function initTiltCards() {
      document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-3px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
      });
    }

    // ---------- FOLLOW THE CAPSULE ----------
    const steps = [
      { kicker: 'Step 01 of 04', title: 'Smart Disguise', desc: 'Stomach acid destroys unprotected omeprazole in seconds. Each capsule contains beads wrapped in an <strong>acid-resistant enteric coating</strong> so it passes safely through the stomach intact.', note: '<strong>Why never crush or chew it?</strong> Breaking the coating exposes the molecule to stomach acid too early.', ph: 'pH 2.0 · Acidic', dot: '#E58D65' },
      { kicker: 'Step 02 of 04', title: 'Secret Passage', desc: 'In the calmer, alkaline <strong>small intestine</strong>, the coating dissolves cleanly. Omeprazole enters the bloodstream and travels quietly to the stomach lining.', note: '<strong>Still switched off:</strong> At blood pH (7.4), omeprazole stays inactive.', ph: 'pH 7.4 · Gentle', dot: '#7CE7DC' },
      { kicker: 'Step 03 of 04', title: 'Acid Activation', desc: 'Inside the acid-making parietal cell’s acidic pocket, the <strong>acid itself reshapes omeprazole</strong> into its active form—the prodrug wakes up right on target.', note: '<strong>Smart targeting:</strong> Only acid-making cells are acidic enough to flip this switch.', ph: 'pH 1.5 · Activated!', dot: '#E58D65' },
      { kicker: 'Step 04 of 04', title: 'The Lock & Key', desc: 'Active omeprazole bonds tightly (covalently) to the <strong>H⁺/K⁺-ATPase proton pump</strong>, locking the gate shut for 24+ hours until new pumps are built.', note: '<strong>1–4 days for full effect:</strong> Each daily dose catches more active pumps.', ph: 'Pump Locked!', dot: '#64D97B' }
    ];
    let currentStep = 0, autoTimer = null;

    function setStep(idx) {
      currentStep = idx;
      const s = steps[idx];
      for (let i = 0; i < 4; i++) {
        document.getElementById(`scene-${i}`).classList.toggle('hidden', i !== idx);
        const tab = document.getElementById(`step-tab-${i}`);
        if (i === idx) {
          tab.style.borderColor = 'var(--accent)';
          tab.classList.add('border-2'); tab.classList.remove('opacity-75');
        } else {
          tab.style.borderColor = 'var(--border)';
          tab.classList.remove('border-2'); tab.classList.add('opacity-75');
        }
      }
      document.getElementById('step-kicker').textContent = s.kicker;
      document.getElementById('step-title').textContent = s.title;
      document.getElementById('step-desc').innerHTML = s.desc;
      document.getElementById('step-note').innerHTML = s.note;
      document.getElementById('ph-badge').textContent = s.ph;
      document.getElementById('ph-dot').style.background = s.dot;
      const dots = document.getElementById('step-dots').children;
      for (let i = 0; i < dots.length; i++) {
        dots[i].style.width = i === idx ? '1.5rem' : '0.5rem';
        dots[i].style.background = i === idx ? 'var(--accent)' : 'var(--border)';
      }
      document.getElementById('prev-btn').disabled = idx === 0;
      document.getElementById('next-btn').textContent = idx === 3 ? 'Restart ↺' : 'Next →';
    }
    function prevStep() { if (currentStep > 0) setStep(currentStep - 1); }
    function nextStep() { setStep((currentStep + 1) % 4); }
    function toggleAutoPlay() {
      const lbl = document.getElementById('play-label');
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; lbl.textContent = 'Play Auto-Journey'; }
      else { lbl.textContent = 'Pause'; autoTimer = setInterval(nextStep, 3200); }
    }

    // ---------- TIMING LAB ----------
    const timingData = {
      before: { pct: '~90%', w: '90%', locked: 9, color: 'var(--accent)', heading: 'Sweet Spot: Ready Before the Pumps Wake Up', copy: 'Taking omeprazole 30–60 minutes before eating lets it reach your bloodstream right as breakfast turns on the maximum number of proton pumps. Result: maximum pumps locked in one dose.', status: '9 of 10 active pumps locked.' },
      with: { pct: '~45%', w: '45%', locked: 5, color: 'var(--coral)', heading: 'Missed Timing: Arriving Late to the Rush', copy: 'Food slows how fast the capsule leaves your stomach, so many pumps have already peaked by the time the drug absorbs.', status: 'Only ~5 of 10 pumps locked.' },
      bed: { pct: '~30%', w: '30%', locked: 3, color: 'var(--lime)', heading: 'Quiet Hours: Fewer Active Targets', copy: 'Overnight without food, most proton pumps rest switched off. Fewer active pumps means fewer locks.', status: 'Only ~3 of 10 pumps locked.' }
    };
    function renderPumpGrid(n) {
      const g = document.getElementById('pump-grid'); g.innerHTML = '';
      for (let i = 0; i < 10; i++) {
        const d = document.createElement('div');
        const locked = i < n;
        d.className = 'aspect-square rounded-lg flex items-center justify-center border transition-all duration-300';
        d.style.background = locked ? 'var(--accent)' : 'var(--coral-soft)';
        d.style.borderColor = locked ? 'var(--accent)' : 'rgba(229,141,101,0.4)';
        d.style.color = locked ? 'var(--btn-primary-text)' : 'var(--coral)';
        d.innerHTML = locked
          ? '<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd"/></svg>'
          : '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>';
        g.appendChild(d);
      }
    }
    function setTiming(k) {
      const d = timingData[k];
      document.getElementById('timing-pct').textContent = d.pct;
      document.getElementById('timing-pct').style.color = d.color;
      document.getElementById('timing-bar').style.width = d.w;
      document.getElementById('timing-bar').style.background = d.color;
      document.getElementById('timing-heading').textContent = d.heading;
      document.getElementById('timing-copy').textContent = d.copy;
      document.getElementById('timing-status').textContent = d.status;
      document.getElementById('timing-status').style.color = d.color;
      renderPumpGrid(d.locked);
      ['before', 'with', 'bed'].forEach(key => {
        const b = document.getElementById(`time-btn-${key}`);
        b.className = key === k ? 'px-4 py-2.5 rounded-lg text-sm font-semibold btn-primary' : 'px-4 py-2.5 rounded-lg text-sm font-semibold btn-outline';
      });
    }

    // ---------- MODAL ----------
    function openModal() { const m = document.getElementById('process-modal'); m.classList.remove('hidden'); m.classList.add('flex'); document.body.style.overflow = 'hidden'; }
    function closeModal() { const m = document.getElementById('process-modal'); m.classList.add('hidden'); m.classList.remove('flex'); document.body.style.overflow = ''; }

    // ---------- INIT ----------
    window.addEventListener('load', () => {
      const saved = localStorage.getItem('drl-studio-theme');
      const isDark = saved ? saved === 'dark' : true;
      initHero3D();
      initCapsule3D();
      initTiltCards();
      renderPumpGrid(9);
      applyTheme(isDark);
      animateAll();
    });
