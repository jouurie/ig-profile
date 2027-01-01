/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
(() => {
  'use strict';
  const folderArt = "<svg class=\"site-folder-art\" aria-hidden=\"true\" focusable=\"false\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-0.25 -0.25 280.5 68.5\" preserveAspectRatio=\"none\"><path d=\"M6 .5H82Q87 .5 90 5L96 14H274Q279.5 14 279.5 20V62Q279.5 67.5 273.5 67.5H6Q.5 67.5 .5 62V6Q.5 .5 6 .5Z\" fill=\"#bdd5ff\" stroke=\"#7eb3ff\" stroke-width=\"1.5\" vector-effect=\"non-scaling-stroke\"/></svg>";
  const settingsIcon = "<svg class=\"site-settings-folder-icon\" aria-hidden=\"true\" focusable=\"false\" xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M2 12.5V4h4l1.5 1.5H14v7H2z' fill='none' stroke='#75698c' stroke-linejoin='round'/></svg>";
  function decorate(){
    for(const folder of document.querySelectorAll('.npc-folder'))if(!folder.querySelector(':scope > .site-folder-art'))folder.insertAdjacentHTML('afterbegin',folderArt);
    if(settingsIcon)for(const list of document.querySelectorAll('.settings-path'))if(!list.querySelector(':scope > .site-settings-label')){const label=document.createElement('span');label.className='site-settings-label';label.setAttribute('role','presentation');label.innerHTML=settingsIcon+'설정 위치';list.prepend(label);}
  }
  decorate();
  const observer=new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length))decorate();});
  observer.observe(document.body,{childList:true,subtree:true});
})();
