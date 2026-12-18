# Plays

Organização de plays de beach tennis, sem bagunça no grupo do WhatsApp.

Hoje a lista de um play vive no grupo: cada um manda nome e horário, gente se coloca duas vezes, apaga mensagem, puxa a própria lista, e alguém do staff precisa montar tudo na mão perto do jogo. Aqui a lista vira um link:

- **Quem joga** abre o link, escolhe o horário que chega, adiciona o próprio nome e os dos amigos em chips, e pronto. O navegador lembra os nomes pra próxima vez.
- **A fila é por ordem de chegada.** Passou do número de vagas, vai pra lista de espera. Quem sai pelo próprio link abre a vaga, e o primeiro da espera sobe sozinho.
- **O staff** cria o play no painel (`/admin`), adiciona ou remove gente, e copia o link e a lista pro grupo.
- **Toda mudança na lista** dispara o repost da lista completa no grupo (por enquanto só registrado no log; veja abaixo).

Um play é um único pool de vagas pra todas as quadras. Cada quadra pode abrir num horário diferente (ex: Quadra 3 só às 17h30), mas isso é só informação pra quem vai.

## Rodando

Precisa de Node 20+.

```bash
git clone https://github.com/SandlerRodrigo/plays.git
cd plays
cp .env.example .env   # e troque ADMIN_PASSWORD
npm install
npm run db:migrate
npm run db:seed        # opcional: cria um organizador e um play de exemplo
npm run dev
```

- Página de exemplo: http://localhost:3000/t/arena-exemplo/play-de-sexta
- Painel: http://localhost:3000/admin (senha = `ADMIN_PASSWORD` do `.env`)

## Stack

Next.js 16 (App Router, Server Actions), React 19, Tailwind 4, Prisma 7 com SQLite (`@prisma/adapter-better-sqlite3`). Trocar pra Postgres é mudar o `provider` no `prisma/schema.prisma` e o adapter em `src/lib/db.ts`.

## Onde mexer

| O quê | Onde |
| --- | --- |
| Fila, lista de espera e promoção automática | `src/lib/plays.ts` |
| Texto da lista que vai pro grupo | `src/lib/whatsapp-poster.ts` |
| Página pública do play | `src/app/t/[tenant]/[play]/` |
| Painel do organizador | `src/app/admin/` |
| Modelo de dados | `prisma/schema.prisma` |

## WhatsApp

`notifyListChanged()` em `src/lib/whatsapp-poster.ts` é chamado em toda mudança da lista e hoje só imprime a mensagem no log. É o único ponto que precisa mudar pra postar de verdade no grupo (por exemplo com [Baileys](https://github.com/WhiskeySockets/Baileys) usando um número dedicado que já é membro do grupo). Enquanto isso, o painel tem um botão pra copiar a lista e colar no grupo na mão.

## Limitações conhecidas

- O painel tem uma senha única pra todos os organizadores.
- O mesmo nome pode entrar duas vezes no mesmo play.
- A página pública atualiza a cada 4 segundos por polling, sem websocket.

## Licença

MIT. Pode clonar, forkar, usar comercialmente e mudar o que quiser.
