(function(){"use strict";
var root=document.getElementById("nb");if(!root){return;}
var T={summer:["Arriving in summer? ","/new-resident-checklist/","Start the deadline checklist"],fall:["Arriving in fall? ","/where-to-live-near-denver/","See where to live"],winter:["Arriving in winter? ","/altitude-and-weather/","Read up on altitude and snow"],spring:["Arriving in spring? ","/colorado-home-insurance-hail-and-wildfire/","Check hail coverage first"]};
var bs=[].slice.call(root.querySelectorAll("button")),tip=document.getElementById("nb-tip"),f=document.getElementById("nb-f"),st=["Texas","California","Florida","Arizona","Illinois","New York","anywhere"],calm=window.matchMedia("(prefers-reduced-motion: reduce)").matches,touched=false,i=0;
function set(k){root.classList.remove("summer","fall","winter","spring");root.classList.add(k);bs.forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-k")===k));});tip.textContent=T[k][0];var a=document.createElement("a");a.href=T[k][1];a.textContent=T[k][2];tip.appendChild(a);}
function pop(){root.classList.remove("open");setTimeout(function(){root.classList.add("open");},650);}
bs.forEach(function(b){b.addEventListener("click",function(){touched=true;set(b.getAttribute("data-k"));if(!calm){pop();}});});
if(calm){root.classList.add("open");f.textContent="anywhere";return;}
setTimeout(function(){root.classList.add("open");},350);
var tm=setInterval(function(){f.textContent=st[++i%st.length];if(i>=st.length-1){clearInterval(tm);}},2100);
var o=["fall","winter","spring","summer"],n=0;(function nx(){setTimeout(function(){if(touched||document.hidden){return;}set(o[n++]);if(n<o.length){nx();}},4800);})();
})();
