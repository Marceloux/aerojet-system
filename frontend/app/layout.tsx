import type { ReactNode } from 'react';
import './globals.css';
export const metadata={title:'Aerojet System',description:'Central operacional de companhia aérea — projeto demonstrativo'};
export default function Layout({children}:{children:ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
