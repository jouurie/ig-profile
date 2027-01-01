/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const art = {"normal":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" shape-rendering=\"crispEdges\"><path fill=\"#20152f\" d=\"M2 2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h-7l5 10-4 2-5-10-5 5V2z\"/><path fill=\"#bdd5ff\" d=\"M3 5h1v1h2v2h2v2h2v2h2v2H8l-3 3-2 2z\"/><path fill=\"#df4f92\" d=\"M8 16h2l4 9-2 1z\"/><path fill=\"#df4f92\" d=\"M21 19h3v2h2v-2h3v5h-2v2h-2v2h-2v-2h-2v-2h-2v-3h2z\"/></svg>","action":"<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"32\" height=\"32\" viewBox=\"0 0 32 32\" shape-rendering=\"crispEdges\"><path fill=\"#20152f\" d=\"M8 1h5v9h2V8h5v3h3v2h3v3h2v10h-2v3H12v-2h-2v-4H8v-3H5v-3H3v-4h4v2h1z\"/><path fill=\"#fff0f7\" d=\"M9 3h2v13h2v-4h3v4h2v-5h2v5h2v-2h2v4h2v7h-2v2H13v-2h-2v-4H9v-3H6v-3h1v2h2z\"/><path fill=\"#ffb7d4\" d=\"M14 19h3v2h2v-2h3v4h-2v2h-4v-2h-2z\"/><path fill=\"#bdd5ff\" d=\"M13 27h11v2H13z\"/></svg>"};
  const hotspots = {"normal":[2,2],"action":[10,2]};
  const marker = document.createElement('div');
  marker.setAttribute('aria-hidden','true');
  marker.hidden = true;
  marker.style.cssText='position:fixed;width:32px;height:32px;pointer-events:none;z-index:2147483647;user-select:none;left:0;top:0';
  document.body.append(marker);
  const style = document.createElement('style');
  style.textContent='[data-page-cursor-active]{cursor:none!important}';
  document.head.append(style);
  let previous, currentArt;
  function hide(){if(previous)previous.removeAttribute('data-page-cursor-active');previous=null;marker.hidden=true;}
  function move(event){
    if(!fine.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element)){hide();return;}
    const kind=getComputedStyle(event.target).getPropertyValue('--page-cursor-art').trim();
    if(!Object.hasOwn(art,kind)){hide();return;}
    if(previous!==event.target){if(previous)previous.removeAttribute('data-page-cursor-active');previous=event.target;previous.setAttribute('data-page-cursor-active','');}
    if(currentArt!==kind){marker.innerHTML=art[kind];currentArt=kind;}
    const [x,y]=hotspots[kind];
    marker.style.transform='translate('+(event.clientX-x)+'px,'+(event.clientY-y)+'px)';
    marker.hidden=false;
  }
  document.addEventListener('pointermove',move,{passive:true});
  document.addEventListener('pointerout',event=>{if(!event.relatedTarget)hide();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
  window.addEventListener('blur',hide);
  fine.addEventListener('change',hide);
})();
