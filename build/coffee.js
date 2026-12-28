import QRCode from 'qrcode'
const root=document.getElementById('coffee')
const find=s=>root.querySelector(s)
const address='shivangs583@okhdfcbank'
const custom=find('input'),pay=find('#upi-link'),qr=find('canvas'),status=find('[role=status]')
const options=[...root.querySelectorAll('[data-value]')]
function choose(amount,manual){
 const ok=Number.isSafeInteger(amount)&&amount>=5&&amount<=5000
 if(!manual)custom.value=''
 options.forEach(b=>b.setAttribute('aria-pressed',String(!manual&&Number(b.dataset.value)===amount)))
 pay.removeAttribute('href')
 pay.hidden=qr.hidden=true
 status.textContent=ok?'':'Choose a whole amount between ₹5 and ₹5,000.'
 custom.setAttribute('aria-invalid',String(!ok))
 if(!ok)return
 const url='upi://pay?pa='+address+'&pn=Shivang%20Singh&am='+amount.toFixed(2)+'&cu=INR&tn=Coffee'
 const label='₹'+amount.toLocaleString('en-IN')
 pay.href=url
 pay.textContent='Pay '+label+' via UPI ↗'
 pay.hidden=false
 qr.setAttribute('aria-label','Scan to pay '+label+' to '+address)
 try{
  const m=QRCode.create(url,{errorCorrectionLevel:'M'}).modules,size=m.size
  qr.width=qr.height=(size+8)*7
  const ctx=qr.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,qr.width,qr.height);ctx.fillStyle='#141414'
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(m.get(y,x))ctx.fillRect((x+4)*7,(y+4)*7,7,7)
  qr.hidden=false
 }catch{status.textContent='QR unavailable. Use the UPI ID below.'}
}
options.forEach(b=>b.onclick=()=>choose(Number(b.dataset.value),false))
custom.oninput=()=>choose(/^[0-9]{1,4}$/.test(custom.value)?Number(custom.value):0,true)
find('#copy-vpa').onclick=async()=>{try{await navigator.clipboard.writeText(address);status.textContent='UPI ID copied.'}catch{status.textContent='Select the UPI ID to copy it.'}}
choose(5,false)
