import express from 'express';
import mongoose from 'mongoose';
import {randomUUID} from 'node:crypto';
import {seed} from './seed.ts';
import {hashPassword} from './auth.ts';
import type {Account} from './auth.ts';
import type {State} from '../../shared/types.ts';
import {createService} from './service.ts';
import {DomainError} from './domain.ts';
const uri=process.env.MONGODB_URI;if(!uri)throw new Error('Configure MONGODB_URI em .env.');
await mongoose.connect(uri,{dbName:process.env.MONGO_DB_NAME||'aerojet'});
const Model=mongoose.model('Snapshot',new mongoose.Schema({_id:String,state:mongoose.Schema.Types.Mixed,accounts:mongoose.Schema.Types.Mixed},{versionKey:false}));
const existing=await Model.findById('aerojet').lean();
const accounts:Account[]=existing?.accounts||[];if(!accounts.length){const email=process.env.ADMIN_EMAIL,password=process.env.ADMIN_PASSWORD;if(!email||!password||password.length<12)throw new Error('Configure ADMIN_EMAIL e ADMIN_PASSWORD (12+ caracteres).');accounts.push({id:randomUUID(),name:'Administrador',email:email.toLowerCase().trim(),role:'admin',passwordHash:hashPassword(password)})}
const store={state:(existing?.state as State)||seed(),accounts,async persist(){await Model.updateOne({_id:'aerojet'},{$set:{state:this.state,accounts:this.accounts}},{upsert:true})}};await store.persist();const service=createService(store);
const app=express();app.disable('x-powered-by');app.use(express.json({limit:'32kb'}));app.use('/api',async(req,res)=>{try{res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');if(req.method!=='GET'&&req.headers.origin&&req.headers.origin!==(process.env.APP_ORIGIN||'http://localhost:3000'))throw new DomainError('Origem não autorizada.',403);const token=(req.headers.cookie||'').match(/(?:^|;\s*)aerojet=([a-f0-9]+)/)?.[1]||'';const r=await service(req.method,'/api'+req.path,token,req.body,req.ip||'local');if(r.token||r.clear)res.cookie('aerojet',r.token||'',{httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true',maxAge:r.clear?0:28800000,path:'/'});res.status(r.status).json(r.data)}catch(e){res.status(e instanceof DomainError?e.status:500).json({message:e instanceof DomainError?e.message:'Erro interno.'})}});app.listen(Number(process.env.PORT||5000),'127.0.0.1',()=>console.log('Aerojet API disponível localmente.'));
