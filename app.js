"use strict";

const $ = selector => document.querySelector(selector);
const tau = Math.PI * 2;
const red = "#ff493d";
const pale = "#ebd5bf";

// Size the drawing buffer for the display and return a context in CSS pixels.
function surface(canvas) {
  const {width, height} = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(width * ratio), h = Math.round(height * ratio);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return {ctx, width, height};
}

// Trace the center line of the torus knot as the angle t moves around a full turn.
function knotPoint(t) {
  const r = 1.48 + .64 * Math.cos(3*t);
  return [r*Math.cos(2*t), r*Math.sin(2*t), .78*Math.sin(3*t)];
}
// Normalize a vector so it describes direction only.
function unit(v) {
  const length = Math.hypot(...v);
  return v.map(x => x / length);
}
// Find the third direction perpendicular to both input vectors.
function cross(a,b) {
  return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
}
// Build the tube once: each ring wraps a small circle around the knot.
const rings = 128, sides = 18, vertices = [];
for (let i=0; i<rings; i++) {
  const t = tau*i/rings, p = knotPoint(t), q = knotPoint(t+.0001);
  const tangent = unit(q.map((x,k)=>x-p[k]));
  const u = unit(cross(tangent,[0,0,1])), v = cross(tangent,u);
  for (let j=0; j<sides; j++) {
    const a = tau*j/sides;
    vertices.push(p.map((x,k)=>x+.405*(u[k]*Math.cos(a)+v[k]*Math.sin(a))));
  }
}
const mesh = $("#sculpture");
let phase = .25, run = !matchMedia("(prefers-reduced-motion: reduce)").matches;
let visible = true, last = 0, frameId = 0;
// Rotate and project the 3D vertices, then paint distant faces before nearer ones.
function drawMesh() {
  const {ctx,width,height} = surface(mesh);
  const scale = Math.min(width*.183,height*.218);
  const c = Math.cos(phase), s = Math.sin(phase);
  const points = vertices.map(([x,y,z])=>{
    const dx = c*x-s*y, dy = s*x+c*y;
    const ry = dy*.82-z*.57, depth = dy*.57+z*.82;
    return [width/2+(dx*.98-ry*.18)*scale,height/2+(ry*.98+dx*.18)*scale,depth];
  });
  const faces = [];
  for(let i=0;i<rings;i++) for(let j=0;j<sides;j++){
    const n=(i+1)%rings, m=(j+1)%sides;
    const a=points[i*sides+j], b=points[n*sides+j], d=points[i*sides+m], e=points[n*sides+m];
    faces.push({p:[a,b,e,d],z:(a[2]+b[2]+d[2]+e[2])/4});
  }
  faces.sort((a,b)=>a.z-b.z);
  ctx.lineWidth=.78;
  for(const {p,z} of faces){
    const light=Math.max(0,Math.min(1,(z+1.8)/3.6));
    ctx.fillStyle='rgb('+Math.round(17+light*38)+',10,10)';
    ctx.strokeStyle='rgb('+Math.round(106+light*149)+','+Math.round(23+light*66)+','+Math.round(22+light*43)+')';
    ctx.beginPath();
    ctx.moveTo(p[0][0],p[0][1]);
    for(let j=1;j<4;j++) ctx.lineTo(p[j][0],p[j][1]);
    ctx.closePath();ctx.fill();ctx.stroke();
  }
}
// Advance the rotation at about 20 frames per second while the mesh is visible.
function tick(time) {
  frameId = 0;
  if (!run || !visible || document.hidden) return;
  if (time-last>=50) {
    phase += Math.min(time-last,100)*.00014;
    drawMesh();last=time;
  }
  frameId=requestAnimationFrame(tick);
}
// Allow only one animation loop, including after tab changes or pausing.
function schedule() {
  if(!frameId && run && visible && !document.hidden) frameId=requestAnimationFrame(tick);
}
// Keep the control label aligned with the current animation state.
function motionLabel() {
  $("#motion").textContent=run?"Ⅱ Pause":"▷ Play";
  $("#motion").setAttribute("aria-label",run?"Pause mesh animation":"Play mesh animation");
}
$("#motion").onclick=()=>{run=!run;motionLabel();schedule()};
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()}).observe(mesh);
document.addEventListener("visibilitychange",schedule);
motionLabel();

