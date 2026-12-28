import {initializeApp} from 'firebase/app'
import {initializeAuth,browserLocalPersistence,signInAnonymously,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,sendPasswordResetEmail,onAuthStateChanged} from 'firebase/auth'
import {getFirestore,collection,doc,query,orderBy,limit,getDocs,serverTimestamp,writeBatch,setDoc} from 'firebase/firestore/lite'

const by=id=>document.getElementById(id)
const setup=async()=>{
 const response=await fetch('/__/firebase/init.json')
 if(!response.ok)throw Error('Hosting configuration unavailable')
 const app=initializeApp(await response.json())
 const auth=initializeAuth(app,{persistence:browserLocalPersistence}),db=getFirestore(app)
 const info=by('account-info'),form=by('account-fields')
 onAuthStateChanged(auth,user=>{
  const signed=!!user&&!user.isAnonymous
  form.hidden=signed
  by('logout').hidden=!signed
  info.textContent=signed?'Signed in · '+user.email:'Guest mode · No account required'
 })
 form.querySelector('form').onsubmit=async event=>{
  event.preventDefault()
  const action=event.submitter?.value,email=by('mail').value.trim(),password=by('pass').value
  try{
   if(action==='reset'){
    if(!email||!by('mail').reportValidity()){info.textContent='Enter your email first.';return}
    await sendPasswordResetEmail(auth,email)
    info.textContent='Check your inbox if this address has an account.'
   }else{
    await (action==='new'?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,email,password)
    form.querySelector('form').reset()
   }
  }catch{info.textContent='Could not complete that request. Check your details and connection.'}
 }
 by('logout').onclick=()=>signOut(auth).catch(()=>info.textContent='Could not sign out.')
 await auth.authStateReady()
 const book=collection(db,'guestbook')
 return async(path,payload)=>{
  if(!payload){
   const rows=await getDocs(query(book,orderBy('createdAt','desc'),limit(30)))
   return rows.docs.map(row=>{
    const data=row.data();let strokes=[]
    try{strokes=JSON.parse(data.drawing)}catch{}
    return {...data,id:row.id,strokes}
   })
  }
  const user=auth.currentUser||(await signInAnonymously(auth)).user
  if(path==='guestbook_reports')return setDoc(doc(db,'guestReports',payload.note_id),{createdAt:serverTimestamp()})
  const {strokes,...note}=payload,drawing=JSON.stringify(strokes)
  if(drawing.length>48000)throw Error('Please simplify your drawing.')
  const ref=doc(book),batch=writeBatch(db)
  batch.set(ref,{...note,drawing,createdAt:serverTimestamp()})
  batch.set(doc(db,'postTimes',user.uid),{last:serverTimestamp(),note:ref.id})
  await batch.commit()
 }
}
let service
window.studioBook=async(path,payload)=>{
 try{return await (await (service??=setup()))(path,payload)}
 catch(e){
  if(e.message==='Please simplify your drawing.')throw e
  throw Error(e.code==='permission-denied'?'Wait 30 seconds between notes and avoid links or contact details.':'Guestbook unavailable. Please try again later.')
 }
}
