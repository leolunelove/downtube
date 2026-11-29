'use strict';
const $ = (selector, scope=document) => scope.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {entry.target.classList.add('in-view');observer.unobserve(entry.target);}
  }), {threshold:0.08});
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}
const demo = $('.mac-window'), format = $('#demo-format'), quality = $('#demo-quality');
const action = $('#demo-download'), actionLabel = $('.action-label'), demoStatus = $('#demo-status');
const job = $('.job-status'), jobLabel = $('#job-label'), output = $('.output-file');
let phase='ready', fraction=0, run=0, animation=0;
function setPhase(next) {
  phase=next;demo.dataset.state=next;job.hidden=!['saving','paused'].includes(next);
  action.disabled=next==='loading';
  actionLabel.textContent=next==='saved'?'Saved':next==='saving'?'Pause':next==='paused'?'Resume':'Download';
  jobLabel.textContent=next==='paused'?'Download paused':`Saving ${format.value==='mp3'?'audio':'video'}`;
  demoStatus.textContent=next==='saved'?'Saved to Downloads':next==='paused'?'Paused':next==='saving'?`${Math.floor(fraction)}%`:format.value==='mp3'?'≈ 7 MB':'≈ 42 MB';
  $('#demo-announcement').textContent=next==='saved'?'Preview download complete':next==='saving'?'Preview download started':next==='paused'?'Preview paused':next==='loading'?'Reading example video details':'';
  output.classList.toggle('visible',next==='saved');
  output.setAttribute('aria-hidden',String(next!=='saved'));
}
function resetDemo(){run++;cancelAnimationFrame(animation);fraction=0;demo.style.setProperty('--fraction','0');setPhase('ready');}
async function loadDemo(auto=false){resetDemo();const id=run;setPhase('loading');await new Promise(resolve=>setTimeout(resolve,reduced?80:650));if(id!==run)return;setPhase('ready');if(auto){await new Promise(resolve=>setTimeout(resolve,reduced?80:550));if(id===run)startDemo();}}
function startDemo(){
  if(phase==='saved'){resetDemo();return;}
  if(phase==='saving'){setPhase('paused');return;}
  if(phase==='paused'){setPhase('saving');return;}
  setPhase('saving');fraction=0;const id=++run;let last=performance.now();
  function tick(now){if(id!==run)return;const dt=Math.min(100,now-last);last=now;if(phase==='saving'){fraction=Math.min(100,fraction+dt/38);demo.style.setProperty('--fraction',fraction.toFixed(3));demoStatus.textContent=`${Math.floor(fraction)}%`;}
    if(fraction>=100){setPhase('saved');return;}animation=requestAnimationFrame(tick);}
  animation=requestAnimationFrame(tick);
}
action.addEventListener('click',startDemo);$('#cancel-demo').addEventListener('click',resetDemo);
$('#paste-demo').addEventListener('click',()=>loadDemo());$('#replay-demo').addEventListener('click',()=>loadDemo(true));
$('#see-demo').addEventListener('click',()=>{$('#app-preview').scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});loadDemo(true);});
const formatData={mp4:{headline:'For the flight<br>home.',description:'Save the video as an MP4, ready to watch when you’re away from a connection. Choose the quality that fits.',tag:'THE WHOLE PICTURE',detail:'H.264 video · AAC audio',label:'VIDEO FILE'},mp3:{headline:'For the long<br>way home.',description:'Keep just the audio as an MP3. A talk, an interview, something worth another listen. Choose a bitrate from 128 to 320 kbps.',tag:'JUST THE AUDIO',detail:'128–320 kbps · MP3 audio',label:'AUDIO FILE'}};
function syncQualityWidth(){quality.style.width=(quality.selectedOptions[0].textContent.length*6+22)+'px';}
syncQualityWidth();
function chooseFormat(value){resetDemo();format.value=value;quality.replaceChildren(...(value==='mp3'?['256 kbps','320 kbps','192 kbps','128 kbps']:['1080p','720p','Best available']).map(text=>{const el=document.createElement('option');el.textContent=text;return el;}));
  syncQualityWidth();const d=formatData[value];$('.format-art').dataset.format=value;$('#format-tag').textContent=d.tag;$('#format-headline').innerHTML=d.headline;$('#format-description').textContent=d.description;$('#format-detail').textContent=d.detail;$('#large-extension').textContent='.'+value;$('#format-file-label').textContent=d.label;
  document.querySelectorAll('[data-format]').forEach(button=>{if(button.tagName==='BUTTON')button.setAttribute('aria-pressed',String(button.dataset.format===value));});
  $('.file-icon',output).textContent=value.toUpperCase();$('strong',output).textContent='A moment on the coast.'+value;demoStatus.textContent=value==='mp3'?'≈ 7 MB':'≈ 42 MB';
}
format.addEventListener('change',()=>chooseFormat(format.value));quality.addEventListener('change',()=>{resetDemo();syncQualityWidth();});
document.querySelectorAll('button[data-format]').forEach(button=>button.addEventListener('click',()=>chooseFormat(button.dataset.format)));
const settings=$('.preview-settings');$('.more').addEventListener('click',()=>{settings.hidden=!settings.hidden;$('.more').setAttribute('aria-expanded',String(!settings.hidden));});$('#close-preview-settings').addEventListener('click',()=>{settings.hidden=true;$('.more').setAttribute('aria-expanded','false');});
const dialog=$('#download-dialog'),startButton=$('#start-download');let downloadController=null;
document.querySelectorAll('[data-get-app]').forEach(button=>button.addEventListener('click',()=>dialog.showModal()));
function closeDownload(){if(downloadController)downloadController.abort();dialog.close();}
$('.dialog-close').addEventListener('click',closeDownload);dialog.addEventListener('cancel',()=>downloadController?.abort());
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDownload();});
function hex(bytes){return Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');}
async function downloadInstaller(){
  if(downloadController)return;
  const controller=new AbortController();downloadController=controller;
  const progress=$('.download-progress'),track=$('.download-track'),fill=$('.download-track>span'),label=$('#download-progress-label'),error=$('.download-error');
  progress.hidden=false;error.hidden=true;fill.style.width='0%';track.setAttribute('aria-valuenow','0');label.textContent='Preparing your download…';startButton.disabled=true;startButton.textContent='Preparing your download…';let received=0;
  try{
    const response=await fetch('downloads/release.json',{signal:controller.signal});if(!response.ok)throw new Error('The download is unavailable.');const release=await response.json();
    if(!Array.isArray(release.parts)||release.parts.length>20||!Number.isSafeInteger(release.size)||release.size<1||release.size>500000000)throw new Error('The download information is invalid.');
    const parts=[];
    for(const part of release.parts){
      if(!/^installer-[0-9]{2}\.bin$/.test(part.name))throw new Error('The download information is invalid.');
      const chunkResponse=await fetch('downloads/'+part.name+'?sha='+part.sha256,{signal:controller.signal});if(!chunkResponse.ok)throw new Error('The download couldn’t finish. Please try again.');
      const reader=chunkResponse.body?.getReader();let chunks=[];let size=0;
      if(reader){while(true){const {value,done}=await reader.read();if(done)break;chunks.push(value);size+=value.byteLength;received+=value.byteLength;const percent=Math.min(98,Math.floor(received/release.size*100));fill.style.width=percent+'%';track.setAttribute('aria-valuenow',String(percent));label.textContent=`Preparing your download · ${percent}%`;}}else{const bytes=await chunkResponse.arrayBuffer();chunks=[bytes];size=bytes.byteLength;received+=size;}
      if(size!==part.size)throw new Error('The download was interrupted. Please try again.');
      const blob=new Blob(chunks);if(hex(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))!==part.sha256)throw new Error('The download couldn’t be verified. Please try again.');parts.push(blob);
    }
    if(received!==release.size)throw new Error('The download was interrupted. Please try again.');
    label.textContent='Finishing your download…';const installer=new Blob(parts,{type:'application/x-apple-diskimage'});
    if(hex(await crypto.subtle.digest('SHA-256',await installer.arrayBuffer()))!==release.sha256)throw new Error('The download couldn’t be verified. Please try again.');
    if(controller.signal.aborted)throw new DOMException('Aborted','AbortError');
    const url=URL.createObjectURL(installer);const anchor=document.createElement('a');anchor.href=url;anchor.download='Downtube-1.3.0-mac.dmg';anchor.hidden=true;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    fill.style.width='100%';track.setAttribute('aria-valuenow','100');label.textContent='Your Mac preview is ready. Check your downloads.';startButton.textContent='Download again';
  }catch(e){if(e.name==='AbortError'){progress.hidden=true;startButton.textContent='Download the Mac preview';}else{error.hidden=false;error.textContent=e.message||'The download couldn’t finish. Please try again.';startButton.textContent='Try again';}}
  finally{startButton.disabled=false;downloadController=null;}
}
startButton.addEventListener('click',downloadInstaller);
