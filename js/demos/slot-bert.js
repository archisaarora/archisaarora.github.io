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
  const toggle = h("button.compare", { type: "button", "aria-pressed": "false", text: "Compare top two" });
  toggle.onclick = () => {
    const comparing = toggle.getAttribute("aria-pressed") !== "true";
    toggle.setAttribute("aria-pressed", String(comparing));
    for (const row of list.children) row.hidden = comparing && !row.classList.contains("best");
    toggle.textContent = comparing ? "Show all methods" : "Compare top two";
  };
  // Use aligned strips from the published overlays figure, without resampling.
  const strip = (row, cls) => h("img."+cls, {
    src:"assets/segmentation.png", alt:"", style:"top:"+(-row*100)+"%"
  });
  const overlay = strip(5,"overlay");
  const frames = h("div.frames",{"role":"img","aria-label":"MOVi-A frames 0, 8, 16 and 23. A purple ball and a yellow block change position across the four frames."},
    strip(0,"raw"),overlay);
  const method = h("select",{"aria-label":"Segmentation method"},
    [["Temporal K-means",5],["Learned memory",7],["Per-frame K-means",2],["Full model",9]]
      .map(([text,value]) => h("option",{text,value})));
  method.onchange = () => overlay.style.top = (-100*Number(method.value))+"%";
  method.onchange();
  const reveal = h("button.compare",{type:"button",text:"Show segments","aria-pressed":"false",onclick:()=>{
    const visible = frames.classList.toggle("revealed");
    reveal.textContent = visible ? "Show original" : "Show segments";
    reveal.setAttribute("aria-pressed",String(visible));
  }});
  liquid(frames,overlay);
  root.append(h("figure.study",null,h("figcaption",null,method,reveal),frames,
    h("p",{text:"Frames 0, 8, 16 and 23. Each color marks a segment. If an object changes color, the method lost track of it."})));
  root.append(h("figure", null,
    h("figcaption", null, "mBO-V · 0–100 · Higher is better", toggle), list,
    h("p", { text: "Temporal K-means led the best learned model by 7.8 points." })));
  return {};
});
