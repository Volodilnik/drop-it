const $=s=>document.querySelector(s)
const scenes=[[0,'Утренний туман',0],[1,'Первые лучи',5],[6,'Северное сияние',4]]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let pause=reduced.matches,scene=0,screen=0
function moving(){return !pause&&!document.hidden}
function syncMotion(){
 const bird=$('.bird svg')
 document.body.classList.toggle('still',!moving())
 if(moving())animatePaper(bird);else stopPaper(bird)
 $('#motion').textContent=pause?'▶':'Ⅱ'
 $('#motion').setAttribute('aria-label',pause?'Включить анимацию':'Приостановить анимацию')
}
function landscape(n){
 scene=(n+scenes.length)%scenes.length
 const [asset,title,tone]=scenes[scene]
 if($('.bird svg'))stopPaper($('.bird svg'))
 $('.bird').innerHTML=origami(tone,asset)
 $('.land').style.backgroundImage='url(assets/scene'+asset+'.webp)'
 $('#scene').textContent=title
 syncMotion()
}
landscape(0)
$('#prev').onclick=()=>landscape(scene-1)
$('#next').onclick=()=>landscape(scene+1)
$('#motion').onclick=()=>{pause=!pause;syncMotion()}
document.addEventListener('visibilitychange',syncMotion)
reduced.addEventListener('change',()=>{pause=reduced.matches;syncMotion()})
const slides=[
 [1,$('#desc').textContent],
 [3,'Посмотрите, в какие дни бывает сложнее, и сравните настроение за два месяца. В расчёт входят только дни с отметками.'],
 [2,'Укажите привычные расходы за день, неделю или месяц. Посмотрите, когда сэкономленной суммы может хватить на ваше желание.'],
 [4,'Если сейчас тяжело, попробуйте минуту дыхания или поставьте таймер, чтобы переждать тягу.'],
 [5,'Открывайте пейзажи и новые облики бумажной птицы. Даже если начать отсчёт заново, коллекция останется с вами.'],
 [7,'Вспомните, что удалось за неделю или месяц. Карточку с итогами можно отправить близким без названия цели и личных записей.']
]
const choices=[...document.querySelectorAll('.options button')]
function select(n){
 screen=n%choices.length
 choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===screen)))
 const [asset,text]=slides[screen]
 $('#shot').src='assets/screen'+asset+'.webp'
 $('#shot').alt=choices[screen].lastChild.textContent
 $('#desc').textContent=text
 const b=choices[screen],row=$('.options')
 row.scrollLeft+=b.getBoundingClientRect().left-row.getBoundingClientRect().left-10
}
choices.forEach((b,i)=>b.onclick=()=>select(i))
$('#more').onclick=()=>select(screen+1)
$('#zoom').onclick=()=>{
 $('dialog img').src=$('#shot').src
 $('dialog img').alt=$('#shot').alt
 $('dialog').showModal()
}
$('dialog').onclick=()=>$('dialog').close()
// Enable after the public listing has passed moderation.
const published=false
if(published){
 $('#store').href='https://www.rustore.ru/catalog/app/app.dropit.opora'
 $('#store span').textContent='Скачать в RuStore'
 $('#release').remove()
}else{
 $('#store').onclick=()=>$('#release').open=true
 if(location.hash==='#release')$('#release').open=true
}
