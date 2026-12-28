(() => {
  const {h} = Site;
  const $ = id => document.getElementById(id);
  const ids = Object.keys(builds);
  const requested = new URLSearchParams(location.search).get("project");
  const id = ids.includes(requested) ? requested : ids[0];
  const project = key => PORTFOLIO.projects.find(p => p.id === key) || builds[key];
  const data = builds[id], p = project(id);
  const artIndex = PORTFOLIO.projects.indexOf(p);
  const repo = "https://github.com/archisaarora/" + data.repo;
  document.title = p.name + " · Inside the build · Archisa Arora";
  $("back").href = artIndex < 0 ? "./#more-builds" : "./#p-" + id;
  $("pdf").href = PORTFOLIO.profile.resumePdf;
  $("category").textContent = "Inside the build · " + p.tag;
  document.querySelector("h1").textContent = p.name;
  $("intro").textContent = data.intro;
  if (artIndex >= 0) {
    $("illustration").className = "art";
    $("illustration").style.backgroundPosition = artIndex * 25 + "% center";
  } else {
    $("illustration").className = "blossoms";
  }

  const nodes = data.branches.map(([stage, file], i) =>
    h("button", {type:"button", "aria-controls":"decision", onclick:() => explore(i)},
      h("span", {text:stage}), h("small", {text:file.replaceAll("/", "/\u200b")})));
  $("branches").append(...nodes);

  function explore(i) {
    nodes.forEach((node, n) => node.setAttribute("aria-pressed", String(n === i)));
    const [stage, file, question, explanation] = data.branches[i];
    const path = id === "cotraveler" ? "FinalAlgo" : (data.base || "") + file;
    const source = data.repo && h("a", {
      href:repo + "/blob/HEAD/" + encodeURI(path), text:"Read the source ↗", target:"_blank", rel:"noopener"
    });
    $("decision").replaceChildren(h("article", null,
      h("p.caption", {text:"0" + (i + 1) + " · " + stage}),
      h("h2", {text:question}), h("p", {text:explanation}), source || null));
  }
  explore(0);

  const resources = $("resources");
  if (p.stack) {
    resources.append(h("ul", null, p.stack.map(t => h("li", {text:Array.isArray(t) ? t.join(" · ") : t}))),
      h("p", {text:p.summary}), h("ul", null, p.built.map(text => h("li", {text}))));
  }
  const links = [...(p.links || [])];
  if (data.repo && !links.some(l => l.href === repo)) links.push({text:"Project repository", href:repo});
  resources.append(...links.map(l => h("a", {...l, target:"_blank", rel:"noopener"})));
  for (const [key, step] of [["previous",-1],["next",1]]) {
    const other = ids[(ids.indexOf(id) + step + ids.length) % ids.length];
    $(key).href = "build.html?project=" + other;
    $(key).textContent = step < 0 ? "← " + project(other).name : project(other).name + " →";
  }
})();
