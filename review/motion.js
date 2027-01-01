const preference=matchMedia('(prefers-reduced-motion: reduce)')
export function isPaused(){
 try{if(sessionStorage.getItem('photoPause')==='yes')return true}catch{}
 return preference.matches
}
export function savePause(hold){
 try{sessionStorage.setItem('photoPause',hold?'yes':'no')}catch{}
}
