import * as T from '../vendor/three.module.min.js';
import {boat,town,barrier} from '../shared/timber.js';
const scene=new T.Scene(),cam=new T.OrthographicCamera(-10.8,10.8,4.5,-4.5,.1,90);
const R=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,alpha:true});
R.setSize(1200,500,false);R.setClearColor(0x000000,0);
const sun=new T.DirectionalLight(0xffead3,2.31);sun.position.set(-7,15,7);
scene.add(new T.HemisphereLight(0xffefdb,0xa9cdcc,1.9),sun);
const board=town(scene),model=boat(scene),gate=barrier(scene);
model.position.set(-2,1,0);model.scale.setScalar(2.52);
gate.position.set(4,2.96,0);gate.rotation.y=1.06;
let side=0;document.querySelector('#switch').onclick=()=>{side=(side+1)%3;show()};
function show(){
 board.g.visible=side===2;model.visible=gate.visible=side!==2;
 cam.position.set([2.4,-9.26,2.17][side],[9,8,14][side],23);
 cam.lookAt(0,1.55,-.83);R.render(scene,cam)
}
const list=document.getElementById('route');list.innerHTML=window.sheets.map((d,i)=>'<option value="'+i+'">'+(i+1)+' '+d.name+'</option>').join('');
list.onchange=()=>{document.querySelector('#info').textContent=JSON.stringify(window.sheets[+list.value],null,2)};list.onchange();show();
