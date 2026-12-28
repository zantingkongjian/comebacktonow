const $=s=>document.querySelector(s)
const panel=$('#panel'),stage=$('#stage'),mist=$('#mist'),clock=$('#clock'),controls=$('#controls')
const scenes=[['fuji','富士山麓','林间鸟鸣'],['muir','穆尔森林','山涧溪声'],['rhine','莱茵瀑布','奔流瀑声'],['emei','峨眉山间','山野虫鸣']]
const communityURL='' // Add a verified group invitation here when available.
const email='wayzhizhilinsa@gmail.com'
const mail=subject=>'mailto:'+email+'?subject='+encodeURIComponent(subject)
let selected=scenes[0],timer,remaining,deadline,paused,mode,prev
const sound=new Audio()
sound.loop=true;sound.volume=.55
function button(label,fn,css='outline'){
 const b=document.createElement('button');b.className=css;b.textContent=label;b.onclick=fn;return b
}
for(const scene of scenes){
 const [id,title,subtitle]=scene
 const card=button('',()=>{selected=scene;start('nature',15)},'scene')
 card.innerHTML='<img alt="" src="'+id+'.jpg"><div><b>'+title+'</b><small>'+subtitle+'</small></div><span class="play"></span>'
 card.setAttribute('aria-label',title+'，'+subtitle+'，静看 15 秒')
 $('#scenes').append(card)
}
function popup(title,description,...items){
 $('#content').innerHTML='<h2 id="title">'+title+'</h2><p>'+description+'</p>'
 $('#content').append(...items)
 if(!panel.open)panel.showModal()
}
function link(text,href){
 const a=document.createElement('a');a.href=href;a.className='primary';a.textContent=text;return a
}
function showCommunity(){
 const invite=communityURL ? link('加入飞书群 ↗',communityURL)
  : link('发邮件申请入群 ↗',mail('申请加入微光用户交流群')+'&body='+encodeURIComponent('阿伟你好，我想加入微光用户交流群。开放外部入群后，请把邀请链接发到这个邮箱。'))
 const contact=link('给阿伟写信 ↗',mail('微光使用反馈'))
 contact.className='outline'
 const address=button('复制邮箱',copyEmail,'copy-address')
 const row=document.createElement('div')
 row.className='address'
 row.append(email,address)
 const preview=document.createElement('div')
 preview.className='challenge'
 preview.innerHTML='<strong>7 天少刷手机挑战</strong><br>今晚，试着提前 10 分钟放下手机。<br>把这段时间留给一首歌、一本书，或自己。'
 if(communityURL){
  const qr=new Image()
  qr.alt='用飞书扫码加入微光用户交流群'
  qr.className='group-code'
  qr.src='feishu.png'
  qr.onerror=()=>qr.remove()
  preview.append(qr)
 }
 popup('微光用户交流群','一起试试少刷手机的方法，也可以和我聊聊，你希望微光下次改什么。',preview,invite,contact,row)
 if(!communityURL)invite.before(Object.assign(document.createElement('small'),{className:'note',textContent:'飞书群暂未对外开放，可先发邮件申请。'}))
 invite.focus({preventScroll:true})
 panel.scrollTop=0
}
const actions={
 demo:beginDemo,
 focus:()=>popup('留一段时间给自己','选择专注时长。使用最近选择的风景，可随时开启环境音。网页计时不会锁定其他应用。',
 ...[5,15,25].map(n=>button(n+' 分钟',()=>start('focus',n*60)))),
 ios:()=>popup('在 iPhone 上体验微光','想试用应用守护和安睡时段？用接收邀请的邮箱发信，有名额时会收到 TestFlight 邀请。<br>'+email,link('申请 TestFlight 体验 ↗',mail('TestFlight 体验申请 · 微光')),button('复制邮箱',copyEmail)),
 community:showCommunity,
 privacy:()=>popup('隐私说明','网页体验无需注册，不上传你的擦拭轨迹或专注记录。资源馆打卡仅保存在当前浏览器，清除网站数据会移除记录。关闭页面后计时结束。邮件申请会通过你的邮件应用发送，只有发出后我们才能收到。'),
 nature:()=>start('nature',15), fog:()=>start('fog')
}
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=actions[b.dataset.action])
function stop(){
 clearInterval(timer);sound.pause();sound.removeAttribute('src');sound.load();prev=null;mode=''
}
for(const d of [stage,panel])d.querySelector('.close').onclick=()=>d.close()
stage.addEventListener('close',()=>{if(!stage.open)stop()})
function finish(){
 if(demo){stop();stage.close();offerPass();return}
 const wasFocus=mode==='focus';stop();stage.close()
 popup(wasFocus?'这段专注结束了':'还想继续刷吗？',wasFocus?'抬起头，看看远处，让眼睛休息一下。':'想一想，刚刚拿起手机是为了什么。',button(wasFocus?'休息一下':'先放下手机',()=>panel.close(),'primary'),button('再选一处风景',()=>{panel.close();location.hash='nature'}))
 if(wasFocus)$('#content').append(button('和大家一起少刷手机 →',showCommunity,'community-next'))
}
function tick(){
 if(paused)return
 remaining=Math.max(0,deadline-Date.now())
 const s=Math.ceil(remaining/1000)
 clock.textContent=mode==='focus'?String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'):s
 if(!remaining)finish()
}
function start(type,seconds,simulate=false){
 demo=simulate
 panel.close();stop();mode=type;paused=false
 stage.style.backgroundImage='url('+selected[0]+'.jpg)'
 mist.hidden=mode!=='fog';clock.textContent=''
 $('#activity').textContent=mode==='fog'?'轻轻擦开眼前的雾':mode==='focus'?'专注时光':selected[1]
 stage.showModal()
 if(demo)$('#activity').textContent+=' · 模拟体验'
 if(mode==='fog'){
  drawFog();controls.replaceChildren(button('一键散雾',clearFog));return
 }
 const toggle=button('暂停',()=>{
  if(!paused){tick();if(!mode)return;paused=true;toggle.textContent='继续';sound.pause()}
  else{paused=false;deadline=Date.now()+remaining;toggle.textContent='暂停';if(enabled)play()}
 })
 let enabled=false
 const audioBtn=button('开启声音',()=>{
  enabled=!enabled
  if(enabled)play();else{sound.pause();audioBtn.textContent='开启声音'}
 })
 function play(){
  if(!sound.hasAttribute('src'))sound.src=selected[0]+'.mp3'
  audioBtn.textContent='关闭声音'
  sound.play().catch(()=>{if(stage.open&&enabled&&!paused){enabled=false;audioBtn.textContent='重试声音'}})
 }
 controls.replaceChildren(toggle,audioBtn)
 deadline=Date.now()+seconds*1000;tick();timer=setInterval(tick,200)
}
document.addEventListener('visibilitychange',()=>{
 if(mode==='nature'&&document.hidden&&!paused)controls.firstChild.click()
})
const c=mist.getContext('2d')
function drawFog(){
 mist.width=480;mist.height=480;prev=null
 c.globalCompositeOperation='source-over'
 c.fillStyle='#9db7beee';c.fillRect(0,0,480,480)
 for(let i=0;i<70;i++){
  const x=Math.random()*480,y=Math.random()*480
  const g=c.createRadialGradient(x,y,0,x,y,100)
  g.addColorStop(0,i%2?'#ffffff50':'#27577344');g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-100,y-100,200,200)
 }
 c.globalCompositeOperation='destination-out'
}
function clearFog(){
 mode='clear';mist.hidden=true;$('#activity').textContent=selected[1]
 controls.replaceChildren(button(demo?'继续选择':'看好了',finish,'primary'))
}
function wipe(e){
 if(mode!=='fog')return
 const x=e.offsetX*480/mist.clientWidth,y=e.offsetY*480/mist.clientHeight
 c.lineWidth=80;c.lineCap='round';c.beginPath();c.moveTo(...(prev||[x,y]));c.lineTo(x+.01,y);c.stroke();prev=[x,y]
 const data=c.getImageData(0,0,480,480).data
 let clear=0
 for(let i=3;i<data.length;i+=4*97)if(data[i]<50)clear++
 if(clear>1100)clearFog()
}
mist.onpointerdown=e=>{mist.setPointerCapture(e.pointerId);wipe(e)}
mist.onpointermove=e=>{if(mist.hasPointerCapture(e.pointerId))wipe(e)}
mist.onlostpointercapture=()=>prev=null

