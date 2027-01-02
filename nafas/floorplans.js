// Metres, north (+Y) up. These viewports are independent of the collision
// grid: walking through a door changes the drawing without snapping the eye.
import {atlasBounds} from './alignment.js'
export const districtMap={id:'plan',src:'data/plan.webp',bounds:atlasBounds,diameter:85}
const sheets=new Map(),ground=[]
function define(id,ar,en,z,bounds,diameter,areas=[]){
 const sheet={id,ar,en,z,bounds,diameter,src:'data/floor-'+id+'.webp'+(id.startsWith('level')?'?v=111':''),areas}
 sheets.set(id,sheet)
 if(areas.length)ground.push(sheet)
}
define('arcade','رواق الفندق','Hotel arcade',.02,[-374,7,72,108],22,[[-367,48,-342,111],[-333,10,-306,76]])
define('hotel0','الفندق · الأرضي','Hotel · Ground',.02,[-458,151,21,18],14,[[-454,154,-441.8,165.94]])
define('hotel1','الفندق · الأول','Hotel · First',3.65,[-458,151,21,18],14)
define('level0','مركز التراث · الأرضي','Heritage centre · Ground',.8,[331,-45,93,70],27,[
 [339,-34,387,9.8],[337,5,369,18.9],[382,-37.2,415.5,8]
])
define('level-4','مركز التراث · السرداب','Heritage centre · Lower level',-3.2,[330,-137,95,158],29)
for(const [i,ar,en] of [[1,'الأول','First'],[2,'الثاني','Second'],[3,'الثالث','Third'],[4,'الرابع','Fourth'],[5,'الخامس','Fifth']])
 define('level'+(i*4),'مركز التراث · '+ar,'Heritage centre · '+en,.8+i*4,i>3?[382,-22,39,34]:[331,-44,93,68],25)
define('annex','الجناح النهري · الأرضي','River wing · Ground',.02,[330,-126,96,84],25,[[342.4,-124,414.6,-43.25]])
define('diwan0','الدفتردار · الأرضي','Daftardar · Ground',.02,[-194,-113,65,63],21,[
 [-189,-105.8,-141,-86],[-162.4,-85.9,-141.7,-58.6]
])
define('diwan1','الدفتردار · الأول','Daftardar · First',4.02,[-194,-113,65,63],22)
define('market','متاجر السوق · الأرضي','Market shops · Ground',.015,[-226,53,111,97],31,[
 [-191,79,-137,138],[-200,61,-143,79]
])
define('court','دكاكين الفناء · الأرضي','Courtyard shops · Ground',.015,[-278,54,116,96],29,[
 [-262,82,-200,136],[-244,65,-200,82]
])
define('cafe','متاجر الضفّة · الأرضي','Waterfront shops · Ground',.24,[239,-121,47,67],21,[[246.2,-104,279.1,-61.4],[245,-118,253.4,-104]])
define('crafts','الحرف · الأرضي','Crafts · Ground',.24,[234,-152,44,42],19,[[241,-143,264,-120]])
define('store','المتجر · الأرضي','Department store · Ground',.24,[150,-120,48,72],21,[[158,-86,191.9,-52.9],[173,-102,190.35,-86],[183,-115.1,190,-102]])
define('foyer','الساحة النهرية · البهو','River square · Foyer',.298,[183,-134,70,65],26,[
 [190.3,-119.6,244.7,-77.1],[212.32,-126.49,229.66,-119.5],
 [220,-120.72,243,-119.58],[191,-77.1,222,-76.4]
])
define('terrace','الساحة النهرية · السطح','River square · Roof',10.08,[128,-192,168,146],43)
define('square','الساحة النهرية','River square',.015,[123,-190,183,162],45,[[131,-176.7,296,-42]])
export const plans=[...sheets.values()]
export function sheetAt(scope,x,y){
 if(scope!=='walk')return sheets.get(scope)||districtMap
 for(const item of ground){
  for(const [l,b,r,t] of item.areas)if(x>=l&&x<=r&&y>=b&&y<=t)return item
 }
 return districtMap
}
export function onSheet(sheet,x,y){
 const [a,b,w,h]=sheet.bounds
 return x>=a&&y>=b&&x<=a+w&&y<=b+h
}

// Plan picker, atlas and mini-map use the same physical location. The
// original entry target can be several buildings behind the visitor.
export function currentDrawing({walk,scope,position,stop},tour){
 const {x,y}=position
 const sheet=walk?sheetAt(scope,x,y):districtMap
 const key=({
  'level-4':y< -41?'lowerquay':'basement',level0:'ground',level4:'library',
  level8:'media',level12:'garden',level16:'salon',level20:'panorama',
  annex:'annex',hotel0:'plate3',hotel1:'plate3',diwan0:'diwan0',diwan1:'diwan1',
  court:'plate4',market:'plate4',square:'plate5',store:'plate5',crafts:'plate5',
  cafe:'plate5',foyer:'plate5',arcade:'arcade',terrace:'terrace'
 })[sheet.id]
 if(key)return {key,sheet}
 if(walk){
  if(x>326&&x<423&&y<26&&y> -132)return {key:y>=-42?'ground':'annex'}
  if(x< -277&&x> -500&&y>112&&y<220)return {key:'plate3'}
  if(x> -281&&x< -126&&y>36&&y<148)return {key:'plate4'}
  if(x> -200&&x< -133&&y< -48&&y> -116)return {key:'diwan0'}
  if(x>126&&x<301&&y< -31&&y> -188)return {key:'plate5'}
  return {key:'district',sheet:{...districtMap,ar:'موقعي الآن',en:'Current location',overview:districtMap.bounds,bounds:[x-94,y-69,188,138]}}
 }
 return {key:({theatre:'plate5',rivercourt:'annex',diwan:'diwan0',market:'plate4',rawan:'plate4',rawanfountain:'plate4',hotel:'plate3',shade:'plate4'})[tour[stop]?.id]||'ground'}
}
