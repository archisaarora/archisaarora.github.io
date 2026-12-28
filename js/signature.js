// Draw once per tab. The unanimated SVG remains visible without scripting.
(() => {
  if (Site.reduced || location.hash) return;
  try {
    if (sessionStorage.getItem("signed")) return;
    sessionStorage.setItem("signed", "1");
  } catch { return; }

  const hero = document.querySelector(".hero");
  const branch = hero.querySelector(".bough");
  const paths = [...hero.querySelectorAll("h1 path")];
  const lengths = paths.map(path => path.getTotalLength());
  const total = lengths.reduce((a,b) => a+b);
  const brush = Site.h("span.brush-tip", {"aria-hidden":"true",html:
    '<svg style="display:block" viewBox="0 0 60 80"><path fill="#89412f" d="M13 57Q59 -10 58 4Q61 7 20 62Z"/><path fill="#ba9061" d="M12 56L19 61L12 70L5 65Z"/><path fill="#922e48" d="M6 64Q17 66 10 73L1 79Z"/></svg>'});
  hero.append(brush);
  paths.forEach((path,i) => {
    path.style.strokeDasharray = lengths[i];
    path.style.strokeDashoffset = lengths[i];
  });
  branch.style.mask = "url(assets/wash.svg) 100% 0 / 270% 100% no-repeat";
  const begin = performance.now();
  function paint(now) {
    const elapsed = now - begin;
    let distance = total * elapsed / 1140;
    const box = hero.getBoundingClientRect();
    let x,y;
    paths.forEach((path,i) => {
      const length = lengths[i];
      path.style.strokeDashoffset = Site.clamp(length-distance,0,length);
      if (distance >= 0 && distance < length) {
        const tip = path.getPointAtLength(distance).matrixTransform(path.getScreenCTM());
        x=tip.x; y=tip.y;
      }
      distance -= length;
    });
    if (elapsed >= 1140) {
      const t = (elapsed-1140)/940;
      const rect = branch.getBoundingClientRect();
      branch.style.maskPosition = (100-100*t)+"% 0";
      x = rect.left + rect.width * (1.7*t-.35);
      y = rect.top + rect.height * (.24+.49*t+.14*Math.sin(t*22));
      brush.style.opacity = Site.clamp((.75-t)*12);
      if (t < .2) brush.style.opacity = 0;
    }
    if (elapsed >= 2080 || scrollY > 20) {
      branch.style.removeProperty("mask");
      paths.forEach(path => path.removeAttribute("style"));
      brush.remove();
      return;
    }
    brush.style.left = (x-box.left)+"px";
    brush.style.top = (y-box.top)+"px";
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
})();
