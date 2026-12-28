import {initializeApp} from 'firebase/app'
import {getFirestore,connectFirestoreEmulator,query,collection,getDocs,setDoc,writeBatch,doc,limit,orderBy,where,serverTimestamp,deleteDoc,updateDoc} from 'firebase/firestore'
import assert from 'node:assert/strict'
function client(id){const db=getFirestore(initializeApp({projectId:'demo-studio'},id||'viewer'));connectFirestoreEmulator(db,'127.0.0.1',8787,id?{mockUserToken:{sub:id}}:{});return db}
const a=client('one'),b=client('two'),v=client()
const deny=p=>assert.rejects(p,e=>e.code==='permission-denied')
async function post(db,id,extra={}){
 const ref=doc(collection(db,'guestbook')),batch=writeBatch(db)
 batch.set(ref,{message:'Hello',name:'Visitor',pen:1,tilt:0,drawing:'[[[0,0.5]]]',createdAt:serverTimestamp(),...extra})
 for(const p of ['bookGate/latest','postTimes/'+id])batch.set(doc(db,p),{last:serverTimestamp(),note:ref.id})
 await batch.commit();return ref.id
}
const view=()=>getDocs(query(collection(v,'guestbook'),where('publishedAt','>',new Date(0)),orderBy('publishedAt','desc'),limit(12)))
await deny(post(a,'one',{publishedAt:serverTimestamp()}))
await deny(post(a,'one',{message:'https://example.com'}))
const id=await post(a,'one');console.log('created',id)
await deny(post(b,'two'))
await deny(updateDoc(doc(a,'guestbook',id),{publishedAt:serverTimestamp()}))
await deny(deleteDoc(doc(a,'guestbook',id)))
await deny(getDocs(query(collection(v,'guestbook'),limit(12))))
assert.equal((await view()).size,0)
const r=await fetch('http://127.0.0.1:8787/v1/projects/demo-studio/databases/(default)/documents/guestbook/'+id+'?updateMask.fieldPaths=publishedAt',{method:'PATCH',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({fields:{publishedAt:{timestampValue:new Date().toISOString()}}})})
assert(r.ok);assert.equal((await view()).size,1)
await setDoc(doc(b,'guestReports',id),{createdAt:serverTimestamp()})
await deny(getDocs(collection(a,'guestReports')))
console.log('PASS');process.exit()
