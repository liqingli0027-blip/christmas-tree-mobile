import * as THREE from 'three';
import { mainGroup } from './scene.js';
import { handleImageUpload } from './photos.js';
import { saveImage } from './capture.js';
import { setGreeting } from './capture.js';

const themes = {
 gold: { gold: 0xffd966, green: 0x145c3a, red: 0xb33340 },
 pink: { gold: 0xff91cb, green: 0xa54a9e, red: 0xffd5ec },
 blue: { gold: 0x91eaff, green: 0x247ac4, red: 0xd3f6ff }
};
const originalColors = new Map();
function applyTheme(name) {
 const theme = themes[name];
 mainGroup.traverse((obj) => {
   if (!obj.isInstancedMesh || !obj.material?.color) return;
   const mat = obj.material;
   if (!originalColors.has(mat)) originalColors.set(mat, mat.color.getHex());
   const original = originalColors.get(mat);
   // 仅重新着色原始树身装饰物；照片和背景保持原样
   const source = original === 0xffd966 ? 'gold' : original === 0x03180a ? 'green' : original === 0x990000 ? 'red' : null;
   if (!source) return;
   mat.color.setHex(theme[source]);
   if (mat.emissive) mat.emissive.setHex(theme[source]).multiplyScalar(0.12);
 });
 document.querySelectorAll('[data-theme]').forEach(btn => {
   btn.classList.toggle('selected', btn.dataset.theme === name);
   btn.setAttribute('aria-pressed', String(btn.dataset.theme === name));
 });
}
const greeting = document.getElementById('greeting-input');
function updateGreeting() {
 const value = greeting.value.trim() || 'Merry Christmas';
 document.getElementById('tree-heading').textContent = value;
 setGreeting(value);
}
greeting.addEventListener('input', updateGreeting);
updateGreeting();
document.querySelectorAll('[data-theme]').forEach(btn => btn.addEventListener('click', () => applyTheme(btn.dataset.theme)));
document.getElementById('mobile-file-input').addEventListener('change', handleImageUpload);
document.getElementById('mobile-save').addEventListener('click', async e => {
 const btn=e.currentTarget; btn.disabled=true;btn.textContent='正在生成…';
 try { const ok=await saveImage(); btn.textContent=ok?'已生成，请查看图片':'保存失败，请重试'; }
 catch(err) { console.error(err);btn.textContent='保存失败，请重试'; }
 setTimeout(()=>{btn.textContent='⬇ 保存贺卡';btn.disabled=false},2300);
});
document.getElementById('maker-toggle').addEventListener('click', e=>{
 const body=document.getElementById('maker-body');body.hidden=!body.hidden;
 e.currentTarget.textContent=body.hidden?'展开 ⌃':'收起 ⌄';
});
