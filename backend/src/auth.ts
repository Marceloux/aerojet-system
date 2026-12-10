import {randomBytes,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import type {User} from '../../shared/types.ts';
export type Account=User&{passwordHash:string};
export function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(password,salt,64).toString('hex')}
export function verifyPassword(password:string,hash:string){try{const [salt,value]=hash.split(':');const expected=Buffer.from(value,'hex');return expected.length===64&&timingSafeEqual(expected,scryptSync(password,salt,64))}catch{return false}}
export function publicUser(a:Account):User{return {id:a.id,name:a.name,email:a.email,role:a.role}}
const sessions=new Map<string,{user:User;expires:number}>();const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export function session(user:User){for(const [k,v] of sessions)if(v.expires<Date.now())sessions.delete(k);const token=randomBytes(32).toString('hex');sessions.set(digest(token),{user,expires:Date.now()+8*3600_000});return token}
export function authenticate(token:string){const k=digest(token),s=sessions.get(k);if(!s||s.expires<Date.now()){sessions.delete(k);return undefined}return s.user}
export function logout(token:string){sessions.delete(digest(token))}
