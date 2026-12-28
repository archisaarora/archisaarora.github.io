(() => {
  if (Site.reduced || matchMedia("(forced-colors:active)").matches) return;

  function layer(name) {
    const el = Site.h("span." + name, {"aria-hidden":"true"});
    document.body.append(el);
    return el;
  }

  document.addEventListener("click", e => {
    if (!e.detail || e.target.closest("canvas,input,textarea,select") || e.defaultPrevented) return;
    for (let i=0; i<3; i++) {
      const petal = layer("click-petal");
      petal.style.left = e.clientX+"px";
      petal.style.top = e.clientY+"px";
      const drift = 32*(i-1) + Math.random()*12-6;
      const rise = i===1 ? 38 : 20;
      petal.animate([
        {opacity:0, transform:"scale(.3)"},
        {opacity:.83, transform:`translate(${drift*.7}px,-${rise}px) rotate(${i*70}deg)`, offset:.36},
        {opacity:0, transform:`translate(${drift}px,14px) rotate(${i*70+100}deg) scale(.65)`}
      ],{duration:690+i*50,easing:"ease-out"}).onfinish = () => petal.remove();
    }
  });

  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  const halo = layer("ink-halo");
  const trail = Array.from({length:24}, () => layer("ink-stroke"));
  let previous, index = 0, frame, pending;
  function clear() {
    previous = null;
    halo.style.opacity = 0;
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function paint() {
    frame = 0;
    const {clientX:x, clientY:y, timeStamp:time} = pending;
    halo.style.transform = `translate(${x}px,${y}px)`;
    halo.style.opacity = 1;
    if (!previous) { previous = {x,y,time}; return; }
    const dx = x-previous.x, dy = y-previous.y;
    const distance = Math.hypot(dx,dy);
    if (distance < 3) return;
    if (time-previous.time < 100 && distance < 120) {
      const stroke = trail[index++ % trail.length];
      stroke.getAnimations().forEach(a => a.cancel());
      stroke.style.width = (distance+21)+"px";
      stroke.style.transform = `translate(${previous.x}px,${previous.y}px) rotate(${Math.atan2(dy,dx)}rad) translateX(-10px)`;
      stroke.animate([{opacity:.24},{opacity:0}],{duration:440,easing:"ease-out"});
    }
    previous = {x,y,time};
  }
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || e.buttons || e.target.closest("canvas,input,textarea,select,.bough")) {
      clear();
      return;
    }
    pending = e;
    if (!frame) frame = requestAnimationFrame(paint);
  });
  document.documentElement.addEventListener("pointerleave", clear);
  window.addEventListener("blur", clear);
  window.addEventListener("scroll", clear, {passive:true});
})();
