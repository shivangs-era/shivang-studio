import {cpSync,readFileSync,writeFileSync} from 'node:fs'
const url=new URL(process.env.AMPLIFY_BACKEND_URL)
const key=process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY
if(url.protocol!=='https:'||!key)throw Error('Amplify backend configuration required')
cpSync('public','dist',{recursive:true})
const page='dist/about/index.html'
const html=readFileSync(page,'utf8').replace('data-api=""','data-api="'+encodeURIComponent(url.href)+'" data-publishable="'+encodeURIComponent(key)+'"').replace("connect-src 'self'","connect-src 'self' "+url.origin)
if(!html.includes('data-publishable='))throw Error('Missing guestbook mount')
writeFileSync(page,html)
