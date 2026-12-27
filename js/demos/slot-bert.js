// Paper, held-out evaluation. Display scores rounded as in the project README.
Site.registerDemo("slot-bert", function (root) {
  const { h } = Site;
  const results = [
    ["Per-frame K-means", "3.0", "2.88–3.03"],
    ["Slot autoencoder", "2.6", "2.56–2.69"],
    ["+ Memory across frames", "26.4", "25.7–27.1", "Best learned"],
    ["+ Masked bidirectional GRU", "25.1", "24.4–25.7"],
    ["+ Slot penalty", "14.2", "13.8–14.6"],
    ["Temporal K-means", "34.2", "33.5–35.0", "Best overall"]
  ];
  const list = h("ol.scores");
  for (const [name, score, ci, best] of results) {
    list.append(h(best ? "li.best" : "li", null,
      h("span", null, name, best && h("em", { text: best })),
      h("span", null, h("strong", { text: score }), " [" + ci + "]"),
      h("div.track", { "aria-hidden": "true" }, h("i", { style: "width:" + score + "%" }))));
  }
  // Pixel bounds of the four columns and three rows in the paper's overlays figure.
  const frames = [0, 8, 16, 23];
  const left = [40, 221, 401, 582];
  // Center of the cylinder in each original frame, as percentages of the crop.
  const centers = [[62,35],[40,57],[30,65],[31,65]];
  const views = [["Original", 42], ["Per-frame", 418], ["Temporal", 981]];
  const tiles = views.map(([label, y]) => h("figure", null,
    h("div.sample", null, h("img", {src:"assets/segmentation.png", alt:"",
      style:"top:" + (-100*y/170) + "%"})), h("figcaption", {text:label})));
  const observation = h("p.observation", {"aria-live":"polite"});
  const notes = [
    "Find the circled cylinder. Per-frame K-means starts over every frame. Temporal K-means remembers where the clusters were.",
    "The cylinder drops lower in the scene. Per-frame K-means assigns fresh IDs each time it starts over.",
    "The cylinder moves left. Its temporal prediction is still burgundy, even as its position changes.",
    "The temporal method keeps the cylinder burgundy. Per-frame clustering changes its color and loses its identity."
  ];
  const steps = frames.map((n,i) => h("button", {type:"button",text:"Frame "+n,onclick:()=>show(i)}));
  function show(i) {
    steps.forEach((step,k)=>step.setAttribute("aria-pressed",String(i===k)));
    tiles.forEach(tile => {
      tile.querySelector("img").style.left = (-100*left[i]/170)+"%";
      tile.style.setProperty("--x",centers[i][0]+"%");
      tile.style.setProperty("--y",centers[i][1]+"%");
    });
    observation.textContent = notes[i];
  }
  show(0);
  root.append(h("h4", {text:"Can you follow the purple cylinder?"}),
    h("p", {text:"Step through one synthetic video. Each color labels a segment. A good tracker keeps the same color on a moving object."}),
    h("div.filmstrip", null, tiles),
    h("div.frame-picker", {role:"group","aria-label":"Choose a video frame"},steps), observation,
    h("details.results", null, h("summary",{text:"Compare all six scores on 606 videos"}),
      h("p",{text:"mBO-V · 0–100 · Higher is better · 95% confidence intervals in brackets"}),list));
  return {};
});