// Each lab defines its input range, starting value and visitor-facing explanation.
const labs={
  vector:{title:"Vector similarity",label:"Angle between vectors",min:0,max:180,value:42,explain:"Cosine similarity measures how closely two vectors point in the same direction."},
  boundary:{title:"Decision boundaries",label:"Decision threshold",min:-100,max:100,value:0,explain:"A linear classifier separates points with a straight line. Shift its threshold to change the predicted classes."},
  activation:{title:"Activation functions",label:"Input signal",min:-60,max:60,value:12,explain:"A sigmoid turns an input into a value between zero and one. Try a large positive or negative input."}
};
// Use the same drawing routine for card previews and the larger experiment dialog.
function chart(canvas,key,value) {
  const {ctx,width:w,height:h}=surface(canvas);
  function line(x,y,xx,yy,color,weight=1){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
  }
  function dot(x,y,r,color){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill();
  }
  for(let x=w/2%20;x<w;x+=20)line(x,0,x,h,"#322b29");
  for(let y=h/2%20;y<h;y+=20)line(0,y,w,y,"#322b29");
  const cx=w/2,cy=h/2;
  if(key==="vector"){
    const ox=w*.48,oy=h*.72,l=Math.min(w*.43,h*.65),a=value*Math.PI/180;
    const ex=ox+Math.cos(a)*l,ey=oy-Math.sin(a)*l;
    ctx.beginPath();ctx.moveTo(ox,oy);ctx.arc(ox,oy,l*.52,-a,0);ctx.closePath();ctx.fillStyle="#6a2524";ctx.fill();
    line(ox,oy,ox+l,oy,pale,2);line(ox,oy,ex,ey,red,2.5);
    dot(ox+l,oy,4,pale);dot(ex,ey,4,red);dot(ox,oy,3.5,"#eee");
    return "Cosine similarity = "+Math.cos(a).toFixed(3);
  }
  if(key==="boundary"){
    const shift=value/100*.7;
    const boundary=x=>.5-(x-.5)*.72+shift;
    let count=0;
    for(let i=0;i<64;i++){
      const x=.045+.91*((i*127+31)%211)/211;
      const y=.07+.86*((i*i*13+i*53+8)%229)/229;
      const positive=y<boundary(x);if(positive)count++;
      dot(x*w,y*h,Math.max(2,Math.min(3.7,w/80)),positive?red:pale);
    }
    line(0,boundary(0)*h,w,boundary(1)*h,"#f7e9dc",1.7);
    return "Red class: "+count+" / 64 points";
  }
  const sigmoid=x=>1/(1+Math.exp(-x));
  const py=x=>h*.86-sigmoid(x)*h*.72;
  line(cx,0,cx,h,"#66544d");line(0,cy,w,cy,"#66544d");
  ctx.beginPath();
  for(let i=0;i<=120;i++){
    const x=i*w/120,y=py(i/10-6);
    if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.strokeStyle=red;ctx.lineWidth=2.5;ctx.stroke();
  const input=value/10,x=(input+6)*w/12,y=py(input);
  line(x,h,x,y,"#856c63");dot(x,y,5,pale);
  return "Sigmoid output = "+sigmoid(input).toFixed(3);
}
const modal=$("#experiment"),slider=$("#param");
let current="vector";
// Read the slider and update the chart plus its accessible numeric result.
function updateExperiment(){
  const n=Number(slider.value),format=current==="vector"?n+"°":current==="boundary"?(n/100).toFixed(2):(n/10).toFixed(1);
  $("#parameter").textContent=labs[current].label+" · "+format;
  slider.setAttribute("aria-valuetext",format);
  const result=chart($("#plot"),current,n);
  $("#result").textContent=result;
  $("#plot").setAttribute("aria-label",labs[current].title+". "+result);
}
// Open the correct experiment when a visitor selects a card.
document.querySelectorAll("[data-lab]").forEach(button=>button.onclick=()=>{
  current=button.dataset.lab;
  const experiment=labs[current];
  $("#lab-title").textContent=experiment.title;$("#explain").textContent=experiment.explain;
  slider.min=experiment.min;slider.max=experiment.max;slider.value=experiment.value;
  modal.showModal();updateExperiment();
});
$("#close").onclick=()=>modal.close();
modal.onclick=event=>{if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close()}};
slider.oninput=updateExperiment;
// Recalculate canvas dimensions whenever the window changes size.
function redraw(){
  drawMesh();
  document.querySelectorAll("[data-preview]").forEach(canvas=>chart(canvas,canvas.dataset.preview,labs[canvas.dataset.preview].value));
  if(modal.open)updateExperiment();
}
window.addEventListener("resize",redraw);redraw();schedule();
