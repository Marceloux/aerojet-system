import {randomUUID} from 'node:crypto';
import type {State,Flight,FlightStatus,Ticket,Role} from '../../shared/types.ts';
export class DomainError extends Error { constructor(message:string, publicStatus=400){super(message);this.status=publicStatus} status:number }
const assert = (ok:unknown,msg:string,status=400) => {if(!ok)throw new DomainError(msg,status)};
const date = (v:string) => Date.parse(v);
export const transitions:Record<FlightStatus,FlightStatus[]> = {scheduled:['boarding','cancelled'],boarding:['in-flight','cancelled'],'in-flight':['completed'],completed:[],cancelled:[]};
export function permit(role:Role,allowed:Role[]){assert(allowed.includes(role),'Acesso não autorizado.',403)}
export function saveFlight(s:State,input:Omit<Flight,'id'>,id?:string):Flight {
  const a=s.aircraft.find(x=>x.id===input.aircraft),p=s.pilots.find(x=>x.id===input.pilot),old=s.flights.find(x=>x.id===id);
  if(id)assert(old,'Voo não encontrado.',404);
  assert(typeof input.number==='string'&&/^[A-Z0-9-]{2,12}$/.test(input.number),'Número de voo inválido.');
  assert(a&&p,'Selecione uma aeronave e um piloto válidos.');
  assert(s.airports.some(x=>x.id===input.origin)&&s.airports.some(x=>x.id===input.destination)&&input.origin!==input.destination,'Origem e destino devem ser aeroportos distintos.');
  assert(Number.isFinite(date(input.departureTime))&&date(input.arrivalTime)>date(input.departureTime),'A chegada deve ocorrer após a partida.');
  assert(typeof input.basePrice==='number'&&Number.isFinite(input.basePrice)&&input.basePrice>=0&&input.basePrice<=1000000,'Preço inválido.');
  assert(typeof input.departureGate==='string'&&typeof input.arrivalGate==='string','Portões inválidos.');
  assert(Object.hasOwn(transitions,input.status),'Status inválido.');
  if(!old)assert(input.status==='scheduled','Novos voos devem ser programados.');
  else {assert(old.status==='scheduled','Apenas voos programados podem ser editados.',409);assert(input.status===old.status,'Use a operação de mudança de status.');assert(!s.tickets.some(x=>x.flightId===id&&x.status==='confirmed'),'Voo com passagens confirmadas não pode ser editado.',409)}
  if(!a||!p)throw new DomainError('Referências inválidas.');
  assert(a.status==='available','Aeronave indisponível.');assert(p.status==='active'&&date(p.medicalCertificateExpiration)>=date(input.arrivalTime)&&['commercial','ATP'].includes(p.licenseType)&&p.aircraftRatings.includes(a.model),'Piloto não habilitado ou certificado vencido.');
  assert(!s.flights.some(x=>x.id!==id&&x.status!=='cancelled'&&x.status!=='completed'&&(x.aircraft===a.id||x.pilot===p.id)&&date(x.departureTime)<date(input.arrivalTime)&&date(input.departureTime)<date(x.arrivalTime)),'Conflito de agenda de piloto ou aeronave.',409);
  const f:Flight={id:id??randomUUID(),number:input.number,pilot:p.id,aircraft:a.id,origin:input.origin,destination:input.destination,departureTime:input.departureTime,arrivalTime:input.arrivalTime,departureGate:input.departureGate,arrivalGate:input.arrivalGate,basePrice:Math.round(input.basePrice*100)/100,status:input.status};
  if(old)s.flights=s.flights.map(x=>x.id===id?f:x);else s.flights.push(f);return f;
}
export function changeStatus(s:State,id:string,status:FlightStatus){const f=s.flights.find(x=>x.id===id);if(!f)throw new DomainError('Voo não encontrado.',404);assert(transitions[f.status].includes(status),'Transição de status inválida.',409);f.status=status;if(status==='cancelled')s.tickets.forEach(t=>{if(t.flightId===id)t.status='cancelled'});return f}
export function sellTicket(s:State,flightId:string,passenger:string,seat:number):Ticket{const f=s.flights.find(x=>x.id===flightId);if(!f)throw new DomainError('Voo não encontrado.',404);assert(f.status==='scheduled'||f.status==='boarding','Venda encerrada.',409);const a=s.aircraft.find(x=>x.id===f.aircraft);assert(a&&Number.isInteger(seat)&&seat>0&&seat<=a.capacity,'Assento inválido.');assert(typeof passenger==='string'&&passenger.trim().length>=2&&passenger.length<=120,'Nome inválido.');assert(!s.tickets.some(t=>t.flightId===flightId&&t.seat===seat&&t.status==='confirmed'),'Assento ocupado.',409);const t:Ticket={id:randomUUID(),flightId,passenger:passenger.trim(),seat,price:f.basePrice,status:'confirmed'};s.tickets.push(t);return t}
export function deleteFlight(s:State,id:string){const f=s.flights.find(x=>x.id===id);if(!f)throw new DomainError('Voo não encontrado.',404);assert(f.status==='scheduled'&&!s.tickets.some(t=>t.flightId===id),'Não é possível excluir voo com histórico comercial ou operacional.',409);s.flights=s.flights.filter(x=>x.id!==id)}
