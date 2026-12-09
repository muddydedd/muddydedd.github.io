"use strict";

// Convert the stored numeric series into a chart sized for this screen.
function paintFinanceChart(canvas,chart,phase=null){
  const {ctx,width:w,height:h}=surface(canvas);
  if(w<40||h<60)return;
  const colors=["#ff655a","#efd8ba","#8eb1d0"];
  // Map the range of the dataset onto the canvas, reserving space for axis labels.
  const points=chart.series.flatMap(s=>s.points);
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const xmin=Math.min(...xs), xmax=Math.max(...xs), ymin=Math.min(...ys), ymax=Math.max(...ys);
  const left=w<360?42:57,right=w-15,top=24,bottom=h-37;
  const x=v=>left+(.03+.94*(v-xmin)/(xmax-xmin||1))*(right-left);
  const y=v=>bottom-(.06+.88*(v-ymin)/(ymax-ymin||1))*(bottom-top);
  const format=v=>Math.abs(v)>=1000?(v/1000).toFixed(1)+"k":Number(v.toFixed(1)).toString();
  ctx.font="12px " + getComputedStyle(document.body).fontFamily;
  ctx.fillStyle="#d7ccc2";ctx.fillText(chart.ylabel,left,14);
  for(let i=0;i<=3;i++){
    const value=ymin+(ymax-ymin)*i/3,py=y(value);
    ctx.strokeStyle="#5a484640";ctx.beginPath();ctx.moveTo(left,py);ctx.lineTo(right,py);ctx.stroke();
    ctx.textAlign="right";ctx.fillStyle="#cbbab1";ctx.fillText(format(value),left-7,py+3);
  }
  const first=x(xmin),last=x(xmax);
  ctx.textAlign="left";ctx.fillText(format(xmin),first,bottom+16);
  ctx.textAlign="right";ctx.fillText(format(xmax),last,bottom+16);
  ctx.textAlign="center";ctx.fillText(chart.xlabel,(first+last)/2,h-3);ctx.textAlign="left";
  // Draw each allocation as a point, or each price/equity series as a connected line.
  chart.series.forEach((series,i)=>{
    ctx.strokeStyle=ctx.fillStyle=colors[i%colors.length];ctx.lineWidth=2;
    if(chart.type==="scatter"){
      ctx.globalAlpha=.8;
      for(const [vx,vy] of series.points){ctx.beginPath();ctx.arc(x(vx),y(vy),2,0,Math.PI*2);ctx.fill();}
      ctx.globalAlpha=1;
    }else{
      ctx.beginPath();
      series.points.forEach(([vx,vy],j)=>{if(j)ctx.lineTo(x(vx),y(vy));else ctx.moveTo(x(vx),y(vy));});
      ctx.stroke();
    }
  });
  if(chart.best){
    const [vx,vy]=chart.best;
    ctx.beginPath();ctx.arc(x(vx),y(vy),5+(phase===null?0:1.4*Math.sin(phase*2)),0,Math.PI*2);
    ctx.strokeStyle="#ffe4c2";ctx.lineWidth=2;ctx.stroke();
  }else if(phase!==null){
    const firstSeries=chart.series[0].points;
    const [vx,vy]=firstSeries[Math.floor((phase*.1%1)*firstSeries.length)];
    ctx.fillStyle="#fff2df";ctx.beginPath();ctx.arc(x(vx),y(vy),3.4,0,Math.PI*2);ctx.fill();
  }
}

