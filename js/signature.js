// Draw once per tab. The unanimated SVG remains visible without scripting.
(() => {
  if (Site.reduced || location.hash) return;
  try {
    if (sessionStorage.getItem("signed")) return;
    sessionStorage.setItem("signed", "1");
  } catch { return; }

  const hero = document.querySelector(".hero");
  hero.querySelector(".bough").classList.add("opening-wash");
  const paths = [...hero.querySelectorAll("h1 path")];
  const lengths = paths.map(path => path.getTotalLength());
  const total = lengths.reduce((a,b) => a+b);
  const brush = Site.h("span.brush-tip", {"aria-hidden":"true",html:
    '<svg style="display:block" viewBox="0 0 60 80"><path fill="#89412f" d="M13 57Q59 -10 58 4Q61 7 20 62Z"/><path fill="#ba9061" d="M12 56L19 61L12 70L5 65Z"/><path fill="#922e48" d="M6 64Q17 66 10 73L1 79Z"/></svg>'});
  hero.append(brush);
  // Keep the brush on the ink, lifting it in a shallow arc between strokes.
  let duration = 0;
  const strokes = paths.map((path,i) => {
    const length = lengths[i];
    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;
    const from = path.getPointAtLength(0);
    const previous = i ? paths[i-1].getPointAtLength(lengths[i-1]) : from;
    const gap = Math.hypot(previous.x-from.x, previous.y-from.y);
    const lift = gap < 8 ? 0 : 48 + gap * .65;
    const start = duration;
    const draw = 42 + 1780 * length / total;
    duration += lift + draw;
    return {path, length, previous, from, lift, start, draw};
  });
  const begin = performance.now();
  let index = 0;
  function paint(now) {
    const elapsed = Math.max(0, now - begin);
    if (elapsed >= duration || scrollY > 20) {
      paths.forEach(path => path.removeAttribute("style"));
      brush.remove();
      return;
    }
    while (index+1 < strokes.length && elapsed >= strokes[index+1].start) {
      strokes[index++].path.style.strokeDashoffset = 0;
    }
    const {path, length, previous, from, lift, start, draw} = strokes[index];
    const time = elapsed - start;
    let tip;
    if (time < lift) {
      const t = Site.ease(time/lift);
      tip = new DOMPoint(previous.x+(from.x-previous.x)*t,
        previous.y+(from.y-previous.y)*t-13*Math.sin(Math.PI*t));
    } else {
      const t = (time-lift)/draw;
      const distance = length * (.45*t + .55*Site.ease(t));
      path.style.strokeDashoffset = length-distance;
      tip = path.getPointAtLength(distance);
    }
    const point = tip.matrixTransform(path.getScreenCTM());
    const box = hero.getBoundingClientRect();
    brush.style.left = (point.x-box.left)+"px";
    brush.style.top = (point.y-box.top)+"px";
    brush.style.opacity = Site.clamp((duration-elapsed)/110);
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
})();