// The website never requests Screen Time access or launches another app.
let demo=false, passTimer
async function copyEmail(e){
 const target=e.currentTarget
 try{await navigator.clipboard.writeText(email);target.textContent='已复制邮箱'}
 catch{target.textContent='请手动复制'}
}
function demoStep(title,body,...choices){
 clearInterval(passTimer)
 popup(title,body,...choices)
 const label=document.createElement('div')
 label.className='demo-label';label.textContent='睡前守护 · 网页模拟'
 $('#content').prepend(label)
 $('#content button, #content a')?.focus()
}
function beginDemo(){
 const app=button('',intercept,'mock')
 app.innerHTML='<span class="tile"><span class="play"></span></span>短视频'
 demoStep('晚上 11 点，准备睡了','你习惯性地想刷一会儿。点一下短视频图标，看看微光怎么做。<br>此处仅演示，不会打开或限制真实应用。',app)
}
function intercept(){
 demoStep('想好要看什么了吗？','可以先放下手机。还想打开的话，选一种方式停一下。',button('先不打开',rest,'primary'),button('擦开迷雾',()=>start('fog',0,true)),button('静看 15 秒',()=>start('nature',15,true)))
}
function offerPass(){
 demoStep('现在还需要打开吗？','临时放行结束后，微光会自动恢复守护。',button('先不打开',rest,'primary'),button('放行 5 分钟 · 模拟',simulatePass))
}
function simulatePass(){
 demoStep('暂时放行中','演示将 5 分钟缩短为 5 秒。<br><span class="simtime">05:00</span>',button('提前结束',locked))
 const end=Date.now()+5000
 passTimer=setInterval(()=>{
  const left=Math.ceil((end-Date.now())/1000)
  if(!panel.open||!$('.simtime')){clearInterval(passTimer);return}
  if(left<=0){locked();return}
  $('.simtime').textContent='0'+left+':00'
 },100)
}
function locked(){result('时间到，已恢复守护','模拟结束。下次打开短视频时，微光会再次提醒你。')}
function rest(){result('今晚就到这里','模拟结束。给自己留一点睡前的安静。')}
function result(title,body){
 demoStep(title,body,button('先休息',()=>panel.close(),'primary'),button('在 iPhone 上设置',actions.ios))
}
panel.addEventListener('close',()=>clearInterval(passTimer))
if(location.hash==='#community')showCommunity()
if(location.hash==='#iphone')actions.ios()
