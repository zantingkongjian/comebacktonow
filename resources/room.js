const $=s=>document.querySelector(s)
const tracks=[
 [
  "minute",
  "60 秒回到当下",
  "01:00",
  "fuji",
  [
   [
    0,
    "先松开手，把手机放在桌上，或者放在腿上。"
   ],
   [
    12,
    "先听一听，哪一个声音离你最近？"
   ],
   [
    24,
    "再听一听，更远一点的地方，有什么声音？"
   ],
   [
    38,
    "看一眼身边的光。它落在哪里？"
   ],
   [
    50,
    "接下来这一分钟，你想把它留给谁？"
   ]
  ]
 ],
 [
  "pause",
  "给大脑放个假",
  "03:00",
  "muir",
  [
   [
    0,
    "先把刚才那件事放在这里。三分钟后，你可以再回来。"
   ],
   [
    19,
    "感受一下，身体靠着椅背的地方。"
   ],
   [
    42,
    "听听水声。你听见水流里，那些细小的变化了吗？"
   ],
   [
    68,
    "如果刚才的念头又回来了，就让它在一旁待一会儿。"
   ],
   [
    92,
    "把目光移向远处。找一条你喜欢的线，慢慢看过去。"
   ],
   [
    119,
    "现在，留一点安静的时间给自己。"
   ],
   [
    149,
    "动一动手指，看看眼前的桌面。"
   ],
   [
    166,
    "回去以后，你想从哪件小事开始？选一件就好。"
   ]
  ]
 ],
 [
  "night",
  "睡前放下手机",
  "05:00",
  "emei",
  [
   [
    0,
    "今天就到这里吧。把手机放在一边。接下来，可以只听声音。"
   ],
   [
    22,
    "找一个舒服的姿势。感觉一下，身体和床接触的地方。"
   ],
   [
    47,
    "让额头松一点。牙齿轻轻分开，手心也慢慢松开。"
   ],
   [
    77,
    "听听夜里的声音。它们有时靠近，有时又远了。"
   ],
   [
    110,
    "如果想起明天要做的事，在心里对自己说，明天再来看看。"
   ],
   [
    147,
    "感觉一下呼吸。让它按自己的节奏来来去去。"
   ],
   [
    182,
    "想一想，今天有没有哪一刻，让你觉得很舒服？也许是一口热茶，也许是一阵风。"
   ],
   [
    218,
    "把那个瞬间，轻轻地放回今天。"
   ],
   [
    255,
    "现在，可以什么都不做了。"
   ],
   [
    282,
    "让夜晚慢慢安静下来。晚安。"
   ]
  ]
 ]
]
const audio=$('audio')
const slider=$('#seek'), toggle=$('#toggle'), mix=$('#mix')
let current, guided=true, generation=0, pending=0
const format=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function refresh(){
 if(!current)return
 const running=!audio.paused&&!audio.ended
 toggle.setAttribute('aria-label',running?'暂停':'播放')
 toggle.classList.toggle('playing',running)
 document.querySelectorAll('.track').forEach((el,i)=>{
  const active=current===tracks[i]
  el.setAttribute('aria-pressed',String(active))
  el.classList.toggle('playing',active&&running)
  el.setAttribute('aria-label',(active&&running?'暂停':'播放')+tracks[i][1])
 })
}
function sync(){
 if(!current)return
 const t=audio.currentTime||pending
 slider.value=t
 slider.style.setProperty('--pos',slider.value/slider.max*100+'%')
 $('#now').textContent=format(t)
 slider.setAttribute('aria-valuetext',format(t)+' / '+format(+slider.max))
 const cue=current[4].filter(([time])=>time<=t).pop()
 if(cue&&$('#cue').textContent!==cue[1])$('#cue').textContent=cue[1]
}
function play(){
 const token=generation
 $('#status').textContent=''
 audio.play().catch(e=>{if(token===generation&&e.name!=='AbortError')$('#status').textContent='播放未开始，请点播放重试，或展开引导词。'})
}
function loadTrack(position,resume){
 generation++
 audio.pause()
 pending=position
 audio.src=current[0]+(guided?'-voice':'')+'.mp3'
 audio.preload='auto'
 audio.load()
 mix.setAttribute('aria-pressed',String(!guided))
 $('#narration').setAttribute('aria-pressed',String(guided))
 $('#status').textContent=''
 if(resume)play()
 refresh();sync()
}
audio.onloadedmetadata=()=>{
 if(pending)audio.currentTime=pending
 pending=0;sync()
}
audio.onwaiting=()=>{if(!audio.paused)$('#status').textContent='正在缓冲…'}
audio.onplaying=()=>$('#status').textContent=''
audio.onerror=()=>{$('#status').textContent='音频暂时无法加载。请重试或切换音轨。';refresh()}
audio.onplay=audio.onpause=refresh
audio.ontimeupdate=sync
audio.onended=()=>{refresh();$('#status').textContent='练习结束。可以把手机放下了。'}
function pauseOrPlay(){
 if(audio.error)loadTrack(0,true)
 else if(audio.paused)play()
 else audio.pause()
}
toggle.onclick=pauseOrPlay
function changeMix(next){
 if(guided===next)return
 guided=next
 loadTrack(audio.ended?0:audio.currentTime||pending,!audio.paused)
}
mix.onclick=()=>changeMix(false)
$('#narration').onclick=()=>changeMix(true)
function seek(t){
 t=Math.min(+slider.max,Math.max(0,t))
 if(audio.readyState)audio.currentTime=t
 else pending=t
 sync()
}
slider.oninput=()=>seek(+slider.value)
$('#back').onclick=()=>seek(+slider.value-10)
$('#forward').onclick=()=>seek(+slider.value+10)
tracks.forEach(track=>{
 const [id,title,duration,image,cues]=track
 const card=document.createElement('button')
 card.className='track'
 card.style.setProperty('--image','url(../'+image+'.jpg)')
 card.innerHTML='<i aria-hidden="true"></i><span>'+duration+'　·　'+({fuji:'林间鸟鸣',muir:'山涧溪流',emei:'山野虫鸣'})[image]+'</span><b>'+title+'</b>'
 card.setAttribute('aria-pressed','false')
 card.setAttribute('aria-label','播放'+title)
 card.onclick=()=>{
  if(current===track){pauseOrPlay();return}
  current=track
  $('#player').hidden=false
  $('#player h3').textContent=title
  slider.max=parseInt(duration)*60
  $('#end').textContent=format(+slider.max)
  $('#script').replaceChildren(...cues.map(([t,line])=>{
   const row=document.createElement('button')
   row.textContent=format(t)+'　'+line
   row.onclick=()=>{seek(t);play()}
   return row
  }))
  $('#player details').open=false
  loadTrack(0,true)
  $('#player').scrollIntoView({block:'nearest'})
 }
 $('#tracks').append(card)
})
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
