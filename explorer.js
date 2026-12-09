(() => {
"use strict";
const byId = id => document.getElementById(id);

const navTitles = {home:"Home", projects:"Projects", lab:"AI lab", skills:"Technical Skills", connect:"Connect"};
// Search uses section anchors and the same catalog as the notebook menu.
const entries = [
  ["Home","Page","home","rotating red wireframe"],
  ["Projects","Page","projects","finance notebooks Python data output"],
  ["AI lab","Page","lab","interactive experiments"],
  ["Technical Skills","Section","skills",Object.entries(profile.technicalSkills).flat(2).join(" ")+" natural language processing user interface user experience"],
  ["Connect","Section","connect",[profile.university, profile.degree, ...profile.specializations, "GitHub LinkedIn CV education"].join(" ")],
  ...financeCollection.projects.map(p=>[p.title,"Notebook","projects/"+p.key,p.method+" "+p.description]),
  ["Vector similarity","Experiment","lab/vector","cosine direction algebra"],
  ["Decision boundaries","Experiment","lab/boundary","classifier threshold"],
  ["Activation functions","Experiment","lab/activation","sigmoid neural networks"]
];

const finder=byId("finder"),query=byId("query"),matches=byId("matches");
// Match every typed word, then build links to the matching sections or notebooks.
function renderMatches(){
  const terms=query.value.trim().toLowerCase().split(/\s+/);
  const found=entries.filter(row=>terms.every(word=>row.join(" ").toLowerCase().includes(word)));
  matches.replaceChildren(...found.map(([title,kind,target])=>{
    const link=document.createElement("a"),tag=document.createElement("small");
    link.href="#"+target;tag.textContent=kind;link.append(title,tag);
    link.onclick=()=>{finder.close();if(location.hash==="#"+target)renderRoute();};
    return link;
  }));
  byId("empty-find").hidden=found.length>0;
}
function openSearch(){
  if(finder.open||byId("experiment").open||byId("cv").open)return;
  query.value="";renderMatches();finder.showModal();query.focus();
}
byId("open-find").onclick=openSearch;byId("close-find").onclick=()=>finder.close();
finder.addEventListener("click",event=>{
  if(event.target!==finder)return;
  const r=finder.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)finder.close();
});
query.oninput=renderMatches;
query.onkeydown=event=>{
  if(event.key==="Enter"&&matches.firstElementChild){event.preventDefault();matches.firstElementChild.click();}
};
window.addEventListener("keydown",event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){
    event.preventDefault();if(finder.open)finder.close();else openSearch();
  }
});


const links=Array.from(document.querySelectorAll("header nav a"));
// Highlight the last section whose heading has reached the sticky header.
function markSection(){
  let active=links[0];
  for(const link of links){
    if(byId(link.hash.slice(1)).getBoundingClientRect().top<=140)active=link;
  }
  for(const link of links){
    if(link===active)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
}
// Resolve deep links when a visitor selects a search result or uses Back/Forward.
function renderRoute(){
  // Keep older About bookmarks useful after renaming that section to Connect.
  if (location.hash === "#about") {
    location.replace("#connect");
    return;
  }
  const [section,detail]=location.hash.slice(1).split("/");
  if(section==="projects" && detail){
    const known=financeCollection.projects.some(project=>project.key===detail);
    if(known)financeViewer.open(detail);
  }
  if(detail && Object.hasOwn(navTitles,section)){
    byId(section).scrollIntoView({block:"start"});
  }
  if(section==="lab" && ["activation","boundary","vector"].includes(detail) && !byId("experiment").open){
    document.querySelector('[data-lab="'+detail+'"]').click();
  }
  markSection();
}
// Keep content visible at rest. Replay each entrance when it returns to the viewport.
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const activeEntrances = new WeakMap();
function enter(element, delay = 0, sideways = false) {
  if (!element.animate) return;
  activeEntrances.get(element)?.cancel();
  const start = sideways ? "translateX(-34px)" : "translateY(36px)";
  const effect = element.animate([
    { opacity: 0.08, transform: start },
    { opacity: 1, transform: "translate(0, 0)" }
  ], { duration: 900, delay, easing: "cubic-bezier(.16,.78,.25,1)", fill: "backwards" });
  activeEntrances.set(element, effect);
}

function animateIntro() {
  const header = document.querySelectorAll("header .brand, header nav a, header .find-button");
  header.forEach((item, index) => enter(item, index * 70));
  const hero = document.querySelectorAll("#home .intro > *, #home .stage");
  hero.forEach((item, index) => enter(item, 160 + index * 110, item.matches("h1, .stage")));
}
function startEntrances() {
  if (!motionPreference.matches && !window.location.hash) animateIntro();
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || motionPreference.matches) continue;
      const item = entry.target;
      enter(item, 0, item.matches(".section-title"));
      if (item.matches(".technical-row, .socials")) {
        item.querySelectorAll("li, button, a").forEach((child, i) => enter(child, 70 + i * 50));
      }
    }
  }, { rootMargin: "0px 0px -5% 0px" });
  const targets = "main .section-title, main .section-copy, .workbench, .cards > .card, #skills .technical-row, #connect dl > div, #connect .skill-group, #connect .socials, footer .wrap";
  document.querySelectorAll(targets).forEach(item => observer.observe(item));
}
if (document.readyState === "complete") startEntrances();
else window.addEventListener("load", startEntrances, { once: true });
financeViewer.open(financeCollection.projects[0].key);
window.addEventListener("hashchange",()=>renderRoute());
window.addEventListener("scroll",markSection,{passive:true});
renderRoute();
})();
