import {createHmac, timingSafeEqual} from 'node:crypto'
export default function auth(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Content-Type','application/json; charset=utf-8')
  const reply=(status,user=null)=>{res.statusCode=status;res.end(JSON.stringify({user}))}
  const {LOGIN_USER:user,LOGIN_PASSWORD:password,SESSION_SECRET:key}=process.env
  if(!user || !password || !key || key.length<32) return reply(503)
  const sign=value=>createHmac('sha256',key).update(value).digest('hex')
  const equal=(a,b)=>typeof a==='string' && timingSafeEqual(Buffer.from(sign(a)),Buffer.from(sign(b)))
  const token=t=>t+'.'+sign(JSON.stringify([t,user,password]))
  const cookie=(value,age)=>res.setHeader('Set-Cookie','session='+value+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(process.env.VERCEL || req.headers['x-forwarded-proto']==='https' ? '; Secure':''))
  if(req.method==='GET'){
    const value=req.headers.cookie?.match(/(?:^|; *)session=([^;]+)/)?.[1] || ''
    const t=Number(value.split('.')[0])
    return t>Date.now() && equal(value,token(t)) ? reply(200,user) : reply(401)
  }
  if(req.method!=='POST') return reply(405)
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return reply(415)
  const body=req.body || {}
  if(body.logout===true){cookie('',0);return reply(200)}
  const validUser=equal(body.user,user)
  if(!equal(body.password,password)||!validUser) return reply(401)
  cookie(token(Date.now()+3600000),3600)
  reply(200,user)
}
