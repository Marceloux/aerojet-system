# Registro de reconstrução — Aerojet System

## Evidências originais (abril de 2025)
- 8/4: backend conectado ao MongoDB na porta 3001; login retornou HTTP 200; frontend consultou voos. O controller trabalhava com dados em memória e existiam tipos duplicados.
- 8/4: FlightList incluía piloto, aeronave, origem, destino, horário de partida e status; rotas de lista, detalhe e cadastro; duas rotas demonstrativas Congonhas–Santos Dumont e Santos Dumont–Guarulhos.
- 8/4: código fornecido pelo usuário definia interfaces Flight, Aircraft, Airport, Runway, Pilot e JwtPayload; havia inconsistências de tipagem entre camadas.
- 9/4: backend na porta 5000, frontend na 3000, Next.js 15.2.4, MongoDB/Mongoose e Express; houve problemas com Tailwind/PostCSS, hash de senha e autenticação. Os endpoints de autenticação descritos eram login, register e me.
- ZIP original: package.json, package-lock.json, tsconfig.json e docker-compose.yml; código-fonte próprio não estava presente. Não se recuperou o histórico Git. O arquivo project.zip é outro projeto.

## Reconstrução 2026
Este repositório não é uma cópia do código perdido. Os arquivos foram reescritos a partir dos requisitos e evidências recuperáveis. O domínio, stack principal e rotas foram preservados na medida do possível. A interface visual é nova. Em vez de replicar JWT/localStorage e credenciais de teste fixas, adotou-se sessão opaca via cookie HttpOnly e hash scrypt com salt, sem rota de depuração de usuários. A venda de passagens é uma reserva simulada, sem pagamento. Dados e regras são demonstrativos, não operacionais.

## Limitações
Modo demo em memória, sem dependências; modo Next.js/Express/MongoDB exige instalação e configuração e não foi executado no ambiente de reconstrução (rede npm indisponível). MongoDB persiste um snapshot único, com operações serializadas em um processo; não é arquitetura para múltiplas réplicas. Sessões e limitação de login em memória. Cadastros de frota, aeroportos e pilotos expostos via API, visualização nas interfaces. Não há integração com sistemas de aviação, pagamentos, autorização operacional ou dados reais. Não há recuperação integral de código ou histórico de commits.
