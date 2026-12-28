const $=s=>document.querySelector(s)
const tracks=[
 ['minute','60 秒回到当下','01:00','fuji',[
 [0,'把手放松。让手机靠在桌上，或者轻轻放在腿上。'],
 [12,'先听一听，哪一个声音离你最近？'],
 [24,'再听一听，更远一点的地方，有什么声音？'],
 [38,'看一眼身边的光。它落在哪里？'],
 [50,'接下来这一分钟，你想把它留给谁？']]],
 ['pause','给大脑放个假','03:00','muir',[
 [0,'先把刚才那件事放在这里。三分钟后，你可以再回来。'],
 [19,'感觉一下，椅子是怎么托住你的。让肩膀歇一歇。'],
 [42,'听一会儿水声。试着找到水流里，一点细小的变化。'],
 [68,'如果刚才的念头又回来了，就让它在一旁待一会儿。'],
 [92,'把目光移向远处。找一条你喜欢的线，慢慢看过去。'],
 [119,'现在，留一点安静的时间给自己。'],
 [149,'动一动手指，看看眼前的桌面。'],
 [166,'回去以后，先做哪一件小事？选一件就好。']]],
 ['night','睡前放下手机','05:00','emei',[
 [0,'今天就到这里吧。把手机放在一边。接下来，可以只听声音。'],
 [22,'找一个舒服的姿势。感觉一下，身体和床接触的地方。'],
 [47,'让额头松一点。牙齿轻轻分开，手心也慢慢松开。'],
 [77,'听听夜里的声音。它们有时靠近，有时又远了。'],
 [110,'如果想起明天要做的事，在心里对自己说，明天再来看看。'],
 [147,'感觉一下呼吸。让它按自己的节奏来来去去。'],
 [182,'想想今天一个很小的瞬间。也许是一口热茶，或走在路上的一阵风。'],
 [218,'把那个瞬间，轻轻地放回今天。'],
 [255,'现在，可以什么都不做了。'],
 [282,'让夜晚慢慢安静下来。晚安。']]]
]
const audio=$('audio')
let current
tracks.forEach(track=>{
 const [id,title,duration,image,cues]=track
 const card=document.createElement('button')
 card.className='track'
 card.style.setProperty('--image','url(../'+image+'.jpg)')
 card.innerHTML='<i aria-hidden="true">▶</i><span>'+duration+'</span><b>'+title+'</b>'
 card.setAttribute('aria-pressed','false')
 card.onclick=()=>{
  if(current===track){if(audio.paused)play();else audio.pause();return}
  audio.pause()
  current=track
  $('#player').hidden=false
  $('#player h3').textContent=title
  $('#script').replaceChildren(...cues.map(([,line])=>Object.assign(document.createElement('p'),{textContent:line})))
  $('#player details').open=false
  document.querySelectorAll('.track').forEach(t=>t.setAttribute('aria-pressed',String(t===card)))
  audio.src=id+'.mp3'
  $('#cue').textContent=cues[0][1]
  play()
  $('#player').scrollIntoView({block:'nearest'})
 }
 $('#tracks').append(card)
})
function play(){
 $('#status').textContent=''
 audio.play().catch(e=>{if(e.name!=='AbortError')$('#status').textContent='暂时无法播放，请重试，或展开引导词阅读。'})
}
audio.ontimeupdate=()=>{if(current)$('#cue').textContent=current[4].filter(([t])=>t<=audio.currentTime).pop()[1]}
audio.onplay=audio.onpause=()=>document.querySelectorAll('.track').forEach(t=>t.querySelector('i').textContent=t.getAttribute('aria-pressed')==='true'&&!audio.paused?'Ⅱ':'▶')
audio.onended=()=>{$('#status').textContent='练习结束。可以把手机放下了。'}
const senses=[
 ['看见五样东西','让目光慢慢移动。找五样看得见的东西，默念它们的名字。'],
 ['感受四处触碰','留意衣领、指尖、脚底或椅背。哪里温暖？哪里柔软？'],
 ['听见三种声音','从远到近，分辨三种声音。听不清也没关系。'],
 ['闻到两种气味','留意周围熟悉的气味。也可以回忆两种喜欢的香味。'],
 ['留意一种味道','感受嘴里留下的味道，或喝一小口水。'],
 ['你回来了','看看周围。现在，你想把注意力放在哪里？']
]
let step=-1
function advance(){
 audio.pause()
 step=(step+1)%senses.length
 $('#prompt').textContent=senses[step][0]
 $('#hint').textContent=senses[step][1]
 $('#orb').textContent=step===5?'✦':5-step
 $('#next').textContent=step===5?'再来一次':step===4?'完成练习':'下一步'
 $('#skip').hidden=step===5
}
$('#skip').onclick=$('#next').onclick=advance
const key='weiguang.week.1'
let saved=[]
try{const list=JSON.parse(localStorage.getItem(key));if(Array.isArray(list))saved=list}catch{}
function update(){
 const checked=[...document.querySelectorAll('#days input')].map(el=>el.checked)
 $('#progress').textContent='已完成 '+checked.filter(Boolean).length+' / 7'
 return checked
}
days.forEach(([title,task],index)=>{
 const row=document.createElement('label')
 row.innerHTML='<input type="checkbox"><span><b>第 '+(index+1)+' 天　'+title+'</b><small>'+task+'</small></span>'
 row.firstChild.checked=saved[index]===true
 row.onchange=()=>{const checked=update();try{localStorage.setItem(key,JSON.stringify(checked))}catch{$('#save').textContent='当前浏览器无法保存进度，可以下载手册记录。'}}
 $('#days').append(row)
})
update()
tips.forEach(([name,tip])=>$('#tips').append(Object.assign(document.createElement('li'),{textContent:name+' · '+tip})))
$('#share').onclick=async()=>{
 const url='https://comebacktonow.com/resources/'
 try{
  if(navigator.share)return await navigator.share({title:document.title,url})
  await navigator.clipboard.writeText(url)
  $('#notice').textContent='链接已复制'
 }catch(e){if(e.name!=='AbortError')$('#notice').textContent=url}
}
// Optional local accessibility read-aloud. No text is sent to a speech service.
const synth=window.speechSynthesis
if(synth&&window.SpeechSynthesisUtterance){
 const read=$('#speak')
 let voice,enabled=false,last=-1
 function loadVoices(){
  voice=synth.getVoices().find(v=>v.localService&&/^zh[-_](CN|Hans)/i.test(v.lang))
  read.hidden=!voice
 }
 loadVoices()
 synth.addEventListener('voiceschanged',loadVoices)
 function silence(){if(enabled)synth.cancel();last=-1}
 function speak(){
  if(!enabled||!voice||!current||audio.paused||audio.seeking)return
  const cues=current[4]
  const i=cues.filter(([time])=>time<=audio.currentTime).length-1
  if(i<0||i===last)return
  last=i
  const line=new SpeechSynthesisUtterance(cues[i][1])
  line.lang='zh-CN';line.voice=voice;line.rate=.85
  line.onerror=e=>{if(enabled&&!['canceled','interrupted'].includes(e.error))$('#voiceHint').textContent='朗读暂不可用，请看同步文字。'}
  synth.cancel();synth.speak(line)
 }
 read.onclick=()=>{
  if(enabled)silence()
  enabled=!enabled
  read.setAttribute('aria-pressed',String(enabled))
  read.textContent=enabled?'关闭设备朗读':'开启设备朗读'
  $('#voiceHint').textContent=enabled?'使用本机普通话语音，播放时朗读':'自然声 · 同步文字引导'
  speak()
 }
 for(const name of ['pause','seeking','emptied'])audio.addEventListener(name,silence)
 for(const name of ['play','timeupdate','seeked'])audio.addEventListener(name,speak)
 window.addEventListener('pagehide',silence)
}
