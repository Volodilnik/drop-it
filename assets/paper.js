// Paper colours from the lit edge through to the recessed fold.
const paperTones=[
 ['fffde4','bafbea','59dcca','13a8a6','087286','123f5c','83cfc6'],
 ['ffffda','dcffc4','86f2bb','16ca99','007969','073e52','ffd58a'],
 ['fffcea','e3fcff','85dcff','5191ed','4144ad','292360','65e9db'],
 ['fff6e2','ffe8ff','e9baff','b279e9','7742ac','41205f','ffbb8b'],
 ['fffcea','fff1af','ffda6d','ef9c2c','bc5620','70253a','ffbc73'],
 ['fffadf','ffebce','ffb89f','fb776e','c83061','662050','ffcc71'],
 ['fffde2','e0ffff','8eeafa','798cff','5947be','2f266d','ffd477']
]
let foldSerial=0
function origami(level,scene=-1){
 const id='fold'+(++foldSerial)+'-',tone=paperTones[level]||paperTones[0]
 const light=[6,10,11].includes(scene)?'c6efff':[1,5,7,9].includes(scene)?'ffe3ab':tone[0]
 const c=[light,...tone.slice(1)]
 let defs=''
 function grad(name,coords,steps){
  const [x,y,a,b]=coords
  defs+=`<linearGradient id="${id+name}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${a}" y2="${b}">${steps.map((s,i)=>`<stop offset="${i/(steps.length-1)}" stop-color="#${c[s]}"/>`).join('')}</linearGradient>`
 }
 grad('back',[21,24,90,90],[0,6,6,4,5])
 grad('under',[52,26,81,79],[1,2,4,5])
 grad('feather',[39,8,90,87],[0,1,2,3])
 grad('crease',[68,74,55,18],[4,3,2,1])
 grad('ridge',[72,81,88,31],[3,2,1,0])
 grad('root',[88,56,95,78],[3,4,5])
 grad('body',[76,80,85,101],[1,2,3,4])
 grad('breast',[135,49,103,91],[0,1,2,4])
 grad('throat',[120,55,130,73],[2,4,5])
 grad('tail',[20,140,79,81],[2,3,4,5])
 grad('point',[5,116,91,93],[0,2,3])
 grad('bill',[131,43,145,54],[0,6,4])
 const path=(d,f,attr='')=>`<path d="M${d}Z" fill="${typeof f==='number'?'#'+c[f]:'url(#'+id+f+')'}" ${attr}/>`
 const edge=(d,w=.65)=>`<path d="M${d}" fill="none" stroke="#${light}" stroke-width="${w}" stroke-opacity=".85"/>`
 const tip=level>=3?42:47
 const wing=`${tip} 5L119 64 69 85`
 const detail=Array.from({length:[1,2,3,4,5,4,5][level]},(_,j)=>{
  const t=(j+1)*.117,x=tip+(69-tip)*t,y=5+80*t
  return path(`${x} ${y}L119 64 ${x+1.6} ${y+5.25}`,'crease',`opacity="${.44+j*.08}"`)+edge(`${x} ${y}L119 64`,.48)
 }).join('')
 return `<svg class="paper" viewBox="0 0 160 144" aria-hidden="true"><defs>${defs}</defs>
 <g class="foldTail">
 ${path('18 140L83 74 110 86','tail')}${path('18 140L73 91 88 90','crease')}${edge('18 140L73 91',.45)}
 ${path('4 116L91 75 78 96','point')}${path('4 116L78 96 65 96','tail')}
 </g>
 <g class="foldFar">
 ${path('17 27L119 64 69 85','back')}
 ${path('17 27L86 67 69 85','under','opacity=".6"')}
 ${edge('17 27L119 64M17 27L86 67')}
 </g>
 ${path('47 96L119 64 133 43 143 54 109 87 73 100','body')}
 ${path('73 100L119 64 109 87','throat','opacity=".68"')}
 ${path('82 81L133 43 119 64','throat')}
 ${path('109 87L133 43 143 54','breast')}
 ${path('133 43L158 49 143 54','bill')}
 ${path('133 43L143 54 125 60',1)}
 ${path('143 54L158 49 141 49',4,'opacity=".57"')}
 ${edge('109 87L125 60 133 43 158 49M133 43L143 54')}
 <g class="foldShade" opacity=".34">${path('49 96L119 64 98 83 73 94',5)}</g>
 <g class="foldNear">
 ${path(wing,'feather')}
 ${path(`${tip} 5L119 64 78 52`,'ridge')}
 ${path(`${tip} 5L78 52 69 85`,'crease')}
 ${path('69 85L78 52 119 64','root')}
 ${path('69 85L90 67 119 64','body')}
 ${detail}
 <path d="M${wing}Z" class="foldLight" fill="#${light}" opacity=".085"/>
 ${edge(`${tip} 5L119 64 69 85M${tip} 5L78 52 119 64`,.82)}
 ${level>=3?path(`69 85L119 64 71 81`,6):''}
 </g>
 ${edge('4 116L69 85 119 64',.85)}
 </svg>`
}

// Rotate about the crease joining (69,85) and (119,64).
// Orthographic projection keeps both ends fixed through the stroke.
function hinge(angle,far){
 const length=Math.hypot(50,21),x=21/length,y=50/length
 const theta=angle*Math.PI/180
 const shrink=Math.cos(theta)-1,depth=Math.sin(theta)*(far?1:-1)*.34
 const u=x*shrink+y*depth,v=y*shrink-x*depth,r=69*x+85*y
 return `matrix(${1+u*x},${v*x},${u*y},${1+v*y},${-r*u},${-r*v})`
}
const flightAnimations=new Map()
function animatePaper(svg){
 if(!moving()||flightAnimations.has(svg))return
 const frames=Array.from({length:121},(_,i)=>{
  const t=i/120
  // Two strokes followed by a longer, gently rising glide.
  const beat=(p,width)=>Math.exp(-((Math.sin(Math.PI*(t-p))/width)**2))
  const stroke=beat(.19,.28)+.78*beat(.42,.27)
  return {stroke,lift:beat(.29,.34)+.65*beat(.52,.32),wave:Math.sin(t*2*Math.PI)}
 })
 const animations=[]
 function play(selector,frame){
  const node=svg.querySelector(selector)
  animations.push(node.animate(frames.map(frame),{duration:7900,iterations:Infinity}))
 }
 play('.foldNear',({stroke,wave})=>({transform:hinge(5+wave*4+stroke*53,false)}))
 play('.foldFar',({stroke,wave})=>({transform:hinge(8+wave*6+stroke*43,true)}))
 play('.foldTail',({lift,stroke})=>({transform:`rotate(${3*lift-2*stroke}deg)`}))
 play('.foldLight',({stroke,wave})=>({opacity:.08+.22*stroke+.045*wave}))
 play('.foldShade',({stroke})=>({opacity:.22+.51*stroke}))
 flightAnimations.set(svg,animations)
}
function stopPaper(svg){
 flightAnimations.get(svg)?.forEach(a=>a.cancel())
 flightAnimations.delete(svg)
}

