// Several overlapping washes follow the pointer at different speeds.
function liquid(surface, layer) {
  if (Site.reduced) return;
  const drops = [0.31, 0.17, 0.09].map(speed => ({speed, x:0, y:0}));
  let x, y, frame;
  function paint() {
    layer.style.maskImage = drops.map((d, i) => {
      d.x += (x - d.x) * d.speed;
      d.y += (y - d.y) * d.speed;
      return `radial-gradient(circle ${135-i*36}px at ${d.x}px ${d.y}px, black 48%, transparent 100%)`;
    }).join(",");
    frame = Math.hypot(x-drops[2].x, y-drops[2].y) > .5 ? requestAnimationFrame(paint) : 0;
  }
  function move(e) {
    const box = surface.getBoundingClientRect();
    x = (e.clientX - box.left) * surface.offsetWidth / box.width;
    y = (e.clientY - box.top) * surface.offsetHeight / box.height;
    if (!layer.style.maskImage) drops.forEach(d => Object.assign(d,{x,y}));
    if (!frame) paint();
  }
  surface.addEventListener("pointermove", move);
  surface.addEventListener("pointerdown", move);
  surface.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    layer.style.maskImage = "";
  });
}

if (!Site.reduced) {
  const branch = document.querySelector(".bough");
  liquid(branch, branch.querySelector(".ink"));
  document.addEventListener("click", e => {
    const blossom = branch.contains(e.target);
    const control = e.target.closest("button, a, summary");
    if (!blossom && !control) return;
    const box = (control || branch).getBoundingClientRect();
    const x = e.detail ? e.clientX : box.left + box.width/2;
    const y = e.detail ? e.clientY : box.top + box.height/2;
    const count = blossom ? 7 : 1;
    for (let i=0; i<count; i++) {
      const fleck = document.createElement("i");
      fleck.className = blossom ? "fragment" : "pulse";
      Object.assign(fleck.style,{left:x+"px",top:y+"px"});
      document.body.append(fleck);
      const angle = i * 2.4, r = 40 + Math.random()*110;
      const end = blossom ? `translate(${r*Math.cos(angle)}px,${r*Math.sin(angle)+60}px) rotate(${r*3}deg) scale(.2)` : "scale(5)";
      fleck.animate([{opacity:.9,transform:"none"},{opacity:0,transform:end}],
        {duration:blossom ? 1100 : 480,easing:"ease-out"}).onfinish = () => fleck.remove();
    }
    if (blossom) branch.animate([{rotate:"0deg"},{rotate:"-2deg"},{rotate:"1deg"},{rotate:"0deg"}],{duration:850,easing:"ease-out"});
  });
}

// Each petal starts on a flower and travels a different arc as the cover scrolls away.
if (!Site.reduced) {
  const hero = document.querySelector(".hero");
  const branch = hero.querySelector(".bough");
  const petals = [
    [24, 14, -8, 35], [41, 38, 10, 44], [59, 51, -13, 39],
    [69, 35, 14, 48], [14, 65, 7, 37], [80, 67, -9, 32]
  ].map(([x, y, dx, dy], i) => {
    const el = document.createElement("span");
    el.className = "loose";
    el.style.left = x + "%";
    el.style.top = y + "%";
    branch.append(el);
    return {el, dx, dy, delay: (i % 3) * .035};
  });
  function scatter() {
    const progress = window.scrollY / hero.offsetHeight;
    if (!hero.offsetHeight || progress > 1) return;
    petals.forEach(({el, dx, dy, delay}, i) => {
      const t = Site.clamp((progress - delay) / .7);
      const sway = Math.sin(t * Math.PI * 2) * (i % 2 ? 3 : -3);
      el.style.opacity = .8 * Math.sin(Math.PI * t);
      el.style.transform = `translate(${dx*t+sway}vw,${dy*t}vh) rotate(${i*61+dx*t*15}deg) scale(${.65+i*.08})`;
    });
  }
  window.addEventListener("scroll", scatter, {passive:true});
  window.addEventListener("resize", scatter);
  scatter();
}

// Movement follows a swipe briefly and settles without shifting the text.
if (!Site.reduced) {
  const river = document.querySelector(".river");
  const rand = Site.rng(28);
  for (let i = 0; i < 21; i++) {
    const shine = document.createElement("i");
    shine.className = "glint";
    const y = 60 + rand()*15;
    const x = i < 10 ? 44 + rand()*18 : 35 + rand()*53;
    Object.assign(shine.style, {
      left:x+"%", top:y+"%", width:(1 + rand()*4)+"%",
      animationDelay:-rand()*5+"s", animationDuration:(2.2 + rand()*2.6)+"s"
    });
    river.append(shine);
  }

  const scenes = document.querySelectorAll(".bough,.campus,.desk,.river");
  let last = scrollY, speed = 0, offset = 0, frame = 0;
  function settle() {
    offset += (speed-offset)*.22;
    speed *= .88;
    const done = Math.abs(offset)+Math.abs(speed) < .01;
    if (done) offset = speed = 0;
    for (const scene of scenes) {
      scene.style.setProperty("--breeze", (offset*.85)+"deg");
      scene.style.setProperty("--drift", (offset*9)+"px");
    }
    frame = done ? 0 : requestAnimationFrame(settle);
  }
  window.addEventListener("scroll", () => {
    speed = Site.clamp(speed + (scrollY-last)/110,-1,1);
    last = scrollY;
    if (!frame) frame = requestAnimationFrame(settle);
  }, {passive:true});
}
