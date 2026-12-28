// Browser model trained on DigiDetect's bundled MNIST split. Each dense
// layer stores output-major weights followed by biases, in float32.
Site.registerDemo("digidetect", root => {
  const {h} = Site;
  const pad = h("canvas", {width:280,height:280,"aria-label":"Draw one digit here"});
  const ctx = pad.getContext("2d");
  const result = h("output", {text:"Loading model…"});
  const grid = h("canvas", {width:14,height:14,"aria-label":"14 by 14 model input"});
  const pixels = grid.getContext("2d");
  let weights, pointer;
  function reset() {
    ctx.clearRect(0,0,280,280);
    pixels.clearRect(0,0,14,14);
    if (weights) result.textContent = "Draw a digit";
  }
  function predict() {
    // Center and scale the ink to a ten-cell bounding box, as in MNIST.
    const data = ctx.getImageData(0,0,280,280).data;
    let l=280, t=280, r=0, b=0, mass=0, mx=0, my=0;
    for (let i=0;i<280*280;i++) {
      if (!data[4*i+3]) continue;
      const x=i%280, y=Math.floor(i/280);
      const alpha=data[4*i+3];
      mass+=alpha; mx+=x*alpha; my+=y*alpha;
      l=Math.min(l,x); r=Math.max(r,x); t=Math.min(t,y); b=Math.max(b,y);
    }
    if (r<l) return;
    const scale=10/Math.max(r-l+1,b-t+1);
    pixels.clearRect(0,0,14,14);
    pixels.imageSmoothingQuality="high";
    pixels.drawImage(pad,7-mx/mass*scale,7-my/mass*scale,280*scale,280*scale);
    if (!weights) return;
    const ink=pixels.getImageData(0,0,14,14).data;
    const input=Array.from({length:196},(_,i)=>ink[i*4+3]/255);
    let offset=0;
    function dense(values,size) {
      const sums=Array.from({length:size},()=>values.reduce((sum,x)=>sum+x*weights[offset++],0));
      return sums.map(sum=>sum+weights[offset++]);
    }
    const scores=dense(dense(input,64).map(x=>Math.max(0,x)),10);
    const best=Math.max(...scores);
    result.textContent="Prediction · "+scores.indexOf(best);
  }
  ctx.lineWidth=29;
  ctx.lineCap="round";
  ctx.strokeStyle="#8f394b";
  function draw(e) {
    const rect=pad.getBoundingClientRect();
    ctx.lineTo((e.clientX-rect.left)*280/rect.width,(e.clientY-rect.top)*280/rect.height);
    ctx.stroke();
  }
  pad.onpointerdown=e=>{
    if (!e.isPrimary) return;
    pad.setPointerCapture(e.pointerId);
    pointer=e.pointerId;
    ctx.beginPath(); draw(e); draw(e);
  };
  pad.onpointermove=e=>{if (e.pointerId===pointer) draw(e);};
  pad.onlostpointercapture=()=>{pointer=null; predict();};
  const sample = h("button.d-btn",{text:"Try a 7",onclick:()=>{
    reset(); ctx.beginPath(); ctx.moveTo(68,57); ctx.lineTo(210,57); ctx.lineTo(112,226); ctx.stroke(); predict();
  }});
  root.append(h("div.digit-demo",null,pad,h("div",null,grid,h("small",{text:"14 × 14 input"}),result,
    sample,h("button.d-btn",{text:"Clear",onclick:reset}))));
  fetch("assets/digits.bin").then(r=>r.arrayBuffer()).then(buffer=>{
    if (buffer.byteLength!==13258*4) throw Error();
    weights=new Float32Array(buffer);
    result.textContent="Draw a digit"; predict();
  }).catch(()=>{result.textContent="Model unavailable";});
  return {};
});

Site.registerDemo("tools", root => {
  const {h}=Site;
  const canvas=h("canvas",{width:600,height:300,tabindex:0,role:"group","aria-label":"Sample the painting with a pointer or arrow keys"});
  const ctx=canvas.getContext("2d");
  const swatch=h("i"), code=h("output"), marker=h("span");
  const copy=h("button.d-btn",{text:"Copy hex",onclick:async()=>{
    try { await navigator.clipboard.writeText(code.value); copy.textContent="Copied"; }
    catch { copy.textContent="Select the code to copy"; }
  }});
  let x=300,y=128;
  function pick(a,b) {
    x=Site.clamp(Math.round(a),0,599); y=Site.clamp(Math.round(b),0,299);
    const rgb=ctx.getImageData(x,y,1,1).data.slice(0,3);
    code.value="#"+Array.from(rgb,n=>n.toString(16).padStart(2,"0")).join("").toUpperCase();
    swatch.style.background=code.value;
    marker.style.left=x/6+"%"; marker.style.top=y/3+"%";
    copy.textContent="Copy hex";
  }
  const art=new Image();
  art.onload=()=>{
    const scale=Math.max(600/art.width,300/art.height);
    ctx.drawImage(art,0,(300-art.height*scale)/2,art.width*scale,art.height*scale);
    pick(x,y);
  };
  art.src="assets/philadelphia.webp";
  function sample(e) {
    const rect=canvas.getBoundingClientRect();
    pick((e.clientX-rect.left)*600/rect.width,(e.clientY-rect.top)*300/rect.height);
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId); sample(e);};
  canvas.onpointermove=e=>{if (canvas.hasPointerCapture(e.pointerId)) sample(e);};
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
    if (delta) { e.preventDefault(); pick(x+delta[0],y+delta[1]); }
  };
  root.append(h("div.sample-art",null,canvas,marker),h("div.sample-color",null,swatch,code,copy));
  return {};
});