// Keep selection, paging and rendering private. Navigation only needs open(key).
const financeViewer=(()=>{
  const byId=id=>document.getElementById(id);
  const content=byId("book-content");
  let project=financeCollection.projects[0],view="output",page=0;
  // Use textContent for user-editable labels, source code and CSV values.
  function make(tag,value,cls){
    const node=document.createElement(tag);
    if(value!==undefined)node.textContent=value;
    if(cls)node.className=cls;
    return node;
  }
  // Local Blob downloads work even when index.html was opened from a folder.
  function download(name,text,type){
    const url=URL.createObjectURL(new Blob([text],{type}));
    const a=make("a");a.download=name;a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function resultBlock(output){
    const element=make("div",undefined,"cell-output");
    // Copy only table cell text from saved notebook HTML. Notebook scripts never run.
    const plain = value => Array.isArray(value) ? value.join("") : value || "";
    const markup = plain(output.data?.["text/html"]);
    if (markup) {
      const template = document.createElement("template");
      template.innerHTML = markup;
      const source = template.content.querySelector("table");
      if (source) {
        const table = make("table");
        for (const row of source.rows) {
          const tr = table.insertRow();
          for (const cell of row.cells) {
            tr.append(make(cell.tagName === "TH" ? "th" : "td", cell.textContent));
          }
        }
        element.append(table);
        return element;
      }
    }
    if (output.data?.["image/png"]) {
      const image = make("img");
      image.alt = "Saved notebook figure";
      image.src = "data:image/png;base64," + plain(output.data["image/png"]);
      element.append(image);
    } else {
      const value = output.text || output.data?.["text/plain"] || output.evalue || "See the original notebook for this output format.";
      element.append(make("pre", plain(value)));
    }
    return element;
  }
  // Render markdown and code in order, including notebooks whose first cell is code.
  function notebook(){
    for(const cell of project.notebook.cells){
      const source=Array.isArray(cell.source) ? cell.source.join("") : cell.source;
      if(cell.cell_type==="markdown"){
        const [heading,...rest]=source.split("\n");
        content.append(make("h4",heading.replace(/^#+\s*/,"")));
        if(rest.length)content.append(make("p",rest.join("\n")));
      }else if(cell.cell_type==="code"){
        const box=make("div",undefined,"code-cell");
        box.append(make("small","In ["+(cell.execution_count ?? " ")+"]"),make("pre",source));content.append(box);
      }
    }
  }
  // An optional chart accompanies the outputs already saved in the notebook.
  function chartPreview(chart){
    content.append(make("h4",chart.title));
    const canvas=make("canvas",undefined,"finance-chart");
    canvas.setAttribute("role","img");canvas.setAttribute("aria-label",chart.title+"; "+chart.xlabel+" versus "+chart.ylabel);
    content.append(canvas);
    const legend=make("div",undefined,"finance-legend");
    const labels=chart.series.map(s=>s.label);
    if(chart.best)labels.push("Highest Sharpe");
    labels.forEach((l,i)=>{const key=make("span",l);key.style.setProperty("--key",["#ff655a","#efd8ba","#8eb1d0"][i]);legend.append(key);});
    content.append(legend);
    paintFinanceChart(canvas,chart);
  }
  function output(){
    if(project.chart) chartPreview(project.chart);
    const cells=project.notebook.cells;
    let outputCount=0;
    let heading="";
    for(const cell of cells){
      if(cell.cell_type==="markdown"){heading=(Array.isArray(cell.source)?cell.source.join(""):cell.source).split("\n")[0].replace(/^#+\s*/,"").trim();continue;}
      if(cell.outputs?.length){
        outputCount+=cell.outputs.length;
        content.append(make("h4",heading));
        for(const out of cell.outputs)content.append(resultBlock(out));
      }
    }
    if(!outputCount && !project.chart) content.append(make("p","Run the notebook and save it to include outputs."));
  }
  // Show fifteen rows at a time. The download always contains the complete CSV.
  function data(){
    const dataset=project.dataset;
    if(!dataset){content.append(make("p","This notebook has no accompanying CSV."));return;}
    const prices=dataset.rows;
    const size=15,total=prices.length-1,last=Math.max(0,Math.ceil(total/size)-1);
    content.append(make("h4",dataset.name),make("p",dataset.description));
    const wrapper=make("div",undefined,"cell-output"),table=make("table");
    const head=table.createTHead().insertRow();prices[0].forEach(c=>head.append(make("th",c)));
    const body=table.createTBody();
    for(const row of prices.slice(1+page*size,1+(page+1)*size)){
      const tr=body.insertRow();row.forEach(v=>tr.append(make("td",v)));
    }
    wrapper.append(table);content.append(wrapper);
    const bar=make("div",undefined,"tools data-pager"),prev=make("button","Previous"),next=make("button","Next");
    prev.disabled=page===0;next.disabled=page===last;
    prev.onclick=()=>{page--;render();};next.onclick=()=>{page++;render();};
    bar.append(prev,make("span","Rows "+(total?1+page*size:0)+"–"+Math.min((page+1)*size,total)+" of "+total),next);content.append(bar);
  }
  // Count idle time only while this workspace is visible and its Output tab is open.
  const projects = financeCollection.projects;
  const panel = byId("notebook-view");
  const idleMs = 12000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let visible = false;
  let timer;
  function restartTimer() {
    clearTimeout(timer);
    if (!visible || paused || document.hidden || view !== "output" || projects.length < 2) return;
    timer = setTimeout(() => {
      if (document.querySelector("dialog[open]") || content.contains(document.activeElement)) {
        restartTimer();
        return;
      }
      advance(1);
    }, idleMs);
  }

  function advance(step) {
    const index = (projects.indexOf(project) + step + projects.length) % projects.length;
    openProject(projects[index].key, step);
    // Keep existing notebook bookmarks accurate without scrolling or adding history entries.
    if (location.hash.startsWith("#projects/")) history.replaceState(null, "", "#projects/" + project.key);
  }

  function openProject(key, direction = 1) {
    project = projects.find(item => item.key === key) || projects[0];
    view = "output";
    page = 0;
    render();
    content.scrollTop = 0;
    if (!reducedMotion.matches && content.animate) {
      content.animate([{opacity: .15, transform: "translateX(" + direction * 36 + "px)"},
                       {opacity: 1, transform: "translateX(0)"}],
                      {duration: 480, easing: "ease-out"});
    }
  }

  byId("prev-project").onclick = () => advance(-1);
  byId("next-project").onclick = () => advance(1);
  byId("toggle-slides").onclick = () => {
    paused = !paused;
    byId("toggle-slides").textContent = paused ? "Play slideshow" : "Pause slideshow";
    restartTimer();
  };
  byId("toggle-slides").textContent = paused ? "Play slideshow" : "Pause slideshow";
  const activityArea = byId("projects");
  for (const event of ["pointermove","pointerdown","keydown","focusin","wheel","touchmove","scroll"]) {
    activityArea.addEventListener(event, restartTimer, {passive:true, capture:true});
  }
  document.addEventListener("visibilitychange", restartTimer);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    restartTimer();
  }, {threshold: 0.15}).observe(panel);

  // Refresh the selected tab without reloading the page.
  function render(){
    byId("get-data").hidden=!project.dataset;
    byId("book-file").textContent=project.filename;byId("book-title").textContent=project.title;byId("book-desc").textContent=project.description;
    for(const b of document.querySelectorAll("[data-project]"))b.setAttribute("aria-pressed",String(b.dataset.project===project.key));
    for(const b of document.querySelectorAll("[data-tab]"))b.setAttribute("aria-pressed",String(b.dataset.tab===view));
    byId("project-position").textContent = (projects.indexOf(project) + 1) + " / " + projects.length;
    restartTimer();
    content.replaceChildren();
    if(view==="data")data();else if(view==="output")output();else notebook();
  }
  // Derive menu buttons from the catalog. Adding a notebook needs no HTML changes.
  const menu=document.querySelector(".project-menu");
  for(const project of financeCollection.projects){
    const button=make("button");
    button.type="button";
    button.dataset.project=project.key;
    button.setAttribute("aria-controls","notebook-view");
    button.append(make("small",project.method),make("strong",project.title));
    menu.append(button);
  }
  for(const b of document.querySelectorAll("[data-project]"))b.onclick=()=>{
    const target="#projects/"+b.dataset.project;
    if(location.hash!==target)location.hash=target;
    else openProject(b.dataset.project);
  };
  for(const b of document.querySelectorAll("[data-tab]"))b.onclick=()=>{view=b.dataset.tab;render();};
  byId("get-notebook").onclick=()=>download(project.filename,JSON.stringify(project.notebook,null,1),"application/x-ipynb+json");
  byId("get-data").onclick=()=>project.dataset && download(project.dataset.name,project.dataset.text,"text/csv");
  window.addEventListener("resize",()=>{
    const chart=content.querySelector("canvas");
    if(chart&&!byId("projects").hidden)paintFinanceChart(chart,project.chart);
  });
  return {open: openProject};
})();
