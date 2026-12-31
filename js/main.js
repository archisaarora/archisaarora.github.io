/* Renders the page from js/data.js: hero, project deck, path timeline, skills,
   resume tab, and the scroll-linked motion. */
(function () {
  const { h, reduced } = Site;
  const D = window.PORTFOLIO;
  const $ = (id) => document.getElementById(id);
  const PETAL = "M0-2 C-5-4 -6-9 -2.5-11 L0-9.6 L2.5-11 C6-9 5-4 0-2Z";
  const flowerSvg = () => '<svg viewBox="-12 -12 24 24"><g>' + [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a})" d="${PETAL}"/>`).join("") + "</g></svg>";
  const mark = () => h("span.mark", { "aria-hidden": "true", html: flowerSvg() });

  /* ---------- Hero: name, one line, a few facts, the tree ---------- */
  const H = D.hero;
  $("hero-tag").textContent = H.tagline;
  $("hero-links").append(
    h("a", { href:D.profile.resumePdf, download:"Archisa_Arora_Resume.pdf", text:"Download résumé" }),
    h("a", { href: D.profile.github, text: "GitHub", target: "_blank", rel: "noopener" }),
    h("a", { href: D.profile.linkedin, text: "LinkedIn", target: "_blank", rel: "noopener" }),
    h("a", { href: "mailto:" + D.profile.email, text: "Email" }));

  let activeHighlight = 0;
  const note = h("div.hl-note", { id:"highlight-note", "aria-live":"polite", "aria-atomic":"true" });
  const highlights = H.highlights.map((item, i) => h("button.hl", {
    type:"button", "aria-label":item.big + " " + item.small, "aria-controls":note.id, onclick:() => selectHighlight(i)
  }, h("b", { text:item.big }), h("span.hl-vine", {"aria-hidden":"true"}), mark(), h("span", { text:item.small })));

  function selectHighlight(index) {
    if (highlights[index].getAttribute("aria-pressed") === "true") return;
    highlights.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    activeHighlight = index;
    const item = H.highlights[index];
    note.replaceChildren(h("div", null, h("p", {text:item.note}),
      h("a", { href:item.href, text:item.link })));
  }
  $("highlights").append(...highlights, note);
  selectHighlight(0);

  if (!reduced) {
    const grid = $("highlights");
    const toggle = h("button.hl-toggle", {
      type:"button", "aria-controls":grid.id, "aria-label":"Pause slideshow", title:"Pause slideshow",
      html:'<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M4 2h3v12H4zm5 0h3v12H9z"/></svg>'
    });
    document.querySelector(".hl-hint").append(" ", toggle);

    // The painted arc is also the clock, so pausing never loses elapsed time.
    const ring = h("span.hl-ring", { "aria-hidden":"true", html:`
      <svg viewBox="0 0 44 44" fill="none">
        <defs>
          <filter id="wet-edge" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence baseFrequency=".24" numOctaves="3" seed="8" result="grain"/>
            <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.5"/>
          </filter>
        </defs>
        <circle cx="22" cy="22" r="17" stroke="#bc5666" opacity=".22"/>
        <g transform="rotate(-90 22 22)" stroke-dasharray="100 100" stroke-linecap="round" filter="url(#wet-edge)">
          <circle cx="22" cy="22" r="17" pathLength="100" stroke="#de8589" stroke-width="4" opacity=".5"/>
          <circle cx="22" cy="22.4" r="16.7" pathLength="100" stroke="#ab3a53" stroke-width="1.8"/>
        </g>
      </svg>` });
    let paused = false, inView = false, reading = false, clock;

    function scheduleHighlight() {
      const active = highlights[activeHighlight];
      if (ring.parentNode !== active) {
        clock?.cancel();
        active.querySelector(".mark").before(ring);
        clock = ring.querySelector("g").animate(
          [{strokeDashoffset:"100"}, {strokeDashoffset:"0"}], {duration:5000, fill:"both"}
        );
        clock.onfinish = () => {
          selectHighlight((activeHighlight + 1) % highlights.length);
          scheduleHighlight();
        };
      }
      const play = inView && !paused && !reading && !document.hidden && !grid.querySelector(":focus-visible");
      note.setAttribute("aria-live", play ? "off" : "polite");
      if (play) clock.play();
      else clock.pause();
    }

    toggle.addEventListener("click", () => {
      paused = !paused;
      toggle.title = paused ? "Play slideshow" : "Pause slideshow";
      toggle.setAttribute("aria-label", toggle.title);
      toggle.querySelector("path").setAttribute("d", paused ? "M4 2v12l10-6z" : "M4 2h3v12H4zm5 0h3v12H9z");
      scheduleHighlight();
    });
    grid.addEventListener("focusin", scheduleHighlight);
    grid.addEventListener("focusout", () => queueMicrotask(scheduleHighlight));
    grid.addEventListener("click", scheduleHighlight);
    note.addEventListener("pointerover", e => {
      if (e.pointerType === "mouse" && e.target.closest("a")) { reading = true; scheduleHighlight(); }
    });
    note.addEventListener("pointerout", () => { reading = false; scheduleHighlight(); });
    document.addEventListener("visibilitychange", scheduleHighlight);

    // Share the flower stagger and keep the accessible labels at their final values.
    const counters = highlights.map((button, i) => {
      const label = H.highlights[i].big;
      const delay = i * 240;
      button.style.setProperty("--delay", delay + "ms");
      return { el:button.querySelector("b"), label, delay, target:Number(label.match(/\d+/)[0]) };
    });
    let frame;
    const bloom = new IntersectionObserver(([entry]) => {
      const visible = entry.intersectionRatio >= .25;
      inView = visible;
      scheduleHighlight();
      grid.classList.toggle("blooming", visible);
      cancelAnimationFrame(frame);
      if (!visible) {
        counters.forEach(({el, label}) => el.textContent = label);
        return;
      }
      const start = performance.now();
      function count(now) {
        let pending = false;
        for (const {el, label, delay, target} of counters) {
          const t = Site.clamp((now - start - delay) / 680, 0, 1);
          const value = Math.floor(target * (1 - (1 - t) ** 2));
          const text = t === 1 ? label : String(value);
          if (el.textContent !== text) el.textContent = text;
          if (t < 1) pending = true;
        }
        if (pending) frame = requestAnimationFrame(count);
      }
      count(start);
    }, {threshold:.25});
    bloom.observe($("highlights"));
  }

  for (const {group, items} of D.skills) {
    $("skill-grid").append(h("div.skill-box", null, h("h3", {text:group}),
      h("p", {text:items.join(", ")})));
  }

  /* ---------- Project deck ---------- */
  const tabsEl = $("deck-tabs"), stage = $("deck-stage");
  let current = -1;
  function demoFrame(p) {
    const demoStage = h("div.demo-stage");
    const frame = h("div.demo", null,
      h("div.demo-bar", null, h("span.demo-dot"), h("span", {text:p.demoLabel || "Running in your browser"})),
      demoStage, p.demoNote && h("p.demo-note", {text:p.demoNote}));
    return {frame, demoStage};
  }

  function artwork(p) {
    const art = h("span.art", {"aria-hidden":"true"});
    if (Site.projectArt) return Site.projectArt(art, p.id);
    // Older cached core.js only supported the original sprite order.
    const index = D.projects.indexOf(p);
    if (index < 5) art.style.backgroundPosition = index * 25 + "% center";
    else art.style.background = "url(assets/" + p.id + ".svg) center/contain no-repeat";
    return art;
  }
  // Pre-carousel data files have projects but no featured list.

  function playClip(player) {
    player.muted = true;
    // Native controls remain available if the browser blocks autoplay.
    player.play().catch(() => {});
  }

  function mechanismNotes(player) {
    // Half-second samples from gears.mp4 in 135 × 240 video coordinates.
    // Each row tracks the linkage, upper pinion and lower pinion respectively.
    const track = [
      [51,20,36,62,52,139], [70,32,59,73,69,149], [79,32,66,73,76,151],
      [82,33,67,74,77,152], [80,34,66,74,76,153], [82,37,65,76,73,155],
      [81,38,64,77,73,155], [64,37,50,79,66,162], [60,38,40,83,59,166],
      [62,51,46,98,65,176], [82,60,62,99,73,177], [107,70,86,108,89,185],
      [100,73,81,110,87,187], [90,75,78,111,91,190], [91,77,75,113,85,189],
      [89,75,70,111,81,188], [78,70,59,109,65,183], [53,63,40,102,57,180],
      [47,53,32,94,54,174], [55,53,36,93,55,173], [51,53,34,93,56,172],
      [52,53,35,93,60,172], [56,54,37,94,60,172], [59,53,43,93,59,171],
      [64,48,52,89,64,170], [68,46,58,82,69,165]
    ];
    const notes = h("div.mechanism-notes", {"aria-hidden":"true"});
    const labels = [[226,42,"Four-bar","linkage"],[74,87,"Upper","pinion"],[226,158,"Lower","pinion"]];
    notes.innerHTML = `<svg viewBox="0 0 300 240">${labels.map(([x,y,a,b]) =>
      `<g><text x="${x}" y="${y-4}" text-anchor="${x<150?'end':'start'}">${a}<tspan x="${x}" dy="13">${b}</tspan></text>
       <path/><circle r="2.7"/></g>`).join("")}</svg>`;
    const groups = [...notes.querySelectorAll("g")];
    function draw(time) {
      const t = Math.min(time * 2, track.length - 1);
      const i = Math.floor(t);
      const point = track[i].map((v,k) => v + ((track[i+1] || track[i])[k] - v) * (t-i));
      // A hand briefly obscures the linkage during the test.
      groups[0].style.opacity = time > 5.25 && time < 6.85 ? 0 : 1;
      groups.forEach((g,k) => {
        const [x,y] = labels[k], dx = point[2*k] + 82.5, dy = point[2*k+1];
        const edge = x < 150 ? 91 : 209;
        g.querySelector("path").setAttribute("d", `M${x},${y+14} H${edge} L${dx},${dy}`);
        g.querySelector("circle").setAttribute("transform", `translate(${dx} ${dy})`);
      });
    }
    let frame;
    function follow() {
      cancelAnimationFrame(frame);
      if (notes.hidden) return;
      draw(player.currentTime);
      if (!player.paused) frame = requestAnimationFrame(follow);
    }
    player.addEventListener("playing", follow);
    player.addEventListener("seeked", () => draw(player.currentTime));
    player.addEventListener("loadedmetadata", () => draw(0));
    draw(0);
    return notes;
  }

  function projectMedia(p) {
    if (p.videos) {
      const player = h("video", {controls:true, playsinline:true, preload:"none"});
      const notes = mechanismNotes(player);
      const stage = h("div.video-stage", null, player, notes);
      const caption = h("span");
      let currentClip = 0;
      const link = h("a.text-link", {text:"Open video ↗", target:"_blank", rel:"noopener"});
      const choices = p.videos.map(({label}, i) =>
        h("button", {type:"button", text:label, onclick:() => choose(i)}));
      function choose(i) {
        const {label, src, caption:description} = p.videos[i];
        if (player.getAttribute("src") === src) return;
        currentClip = i;
        const active = player.isConnected;
        player.pause();
        notes.hidden = !p.videos[i].mechanism;
        player.poster = src.replace(".mp4", ".jpg");
        player.src = link.href = src;
        player.setAttribute("aria-label", p.name + " · " + label);
        caption.textContent = description;
        if (active) playClip(player);
        choices.forEach((button, k) => button.setAttribute("aria-pressed", String(i === k)));
      }
      player.addEventListener("ended", async () => {
        const next = (currentClip + 1) % p.videos.length;
        if (!reduced) {
          await stage.animate([{opacity:1}, {opacity:0}], 180).finished;
        }
        // A manual selection, replay or project change takes precedence.
        if (!player.ended || player.closest("[hidden]")) return;
        choose(next);
        if (!reduced) {
          stage.animate([{opacity:0}, {opacity:1}], 260);
          caption.parentElement.animate([{opacity:0}, {opacity:1}], 260);
        }
      });
      choose(0);
      return h("figure.project-media", null, h("div.media-options", null, choices), stage,
        h("figcaption", null, caption, " ", link));
    }
    if (!p.screenshots) return null;
    const full = h("a.tool-preview", {target:"_blank", rel:"noopener"});
    let current = 0, paused = reduced, visible = false, timer, request = 0;
    const toggle = h("button.tool-play", {type:"button", onclick:() => setPaused(!paused),
      html:'<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path/></svg>'});
    const buttons = p.screenshots.map(([, label], i) =>
      h("button", {type:"button", text:label, onclick:() => {
        setPaused(true);
        select(i);
      }}));

    function schedule() {
      clearTimeout(timer);
      if (visible && !paused && !document.hidden) {
        timer = setTimeout(() => select((current + 1) % buttons.length), 4000);
      }
    }
    function setPaused(value) {
      paused = value;
      if (paused) request++;
      toggle.title = paused ? "Play tool slideshow" : "Pause tool slideshow";
      toggle.setAttribute("aria-label", toggle.title);
      toggle.querySelector("path").setAttribute("d", paused ? "M4 2v12l10-6z" : "M4 2h3v12H4zm5 0h3v12H9z");
      schedule();
    }
    async function select(i) {
      const ticket = ++request;
      const [file, , alt] = p.screenshots[i];
      const next = h("img", {src:"assets/tools/" + file + ".png", alt});
      const previous = full.lastElementChild;
      if (previous) {
        // Keep the current screenshot visible until its replacement is ready.
        try { await next.decode(); }
        catch { if (ticket === request) schedule(); return; }
        if (ticket !== request) return;
        previous.setAttribute("aria-hidden", "true");
      }
      current = i;
      full.href = next.src;
      full.append(next);
      buttons.forEach((button, k) => button.setAttribute("aria-pressed", String(i === k)));
      if (previous) {
        if (reduced) previous.remove();
        else next.animate([{opacity:0}, {opacity:1}], 350).onfinish = () => previous.remove();
      }
      schedule();
    }
    full.addEventListener("click", () => setPaused(true));
    document.addEventListener("visibilitychange", schedule);
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .25;
      schedule();
    }, {threshold:.25}).observe(full);
    select(0);
    setPaused(paused);
    return h("figure.project-media", null, h("div.tool-stage", null, full, toggle),
      h("figcaption.media-options", null, buttons));
  }

  const featured = D.featured
    ? D.featured.map(id => D.projects.find(p => p.id === id)).filter(Boolean)
    : D.projects.slice(0, 5);
  const workNav = $("work-nav"), toggle = $("build-toggle"), index = $("build-index");
  const buildUrl = p => "build.html?project=" + p.id;
  const buildLink = p => h("a.build-link", {href:buildUrl(p), "aria-label":"Inside the build for " + p.name + " — architecture, files and engineering decisions"},
    h("span", null, mark(), "Inside the build →"));
  for (const p of [...featured, ...D.projects.filter(p => !featured.includes(p))]) {
    index.append(h("a", {href:buildUrl(p)}, p.name, h("small", {text:p.tag})));
  }
  function setIndex(open) {
    index.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.addEventListener("click", () => setIndex(index.hidden));
  document.addEventListener("click", e => {
    if (!workNav.contains(e.target) || e.target.closest("a")) setIndex(false);
  });
  workNav.addEventListener("focusout", e => {
    if (e.relatedTarget && !workNav.contains(e.relatedTarget)) setIndex(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !index.hidden) { setIndex(false); toggle.focus(); }
  });

  const sheets = featured.map((p, i) => {
    const {frame, demoStage} = p.demo ? demoFrame(p) : {frame: projectMedia(p)};
    const el = h("article.sheet" + (p.wide || !frame ? ".wide" : ""), { id: "sheet-" + p.id, role: "tabpanel", "aria-labelledby": "tab-" + p.id, hidden: true },
      h("div.sheet-text", null,
        h("div.sheet-lead", null,
          h("p.status", null, mark(), p.status),
          h("h3", { text: p.name }),
          h("p.sheet-hook", { text: p.hook || p.summary })),
        h("div.sheet-meta", null, buildLink(p),
          p.links.length ? h("a.text-link", {href:p.links[0].href, text:p.links[0].text, target:"_blank", rel:"noopener"}) : null)),
      frame ? h("div.sheet-demo", null, frame) : null);
    stage.append(el);
    const tab = h("button.deck-tab", { type: "button", role: "tab", id: "tab-" + p.id, "aria-controls": "sheet-" + p.id, "aria-selected": "false", tabindex: "-1", onclick: () => show(i, true) },
      artwork(p), h("span.deck-tag", { text: p.tag }), h("span.deck-name", { text: p.name }));
    tabsEl.append(tab);
    return { p, el, tab, frame, demoStage, api: null };
  });
  function startDemo(s) {
    if (!s.demoStage) return;
    if (!s.api) {
      const mount = Site.getDemo(s.p.demo);
      try { s.api = mount ? mount(s.demoStage) : {}; }
      catch (err) { console.error(err); s.demoStage.append(h("p.demo-fail", { text: "This demo could not start in your browser." })); s.api = {}; }
    }
    s.api.start && s.api.start();
  }
  const stopDemo = (s) => s.api && s.api.stop && s.api.stop();
  D.projects.filter(p => !featured.includes(p)).forEach(p => {
    $("more-builds").append(h("a.more-project", {id:"p-" + p.id, href:buildUrl(p)}, artwork(p),
      h("div", null, h("h4", {text:p.name}), h("p", {text:p.hook})),
      h("span", {text:"Inside the build →"})));
  });
  let deckVisible = false;

  function show(i, user) {
    i = ((i % sheets.length) + sheets.length) % sheets.length;
    if (i === current) return rotateDeck();
    const prev = sheets[current], next = sheets[i], dir = current < 0 ? 0 : ((i - current + sheets.length) % sheets.length <= sheets.length / 2 ? 1 : -1);
    current = i;
    sheets.forEach((s, k) => { s.tab.setAttribute("aria-selected", String(k === i)); s.tab.tabIndex = k === i ? 0 : -1; });
    if (prev) { prev.el.querySelector("video")?.pause(); stopDemo(prev); prev.el.hidden = true; prev.el.classList.remove("enter-fwd", "enter-back"); }
    next.el.hidden = false;
    const clip = next.el.querySelector("video");
    if (clip) { clip.currentTime = 0; playClip(clip); }
    if (dir && !reduced) { void next.el.offsetWidth; next.el.classList.add(dir > 0 ? "enter-fwd" : "enter-back"); }
    if (deckVisible) startDemo(next);
    rotateDeck();
    const n = sheets.length, a = sheets[(i - 1 + n) % n].p.name, b = sheets[(i + 1) % n].p.name;
    $("deck-prev").textContent = "Back to " + a; $("deck-next").textContent = "Next: " + b;
    $("deck-count").textContent = (i + 1) + " of " + n;
    if (user) { if (tabsEl.getBoundingClientRect().top < 60) tabsEl.scrollIntoView({behavior: reduced ? "instant" : "smooth"}); onScroll(); }
  }
  // Position is measured in projects. Wrap at the faded edges, never across the center.
  const count = sheets.length;
  const wrap = x => x - count * Math.round(x / count);
  let position = 0, animation = 0, pointer = null, dragged = false;
  function renderDeck(value) {
    position = value;
    sheets.forEach(({tab}, index) => {
      const distance = wrap(index - value);
      const edge = Math.abs(distance);
      tab.style.setProperty("--step", distance);
      tab.style.opacity = Site.clamp((count / 2 - edge) * 2);
      tab.style.zIndex = Math.round((count - edge) * 100);
    });
  }

  function rotateDeck() {
    clearWheel();
    cancelAnimationFrame(animation);
    const start = position, delta = wrap(current - start);
    if (reduced || Math.abs(delta) < .001) return renderDeck(current);
    const begin = performance.now(), duration = 270 + 90 * Math.abs(delta);
    function snap(now) {
      const t = Site.clamp((now - begin) / duration);
      renderDeck(start + delta * (1 - (1-t) ** 3));
      if (t < 1) animation = requestAnimationFrame(snap);
      else renderDeck(current);
    }
    animation = requestAnimationFrame(snap);
  }

  // macOS sends momentum as a tail of wheel events. Follow those deltas
  // directly, then snap once after the gesture (including inertia) ends.
  let wheelTimer = 0;
  function clearWheel() {
    clearTimeout(wheelTimer);
    wheelTimer = 0;
  }
  tabsEl.addEventListener("wheel", e => {
    if (pointer || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const horizontal = Math.abs(e.deltaX);
    if (!horizontal || horizontal <= Math.abs(e.deltaY) * 1.35) return;
    if (e.cancelable) e.preventDefault();
    cancelAnimationFrame(animation);
    const width = sheets[0].tab.offsetWidth;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? width : 1;
    renderDeck(position + e.deltaX * unit / width);
    clearWheel();
    wheelTimer = setTimeout(() => {
      show(Math.round(position));
      if (tabsEl.contains(document.activeElement)) sheets[current].tab.focus({preventScroll:true});
    }, 105);
  }, {passive:false});

  tabsEl.addEventListener("pointerdown", e => {
    if (pointer || !e.isPrimary || e.button !== 0) return;
    if (wheelTimer) rotateDeck();
    dragged = false;
    pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, last:e.clientX,
      time:e.timeStamp, speed:0, width:sheets[0].tab.offsetWidth};
  });
  tabsEl.addEventListener("pointermove", e => {
    const p = pointer;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (!dragged) {
      if (Math.hypot(dx,dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) { pointer = null; return; }
      dragged = true;
      tabsEl.setPointerCapture(p.id);
      tabsEl.classList.add("dragging");
      cancelAnimationFrame(animation);
      p.origin = position;
    }
    const dt = Math.max(1, e.timeStamp - p.time);
    const speed = (p.last - e.clientX) / p.width / dt;
    p.speed += (speed - p.speed) * (1 - Math.exp(-dt/40));
    p.last = e.clientX;
    p.time = e.timeStamp;
    renderDeck(p.origin - dx / p.width);
  });
  function release(e) {
    const p = pointer;
    if (!p || e.pointerId !== p.id) return;
    pointer = null;
    if (!dragged) return;
    tabsEl.classList.remove("dragging");
    const coast = reduced ? 0 : Math.max(-1.4,Math.min(1.4,p.speed*145*Math.exp((p.time-e.timeStamp)/70)));
    const target = e.type === "pointerup" ? Math.round(position + coast) : current;
    show(target);
    if (tabsEl.contains(document.activeElement)) sheets[current].tab.focus({preventScroll:true});
  }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  tabsEl.addEventListener("lostpointercapture", e => {
    // Touch capture transfers from the illustration to the strip on the first drag.
    if (e.target === tabsEl) release(e);
  });
  tabsEl.addEventListener("click", e => {
    if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  $("deck-prev").addEventListener("click", () => show(current - 1, true));
  $("deck-next").addEventListener("click", () => show(current + 1, true));
  tabsEl.addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault(); show(current + step, true); sheets[current].tab.focus({preventScroll:true});
  });
  new IntersectionObserver(([e]) => {
    deckVisible = e.isIntersecting;
    if (current < 0) return;
    deckVisible ? startDemo(sheets[current]) : stopDemo(sheets[current]);
  }, { rootMargin: "200px 0px" }).observe(stage);
  show(0);

  // Keep every role and degree visible, with details available independently.
  for (const [kind, title] of [["school", "Education"], ["work", "Work Experience"]]) {
    const group = h("section.records", null, h("h3", null, h("span", {text:title}), mark()));
    D.experience.filter(x => x.kind === kind).forEach((x, i) => {
      const [highlight, ...details] = x.points;
      const id = `record-${kind}-${i}`;
      const panel = h("div.record-panel", {id, inert:true},
        h("div", null, h("ul.built", null, details.map(text => h("li", {text})))));
      const toggle = h("button.record-summary", {
        type:"button", "aria-controls":id, "aria-expanded":"false",
        onclick() {
          const open = toggle.getAttribute("aria-expanded") !== "true";
          toggle.setAttribute("aria-expanded", String(open));
          panel.inert = !open;
        }
      }, x.when && h("small", {text:x.when}), h("strong", {text:x.org}),
        h("span", {text:x.role}), h("span.record-result", {text:highlight}),
        h("span.record-toggle", null, mark(),
          h("span.more", {text:x.moreLabel || "See what else I did"}),
          h("span.less", {text:"Show less"})));
      const record = h("div.record", null, toggle, panel);
      if (x.spotlight) record.append(h("a.record-spotlight", {
        href:x.spotlight, target:"_blank", rel:"noopener noreferrer"
      }, mark(), h("span", {text:"Read my Smarttwigs spotlight on LinkedIn"})));
      group.append(record);
    });
    $("path-groups").append(group);
  }

  /* ---------- Contact ---------- */
  const out = (href, text) => h("a.text-link", { href, text, target: "_blank", rel: "noopener" });
  $("foot-links").append(
    h("a.text-link", { href: "mailto:" + D.profile.email, text: D.profile.email }),
    out(D.profile.github, "GitHub"), out(D.profile.linkedin, "LinkedIn"),
    h("a.text-link", { href: "#resume", text: "Resume" }));

  /* ---------- Resume tab ---------- */
  const R = D.resume;
  const rsec = (title, ...kids) => h("section.r-sec", { id: "resume-" + title.toLowerCase().split(" ")[0] }, h("h2", { text: title }), ...kids);
  const rrow = (title, sub, when, body) => h("div.r-row", null,
    h("div.r-head", null, h("h3", null, title, sub ? h("span.r-sub", { text: sub }) : null), when ? h("span.r-when", { text: when }) : null), body);
  const points = (list) => h("ul.built", null, list.map((t) => h("li", { text: t })));
  $("resume-body").append(
    h("header.r-top", null,
      h("h1", { text: D.profile.name }),
      h("p.r-contact", null,
        h("a", { href: "mailto:" + D.profile.email, text: D.profile.email }),
        h("a", { href: D.profile.linkedin, text: "linkedin.com/in/archisaarora", target: "_blank", rel: "noopener" }),
        h("a", { href: D.profile.github, text: "github.com/archisaarora", target: "_blank", rel: "noopener" })),
      h("a.button", { href: D.profile.resumePdf, target: "_blank", rel: "noopener", text: "Open the PDF" }),
      h("a.button", { href:D.profile.resumePdf, download:"Archisa_Arora_Resume.pdf", text:"Download PDF" })),
    rsec("Education", ...R.education.map((e) => rrow(e.title, e.org, e.when, h("p", { text: e.detail })))),
    rsec("Professional experience", ...D.experience.filter((x) => x.kind === "work").map((x) => rrow(x.org, x.role, x.dates, points(x.points)))),
    rsec("Projects", ...D.projects.filter((p) => p.resume).map((p) => rrow(p.resumeName || p.name, p.resumeStack || p.stack.map((t) => Array.isArray(t) ? t[0] : t).join(" | "), "", points(p.resumePoints || p.built)))),
    rsec("Leadership", ...R.leadership.map((l) => rrow(l.title, "", l.when, h("p", { text: l.detail })))),
    rsec("Awards and certifications", h("ul.r-awards", null, R.awards.map(([a, b]) => h("li", null, h("strong", { text: a }), " ", b)))),
    rsec("Skills", h("dl.r-skills", null, D.skills.flatMap((g) => [h("dt", { text: g.group }), h("dd", { text: g.items.join(", ") })]))));

  /* ---------- Routing: #resume is its own view, #p-<id> opens a project, anything else is a section ---------- */
  const home = $("view-home"), resume = $("view-resume");
  function route() {
    let name = location.hash.replace("#", "");
    const onResume = name === "resume" || name.startsWith("resume-");
    home.hidden = onResume; resume.hidden = !onResume;
    document.body.classList.toggle("on-resume", onResume);
    if (onResume) {
      const sec = name !== "resume" && document.getElementById(name);       /* e.g. #resume-awards jumps to that part of the resume */
      requestAnimationFrame(() => { if (sec) sec.scrollIntoView(); else window.scrollTo(0, 0); onScroll(); });
      return;
    }
    if (name.startsWith("p-")) { const i = sheets.findIndex((s) => s.p.id === name.slice(2)); if (i >= 0) { show(i); name = "work"; } }
    const target = name && name !== "top" ? document.getElementById(name) : null;
    requestAnimationFrame(() => { if (target) target.scrollIntoView({ behavior: "auto" }); else if (name === "top") window.scrollTo(0, 0); rotateDeck(); onScroll(); });
  }
  window.addEventListener("hashchange", route);

  /* ---------- Scroll-linked motion ---------- */
  const nav = $("nav");
  const sections = ["skills", "work", "path", "contact"].map((id) => ({ id, el: $(id), link: document.querySelector(`.nav nav a[href="#${id}"]`) }));
  const resumeLink = document.querySelector('.nav nav a[href="#resume"]');
  function onScroll() {
    const vh = window.innerHeight, y = window.scrollY, onResume = document.body.classList.contains("on-resume");
    const atTop = !onResume && y < 40;
    nav.classList.toggle("on-light", !atTop);
    resumeLink.toggleAttribute("aria-current", onResume);
    for (const s of sections) { const r = s.el.getBoundingClientRect(); s.link.toggleAttribute("aria-current", !onResume && r.top < vh * 0.5 && r.bottom > vh * 0.5); }
  }
  let ticking = false;
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  route();
  onScroll();
})();
