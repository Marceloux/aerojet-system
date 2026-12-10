import {randomUUID} from 'node:crypto';
import type {State,Role,FlightStatus} from '../../shared/types.ts';
import {DomainError,permit,saveFlight,changeStatus,deleteFlight,sellTicket} from './domain.ts';
import {saveCatalog,deleteCatalog} from './catalog.ts';
import {authenticate,hashPassword,verifyPassword,publicUser,session,logout} from './auth.ts';
import type {Account} from './auth.ts';
export interface Store { state:State; accounts:Account[]; persist():Promise<void> }
export function createService(store:Store){let queue=Promise.resolve();const attempts=new Map<string,{count:number;until:number}>();
 async function run(method:string,path:string,token:string,body:any={},ip='local'):Promise<{status:number;data:unknown;token?:string;clear?:boolean}>{
  if(!body||typeof body!=='object'||Array.isArray(body))throw new DomainError('Corpo inválido.');
  if(path==='/api/health'&&method==='GET')return {status:200,data:{status:'ok'}};
  if(path==='/api/auth/login'&&method==='POST'){
   const t=Date.now();for(const [k,v] of attempts)if(v.until<t)attempts.delete(k);const a=attempts.get(ip)??{count:0,until:t+60000};if(a.count>=8)throw new DomainError('Muitas tentativas. Aguarde um minuto.',429);a.count++;attempts.set(ip,a);
   const email=typeof body.email==='string'?body.email.toLowerCase().trim():'';const password=typeof body.password==='string'?body.password:'';const account=store.accounts.find(x=>x.email===email);if(!account||password.length>256||!verifyPassword(password,account.passwordHash))throw new DomainError('Credenciais inválidas.',401);attempts.delete(ip);const user=publicUser(account);return {status:200,data:{user},token:session(user)};
  }
  const user=authenticate(token);if(!user)throw new DomainError('Autenticação necessária.',401);
  if(path==='/api/auth/me'&&method==='GET')return {status:200,data:{user}};
  if(path==='/api/auth/logout'&&method==='POST'){logout(token);return {status:200,data:{ok:true},clear:true}}
  if(path==='/api/users'&&method==='GET'){permit(user.role,['admin']);return {status:200,data:store.accounts.map(publicUser)}}
  if(path==='/api/auth/register'&&method==='POST'){permit(user.role,['admin']);if(typeof body.name!=='string'||!body.name.trim()||typeof body.email!=='string'||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)||typeof body.password!=='string'||body.password.length<12||body.password.length>256||!['admin','flight_manager','sales'].includes(body.role))throw new DomainError('Dados de usuário inválidos. Senha: mínimo 12 caracteres.');const email=body.email.toLowerCase().trim();if(store.accounts.some(x=>x.email===email))throw new DomainError('E-mail já utilizado.',409);const account:Account={id:randomUUID(),name:body.name.trim(),email,role:body.role as Role,passwordHash:hashPassword(body.password)};store.accounts.push(account);return {status:201,data:publicUser(account)}}
  const s=store.state;
  if(path==='/api/dashboard'&&method==='GET')return {status:200,data:{...s,tickets:user.role==='flight_manager'?s.tickets.map(({passenger,...t})=>t):s.tickets}};
  const match=path.match(/^\/api\/(flights|aircraft|airports|pilots|tickets)(?:\/([^/]+))?(?:\/(status))?$/);if(!match)throw new DomainError('Rota não encontrada.',404);
  const [,resource,id,action]=match;const collection=s[resource as keyof State];
  if(method==='GET'){const data=id?collection.find(x=>x.id===id):collection;if(!data)throw new DomainError('Registro não encontrado.',404);if(resource==='tickets'&&user.role==='flight_manager')throw new DomainError('Acesso não autorizado.',403);return {status:200,data}}
  if(resource==='flights'){permit(user.role,['admin','flight_manager']);if(method==='POST'&&!id)return {status:201,data:saveFlight(s,body)};if(method==='PUT'&&id&&!action)return {status:200,data:saveFlight(s,body,id)};if(method==='PATCH'&&id&&action==='status')return {status:200,data:changeStatus(s,id,body.status as FlightStatus)};if(method==='DELETE'&&id&&!action){deleteFlight(s,id);return {status:200,data:{ok:true}}}}
  if(resource==='aircraft'||resource==='airports'||resource==='pilots'){permit(user.role,['admin']);if(method==='POST'&&!id)return {status:201,data:saveCatalog(s,resource,body)};if(method==='PUT'&&id&&!action)return {status:200,data:saveCatalog(s,resource,body,id)};if(method==='DELETE'&&id&&!action){deleteCatalog(s,resource,id);return {status:200,data:{ok:true}}}}
  if(resource==='tickets'&&method==='POST'&&!id){permit(user.role,['admin','sales']);return {status:201,data:sellTicket(s,body.flightId,body.passenger,body.seat)}}
  throw new DomainError('Operação não implementada.',405);
 }
 return function handle(method:string,path:string,token:string,body:any={},ip='local'){const operation=queue.then(async()=>{const mutating=['POST','PUT','PATCH','DELETE'].includes(method)&&!['/api/auth/login','/api/auth/logout'].includes(path);const previous=mutating?structuredClone({state:store.state,accounts:store.accounts}):null;try{const r=await run(method,path,token,body,ip);if(mutating)await store.persist();return r}catch(e){if(previous){store.state=previous.state;store.accounts=previous.accounts}throw e}});queue=operation.then(()=>{},()=>{});return operation};
}
