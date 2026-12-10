export type Role = 'admin' | 'flight_manager' | 'sales';
export type FlightStatus = 'scheduled' | 'boarding' | 'in-flight' | 'completed' | 'cancelled';
export interface User { id:string; name:string; email:string; role:Role }
export interface Aircraft { id:string; model:string; registrationNumber:string; manufacturer:string; capacity:number; yearOfManufacture:number; status:'available'|'maintenance'|'in-flight' }
export interface Runway { id:string; designation:string; lengthMeters:number; surface:string }
export interface Airport { id:string; name:string; icaoCode:string; iataCode:string; city:string; country:string; timezone:string; coordinates:{lat:number;lon:number}; runways:Runway[] }
export interface Pilot { id:string; name:string; surname:string; email:string; licenseNumber:string; totalFlightHours:number; licenseType:'student'|'private'|'commercial'|'ATP'; medicalCertificateExpiration:string; aircraftRatings:string[]; status:'active'|'inactive' }
export interface Flight { id:string; number:string; pilot:string; aircraft:string; origin:string; destination:string; departureTime:string; arrivalTime:string; departureGate:string; arrivalGate:string; basePrice:number; status:FlightStatus }
export interface Ticket { id:string; flightId:string; passenger:string; seat:number; price:number; status:'confirmed'|'cancelled' }
export interface State { aircraft:Aircraft[]; airports:Airport[]; pilots:Pilot[]; flights:Flight[]; tickets:Ticket[] }
