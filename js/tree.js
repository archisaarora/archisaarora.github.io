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
  const rand = Site.rng(28);
  const layer = (parent, name) => {
    const el = document.createElement("span");
    el.className = name;
    el.setAttribute("aria-hidden","true");
    parent.append(el);
    return el;
  };
  const campus = document.querySelector(".campus");
  // Separate small branches pivot at their stems without moving the painted buildings.
  for (const [x,y,flip] of [[32,12,1],[44,17,1],[16,28,1],[85,42,-1]]) {
    const sprig = layer(campus,"sprig");
    Object.assign(sprig.style,{left:x+"%",top:y+"%",scale:String(flip)+" 1",animationDelay:-rand()*5+"s"});
    sprig.innerHTML = '<svg viewBox="0 0 90 50"><path d="M0 40 Q29 12 83 21 M42 21L63 8 M57 20L69 33" fill="none" stroke="#824934" stroke-width="1.6"/>' +
      [[63,8],[81,21],[68,32],[45,19]].map(([cx,cy]) =>
        `<g transform="translate(${cx} ${cy})">${[0,72,144,216,288].map(a=>
          `<ellipse transform="rotate(${a})" cy="-5" rx="4.4" ry="5.3" fill="${rand()>.5?"#f7a9ab":"#fac4bf"}" opacity=".89"/>`).join("")}<circle r="2.4" fill="#b65c53"/></g>`
      ).join("") + '</svg>';
  }

  const sky = layer(document.querySelector(".desk"),"sky");
  for (let i=0;i<3;i++) {
    const bird = layer(sky,"bird");
    bird.style.top = [20,25,18][i]+"%";
    bird.style.animationDelay = (-2+i*.83)+"s";
    bird.style.scale = String(1-i*.12);
    bird.innerHTML = '<svg viewBox="0 0 26 14"><path d="M1 3 Q9 1 13 10 Q17 2 25 3"/></svg>';
    bird.querySelector("path").style.animationDelay = -i*.31+"s";
  }

  const water = layer(document.querySelector(".river"),"water");
  for (let i=0;i<50;i++) {
    const shine = layer(water,"glint");
    const x = i<24 ? 41+rand()*18 : 32+rand()*53;
    Object.assign(shine.style, {
      left:x+"%", top:(61+rand()*16)+"%", width:(1+rand()*6)+"%",
      animationDelay:-rand()*5+"s", animationDuration:(1.9+rand()*2.5)+"s"
    });
  }

  // Reveal each scene once. Never rewind a half-painted image on a small scroll back.
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      reveal.unobserve(el);
      const img = el.querySelector("img");
      const paint = () => el.classList.replace("unpainted","develop");
      if (img && !img.complete) img.addEventListener("load",paint,{once:true});
      else paint();
    }
  }, {threshold:.04});
  document.querySelectorAll(".campus,.painting").forEach(el=>{
    el.addEventListener("animationend",e=>{
      if (e.animationName==="paint-in") el.classList.remove("develop");
    });
    el.classList.add("unpainted");
    reveal.observe(el);
  });

  // A small pool of petals follows scroll distance rather than an endless timer.
  const drifting = Array.from({length:7},(_,i)=>({
    el:layer(document.body,"loose drifter"), x:[4,88,16,72,94,7,45][i],
    phase:rand(), rate:.65+rand()*.65, spin:rand()*360
  }));
  function floatPetals() {
    const y = window.scrollY;
    const fade = document.body.classList.contains("on-resume") ? 0 : Site.clamp((y-innerHeight*.36)/(innerHeight*.5));
    for (const {el,x,phase,rate,spin} of drifting) {
      const t = (phase+Math.max(0,y)*rate/(innerHeight*1.7))%1;
      const side = x+Math.sin(t*7+phase*5)*6;
      el.style.opacity = fade*Math.sin(t*Math.PI)*(.14+Math.abs(offset)*.55);
      el.style.transform = `translate3d(${side}vw,${t*110-5}vh,0) rotate(${spin+t*300}deg) scale(${rate})`;
    }
  }
  window.addEventListener("resize",floatPetals);
  const scenes = document.querySelectorAll(".bough,.campus,.desk,.river");
  let last = scrollY, speed = 0, offset = 0, frame = 0;
  floatPetals();
  function settle() {
    floatPetals();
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
