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
    const count = blossom ? 16 : 1;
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
