/* Socle 3D : un seul moteur de rendu, des « vues » qui se passent le relais, et une boîte à outils de formes (G). */
(function () {
  'use strict';
  const T = THREE, cv = document.getElementById('gl');
  /* ---------- Formes ---------- */
  const mat4 = new T.Matrix4();
  const G = {
    box: (w, h, d) => new T.BoxGeometry(w, h, d),
    ball: (r, n) => new T.IcosahedronGeometry(r, n === undefined ? 2 : n),
    cyl: (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 14),
    cone: (r, h, n) => new T.ConeGeometry(r, h, n || 12),
    torus: (r, t, n, arc) => new T.TorusGeometry(r, t, 8, n || 24, arc || Math.PI * 2),
    // brique aux bords adoucis, posée sur y = 0
    brick(w, h, d, b) { b = b || 0.045; const s = new T.Shape(), x = w / 2 - b, y = h - b; s.moveTo(-x, b); s.lineTo(x, b); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, -(d / 2 - b)); },
    flat(pts, depth, b) { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); return new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!b, bevelSize: b || 0, bevelThickness: b || 0, bevelSegments: 2 }).translate(0, 0, -depth / 2); },
    heart(k) { const s = new T.Shape(); s.moveTo(0, -0.9); s.bezierCurveTo(-1.5, 0.1, -0.9, 1.1, 0, 0.5); s.bezierCurveTo(0.9, 1.1, 1.5, 0.1, 0, -0.9); return new T.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.2, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -0.17).scale(k, k, k); },
    gear(r, h, n) { const p = []; n = n || 10; for (let i = 0; i < n * 4; i++) { const a = (i + 0.5) / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? r : r * 0.8; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return G.flat(p, h); },
    at(g, x, y, z, rx, ry, rz, s) { const o = new T.Object3D(); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); if (s) Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); return g.applyMatrix4(o.matrix); },
    tint(g, c) { if (g.index) g = g.toNonIndexed(); const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; },
    merge(list) {
      list = list.map(g => g.attributes.color ? g : G.tint(g, '#fff')).map(g => g.index ? g.toNonIndexed() : g);
      const out = new T.BufferGeometry(); ['position', 'normal', 'color'].forEach(k => { const n = list.reduce((s, g) => s + g.attributes[k].array.length, 0), a = new Float32Array(n); let o = 0; list.forEach(g => { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }); out.setAttribute(k, new T.BufferAttribute(a, 3)); });
      return out;
    },
    // pose une forme debout sur une sphère : lat et lon en degrés
    onBall(g, r, lat, lon, turn) { const a = lat * Math.PI / 180, b = lon * Math.PI / 180, n = new T.Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n); if (turn) q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), turn)); return g.applyMatrix4(mat4.compose(n.multiplyScalar(r), q, new T.Vector3(1, 1, 1))); },
  };
  const M = {
    plastic: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.02 }),
    matte: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }),
    glass: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }),
    glow: new T.MeshBasicMaterial({ vertexColors: true }),
  };

  /* ---------- Moteur ---------- */
  const Gl = { ok: false, view: null, w: 1, h: 1, G, M };
  try { Gl.r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); Gl.ok = true; } catch (e) { /* téléphone sans 3D */ }
  let ratio = Math.min(window.devicePixelRatio || 1, 2), slow = 0, last = 0;
  if (Gl.ok) { Gl.r.shadowMap.enabled = true; Gl.r.shadowMap.type = T.PCFSoftShadowMap; Gl.r.setPixelRatio(ratio); }
  function size() { Gl.w = window.innerWidth; Gl.h = window.innerHeight; if (!Gl.ok) return; Gl.r.setSize(Gl.w, Gl.h, false); fit(); }
  function fit() { const v = Gl.view; if (v) { v.camera.aspect = Gl.w / Gl.h; if (v.resize) v.resize(Gl.w, Gl.h); v.camera.updateProjectionMatrix(); } }
  Gl.use = v => { if (Gl.view === v) return; if (Gl.view && Gl.view.leave) Gl.view.leave(); Gl.view = Gl.ok ? v : null; cv.style.visibility = Gl.view ? 'visible' : 'hidden'; fit(); };
  function frame(now) {
    requestAnimationFrame(frame);
    const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; const v = Gl.view; if (!v || document.hidden) return;
    v.update(dt, now / 1000); if (Gl.view !== v) return; Gl.r.render(v.scene, v.camera);
    // téléphone à la peine : on baisse un peu la finesse de l'image plutôt que la fluidité
    slow = raw > 0.03 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 50 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); Gl.r.setPixelRatio(ratio); size(); slow = 0; }
  }
  window.addEventListener('resize', size); size(); if (Gl.ok) requestAnimationFrame(frame);

  /* Doigts : glisser, toucher, pincer */
  const pts = new Map(); let moved = 0, gap = 0, t0 = 0;
  const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* déjà levé */ } if (!pts.size) { moved = 0; t0 = e.timeStamp; } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { gap = spread(); moved = 99; } const v = Gl.view; if (v && v.down) v.down(e.clientX, e.clientY); });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId), v = Gl.view; if (!p || !v) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const g = spread(); if (v.pinch && g > 0) v.pinch(gap / g); gap = g; } else if (moved > 8 && v.drag) v.drag(dx, dy, e.clientX, e.clientY);
  });
  const end = e => { if (!pts.delete(e.pointerId)) return; const v = Gl.view; if (!v || pts.size) return; if (moved <= 8 && e.type === 'pointerup' && e.timeStamp - t0 < 600 && v.tap) v.tap(e.clientX, e.clientY); if (v.up) v.up(); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => { const v = Gl.view; if (v && v.pinch) v.pinch(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: true });

  /* Fond de nébuleuse, calculé une seule fois puis enveloppé autour de la scène */
  let skyTex = null;
  function bake() {
    const rt = new T.WebGLRenderTarget(2048, 1024, { colorSpace: T.SRGBColorSpace }), sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const m = new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;
      float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){float lo=u.x*6.28318,la=(u.y-.5)*3.14159;vec3 d=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));
        vec3 q=d*2.1+3.;float w=f(q+f(q*1.3)*1.6);float v=f(d*3.4+w*1.8+9.);float band=exp(-pow((d.y-.12-.25*d.x)*1.7,2.));
        vec3 c=vec3(.030,.066,.118);c=mix(c,vec3(.035,.27,.31),smoothstep(.38,.72,w)*band);c=mix(c,vec3(.80,.29,.21),smoothstep(.46,.78,v)*smoothstep(.40,.66,w)*band*.85);c+=vec3(1.,.72,.36)*pow(smoothstep(.55,.85,v*w*1.9),2.)*band*.5;
        c*=.72+.5*f(d*7.);c+=(h(d*911.)-.5)*.012;gl_FragColor=vec4(c,1.);}` });
    sc.add(new T.Mesh(new T.PlaneGeometry(2, 2), m)); Gl.r.setRenderTarget(rt); Gl.r.render(sc, cam); Gl.r.setRenderTarget(null); m.dispose(); skyTex = rt.texture;
  }
  Gl.sky = scene => {
    if (!skyTex) bake();
    const s = new T.Mesh(new T.SphereGeometry(90, 32, 20), new T.MeshBasicMaterial({ map: skyTex, side: T.BackSide, depthWrite: false, toneMapped: false })); scene.add(s);
    const n = 900, p = new Float32Array(n * 3), c = new Float32Array(n * 3), v = new T.Vector3(), k = new T.Color(); for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(80).toArray(p, i * 3); k.set(['#ffffff', '#ffe9c2', '#bfe4ff'][i % 3]).multiplyScalar(0.35 + Math.random() * 0.65).toArray(c, i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
    const st = new T.Points(g, new T.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true })); scene.add(st); return { rotate(a) { s.rotation.y = st.rotation.y = a; } };
  };
  Gl.lights = (scene, shadow) => {
    scene.add(new T.HemisphereLight('#bfe3f2', '#5b3a3a', 1.5)); const d = new T.DirectionalLight('#fff1d6', 2.6); d.position.set(9, 16, 12); scene.add(d); const r = new T.DirectionalLight('#ff8a63', 1.1); r.position.set(-12, 3, -9); scene.add(r);
    if (shadow) { d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -12, right: 12, top: 14, bottom: -10, near: 1, far: 50 }); d.shadow.bias = -0.0006; d.shadow.normalBias = 0.03; }
    return d;
  };
  window.Gl = Gl;
})();
