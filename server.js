import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import auth from './api/auth.js'
createServer(async(req,res)=>{
 if(req.url==='/fonts/Vazirmatn-Variable.woff2' || req.url==='/fonts/OFL.txt'){
   res.setHeader('Content-Type',req.url.endsWith('.woff2')?'font/woff2':'text/plain; charset=utf-8')
   return res.end(readFileSync('public'+req.url))
 }
 if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(readFileSync('public/index.html'))}
 if(req.url!=='/api/auth'){res.writeHead(404);return res.end()}
 try{
 let raw=''
 for await(const part of req){raw+=part;if(raw.length>8192)throw Error()}
 req.body=JSON.parse(raw||'{}')
 auth(req,res)
 }catch{res.writeHead(400);res.end()}
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
