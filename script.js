// Simplified for demo: black → text lift → slideshow mask → reveal center → fullscreen → fade black
const $ = s=>document.querySelector(s), c=$("#stage"),ctx=c.getContext("2d"),W=c.width,H=c.height;
const form=$("#controlsForm"),a=$("#downloadLink");
let imgs=[],start=0,raf,recorder,recChunks=[];
const easeOut=t=>1-Math.pow(1-t,3);
function drawImg(img){if(!img)return;const s=Math.max(W/img.width,H/img.height);ctx.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2,img.width*s,img.height*s);}
function drawText(t,y,a=1){ctx.save();ctx.globalAlpha=a;ctx.fillStyle="#fff";ctx.font="900 160px Arial";ctx.textAlign="center";ctx.fillText(t,W/2,y);ctx.restore();}
function revealRect(p,w0,h0){ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="destination-out";const w=w0+(W-w0)*p,h=h0+(H-h0)*p;ctx.fillRect((W-w)/2,(H-h)/2,w,h);ctx.restore();}
async function filesToImgs(fs){return Promise.all([...fs].map(f=>createImageBitmap(f)));}
function render(p,t){const e=(t-start)/1000,{text,speed,lift,hold,mask,trans,total,fade}=p;const i=imgs[Math.floor((t-start)/speed)%imgs.length];
ctx.fillStyle="#000";ctx.fillRect(0,0,W,H);if(e<=lift){drawText(text,H*(1-0.5*easeOut(e/lift)));}
else if(e<=lift+hold){drawText(text,H/2);}
else if(e<=lift+hold+mask){if(i){drawImg(i);ctx.globalCompositeOperation="destination-in";drawText(text,H/2);ctx.globalCompositeOperation="source-over";}}
else if(e<=lift+hold+mask+trans){if(i)drawImg(i);revealRect((e-(lift+hold+mask))/trans,300,160);}
else if(e<total-fade){if(i)drawImg(i);}else if(e<=total){if(i)drawImg(i);ctx.fillStyle=`rgba(0,0,0,${(e-(total-fade))/fade})`;ctx.fillRect(0,0,W,H);}if(e<total)raf=requestAnimationFrame(ts=>render(p,ts));else if(recorder)recorder.stop();}
form.onsubmit=async ev=>{ev.preventDefault();imgs=await filesToImgs($("#fileInput").files);start=performance.now();const p={text:$("#cityInput").value||"Cidade",speed:+$("#speedInput").value||100,lift:+$("#liftSec").value||1,hold:+$("#holdWhite").value||0.5,mask:+$("#maskSlide").value||1,trans:+$("#transitionSec").value||0.8,total:+$("#totalSec").value||10,fade:+$("#finalFade").value||1.2};if($("#recordToggle").checked){const stream=c.captureStream(30);recorder=new MediaRecorder(stream,{mimeType:"video/webm"});recorder.ondataavailable=e=>recChunks.push(e.data);recorder.onstop=()=>{a.href=URL.createObjectURL(new Blob(recChunks,{type:"video/webm"}));a.classList.remove("hidden");};recorder.start();}raf=requestAnimationFrame(ts=>render(p,ts));};