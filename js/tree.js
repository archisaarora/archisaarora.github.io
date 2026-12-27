/* The hero: a cherry tree drawn from a seeded random recipe (so it is the same
   tree on every visit), and the petals that fall from it and drift across the site.
   The petals blow toward wherever the pointer is, and now and then a small bird crosses the tree. */
(function () {
  const { clamp, reduced } = Site;
  const NS = "http://www.w3.org/2000/svg";
  const PINKS = ["#F6B3C4", "#EE8FAB", "#E8668D", "#FAD3DC", "#F29DB5", "#FBE9E4"];

  window.Tree = function initTree(mount) {
    const rand = Site.rng(31);
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 600 640");
    svg.setAttribute("preserveAspectRatio", "xMaxYMid meet");
    svg.setAttribute("aria-hidden", "true");
    // Branch tips double as starting points for the drifting petals.
    const tips = [
      [65,319,32], [127,306,53], [167,251,38], [211,312,28],
      [224,176,34], [290,201,52], [320,116,38], [379,156,27],
      [405,266,52], [469,221,35], [525,114,54], [577,65,27],
      [225,466,40], [294,427,54], [350,470,30], [410,393,41],
      [525,345,55], [568,267,27], [137,518,26]
    ];
    function bloom([x, y, size]) {
      const petals = Array.from({length: 5}, (_, i) =>
        `<path transform="rotate(${72*i + rand()*10}) scale(1 ${.82+rand()*.24})"
          opacity="${.6+rand()*.4}" fill="url(#wash)" stroke="#c25c64" stroke-width=".45"
          d="M0 3C-13-5 -39-41 -13-49Q-6-52 0-44Q10-56 20-44C34-28 9-3 0 3Z"/>`);
      const stamens = Array.from({length: 14}, () => {
        const end = 6 + rand()*13;
        return `<g transform="rotate(${360*rand()})"><path d="M0 0Q3 -6 0 -${end}" fill="none" stroke="#63252c"/><ellipse cy="-${end}" rx="1.2" ry="1.9" fill="#572326"/></g>`;
      });
      return `<g transform="translate(${x} ${y}) rotate(${rand()*360}) scale(${size/50} ${size/58})" opacity="${.66+rand()*.34}">${petals.join("")}${stamens.join("")}</g>`;
    }
    svg.innerHTML = `
      <defs>
        <radialGradient id="wash" cy="95%" r="97%">
          <stop stop-color="#94263f"/><stop offset=".32" stop-color="#de6276"/>
          <stop offset=".85" stop-color="#f7c6bf"/><stop offset="1" stop-color="#e98e95"/>
        </radialGradient>
        <filter id="ink"><feTurbulence baseFrequency=".09" numOctaves="3" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <g filter="url(#ink)">
        <g fill="#634335">
          <path d="M750 474Q598 390 515 372L410 305L265 269L120 310L267 261L401 290L345 213L319 115L356 210L422 293L510 354L574 267L523 359Q662 397 750 444Z"/>
          <path d="M551 375L415 375L298 421L135 517L298 430L419 384L551 387ZM418 300L491 186L584 53L486 209Z"/>
        </g>
        <path fill="none" stroke="#755444" stroke-width="3" d="M65 319L200 286L109 210M204 289L288 207L215 174M346 201L382 149L376 82M481 209L468 135M317 421L352 476M283 435L213 430L166 393M525 351L598 325M415 379L360 329"/>
        ${tips.map(bloom).join("")}
        ${[[109,210,-39],[376,82,18],[468,135,-20],[166,393,-49],[360,329,-62],[598,325,55]].map(([x,y,a]) =>
          `<g transform="translate(${x} ${y}) rotate(${a})"><path fill="url(#wash)" d="M0 3Q-25-27 0-37Q21-29 0 3"/><path fill="#85734a" d="M0 6L-11-13L0-6L9-17Z"/></g>`).join("")}
      </g>`;
    mount.append(svg);

    return {
      /* Branch tips in screen pixels, for spawning petals. */
      tips() {
        const r = svg.getBoundingClientRect(), s = Math.min(r.width / 600, r.height / 640);
        const ox = r.left + (r.width - 600 * s), oy = r.top + (r.height - 640 * s) / 2;
        return { onScreen: r.bottom > 80 && r.top < window.innerHeight, points: tips.map(([x, y]) => [ox + x * s, oy + y * s]) };
      },
      rect() { return svg.getBoundingClientRect(); },
      el: svg
    };
  };

  /* Petals on a fixed see-through layer over the whole site. While the tree is on
     screen they fall from its branches; further down the page they drift in from the top.
     The wind blows from the tree toward the pointer, so the whole flurry bends the way the mouse goes. */
  window.Petals = function initPetals(canvas, tree) {
    if (reduced) { canvas.remove(); return; }
    const { fit } = Site, rand = Site.rng(7);
    const count = window.innerWidth < 700 ? 4 : 8;
    const mouse = { x: 0, y: 0, on: false }, wind = { x: 0, y: 0 };
    let lastY = window.scrollY, lastT = 0;

    function spawn(p) {
      const t = tree.tips();
      if (t.onScreen) { const pt = t.points[Math.floor(rand() * t.points.length)]; p.x = pt[0] + (rand() - 0.5) * 60; p.y = pt[1] + (rand() - 0.5) * 40; }
      else { p.x = rand() * window.innerWidth; p.y = -20; }
      p.r = 5 + rand() * 8; p.a = rand() * 6.28; p.va = (rand() - 0.5) * 2; p.fall = 26 + rand() * 38; p.sway = rand() * 6.28;
      p.vx = 0; p.vy = p.fall; p.o = 0.32 + rand() * 0.38; p.c = PINKS[Math.floor(rand() * 5)]; p.light = 0.6 + rand() * 0.8;   /* lighter petals follow the wind more */
      return p;
    }
    const petals = Array.from({ length: count }, () => { const p = spawn({}); p.y += rand() * window.innerHeight * 0.8; return p; });

    window.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });

    /* ---- the bird: a small dark silhouette that crosses in front of the tree every so often ---- */
    let bird = null, nextBird = 5 + rand() * 6;
    function launchBird() {
      const r = tree.rect(), dir = rand() < 0.5 ? 1 : -1;
      bird = { x: dir > 0 ? r.left - 60 : r.right + 60, end: dir > 0 ? r.right + 80 : r.left - 80, y: r.top + r.height * (0.12 + rand() * 0.3), dir, speed: 70 + rand() * 35, t: 0, bob: 10 + rand() * 12, climb: (rand() - 0.6) * 14 };
    }
    function drawBird(ctx, dt) {
      const b = bird; b.t += dt; b.x += b.dir * b.speed * dt;
      const glide = Math.sin(b.t * 0.9) > 0.55;                                  /* a few beats, then a short glide */
      const flap = glide ? 0.25 : Math.sin(b.t * 13), y = b.y + Math.sin(b.t * 1.7) * b.bob + b.climb * b.t - flap * 1.5;
      ctx.save(); ctx.translate(b.x, y); ctx.scale(b.dir, 1); ctx.fillStyle = "#14020A"; ctx.strokeStyle = "#14020A"; ctx.lineCap = "round";
      ctx.beginPath(); ctx.ellipse(0, 0, 6.5, 2.6, -0.12, 0, 6.3); ctx.fill();                   /* body */
      ctx.beginPath(); ctx.arc(6.2, -1.6, 2.1, 0, 6.3); ctx.fill();                              /* head */
      ctx.beginPath(); ctx.moveTo(8, -1.7); ctx.lineTo(10.6, -1.1); ctx.lineTo(8, -0.8); ctx.fill();   /* beak */
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-11.5, -1.6); ctx.lineTo(-11, 1.4); ctx.fill();   /* tail */
      ctx.beginPath(); ctx.moveTo(-1.5, -0.5); ctx.quadraticCurveTo(-1, -6 - flap * 5, -6.5, -9 * flap - 1); ctx.quadraticCurveTo(0.5, -3 * flap - 1, 3, -0.5); ctx.fill();   /* wing */
      ctx.restore();
      if ((b.dir > 0 && b.x > b.end) || (b.dir < 0 && b.x < b.end)) { bird = null; nextBird = 11 + rand() * 12; }
    }

    function draw(t) {
      requestAnimationFrame(draw);
      const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t;
      const { ctx, w, h } = fit(canvas);
      ctx.clearRect(0, 0, w, h);
      if (document.body.classList.contains("on-resume")) return;
      const dy = window.scrollY - lastY; lastY = window.scrollY;
      const nearTree = tree.tips().onScreen, fade = nearTree ? 1 : 0;         /* quieter once you are reading the page */
      /* One wind for every petal: it points from the tree (or the middle of the screen) to the pointer,
         stronger the further away the pointer is, and it turns smoothly rather than snapping. */
      let tx = 0, ty = 0;
      if (mouse.on) {
        const r = tree.rect(), ox = nearTree ? r.left + r.width / 2 : w / 2, oy = nearTree ? r.top + r.height * 0.4 : h / 2;
        const dx = mouse.x - ox, dyy = mouse.y - oy, dist = Math.hypot(dx, dyy) || 1, power = 85 * Math.min(1, dist / 420);
        tx = (dx / dist) * power; ty = (dyy / dist) * power * 0.55;
      }
      wind.x += (tx - wind.x) * Math.min(1, dt * 2.2); wind.y += (ty - wind.y) * Math.min(1, dt * 2.2);
      for (const p of petals) {
        p.sway += dt * 1.6;
        const aimX = Math.sin(p.sway) * 20 + wind.x * p.light, aimY = Math.max(8, p.fall + wind.y * p.light);   /* always still falling a little */
        p.vx += (aimX - p.vx) * Math.min(1, dt * 1.8); p.vy += (aimY - p.vy) * Math.min(1, dt * 1.8);
        p.x += p.vx * dt; p.y += p.vy * dt - dy * 0.12; p.a += (p.va + p.vx * 0.012) * dt;
        if (p.y > h + 24 || p.y < -60 || p.x < -40 || p.x > w + 40) spawn(p);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(1, 0.5 + 0.5 * Math.cos(p.a * 1.7));
        ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.8, 0, p.r); ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.8, -p.r, -p.r * 0.6, 0, -p.r);
        ctx.globalAlpha = p.o * fade; ctx.fillStyle = p.c; ctx.fill(); ctx.restore();
      }
      if (bird) drawBird(ctx, dt);
      else if (nearTree && (nextBird -= dt) <= 0) launchBird();
    }
    requestAnimationFrame(draw);
  };
})();
