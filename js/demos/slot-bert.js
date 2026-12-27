// Paper, held-out evaluation. Display scores rounded as in the project README.
Site.registerDemo("slot-bert", function (root) {
  const { h, reduced } = Site;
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
  root.append(h("figure", null,
    h("figcaption", null, "mBO-V · 0–100 · Higher is better", toggle), list,
    h("p", { text: "Temporal K-means led the best learned model by 7.8 points." })));
  if (!reduced) {
    // Reveal the darker watercolor layer within the existing bars only.
    root.onpointermove = root.onpointerdown = (event) => {
      for (const bar of list.querySelectorAll("i")) {
        const box = bar.getBoundingClientRect();
        bar.style.setProperty("--spot", (event.clientX - box.left) + "px " + (event.clientY - box.top) + "px");
      }
    };
    root.onpointerleave = () => list.querySelectorAll("i").forEach(bar => bar.style.removeProperty("--spot"));
  }
  return {};
});
