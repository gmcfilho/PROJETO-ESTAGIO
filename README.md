# Sistema de Gestão — Espetinhos Gourmet do Hugo

Aplicação web para lançar pedidos (mesa, entrega e balcão), acompanhar
comandas abertas e ver relatórios de vendas do restaurante.
Feita em React + Vite.

## Como rodar (front + back juntos)

1. **Back-end (IntelliJ)** — abra a pasta `Java` no IntelliJ, crie o `.env` (veja `Java/README.md`),
   suba o PostgreSQL (`docker compose up -d`) e rode `MesaCertaApiApplication`.
   Ele sobe em `http://localhost:8080`.
2. **Front-end (VS Code)** — nesta pasta:

```bash
npm install
npm run dev
```

O front sobe em `http://localhost:5173` e repassa tudo que começa com `/api` para o back
(`vite.config.js`), então não há problema de CORS. Se o back estiver em outro endereço, crie um
`.env` baseado no `.env.example`.

## Build de produção

```bash
npm run build
npm run preview
```

## Arquitetura (MVC)

O código é organizado em três camadas dentro de `src/`:

```
src/
├── App.jsx                 # raiz da aplicação: navegação entre telas
├── main.jsx                # ponto de entrada do React
├── services/                # SERVICE — comunicação com o back-end (axios)
│   ├── api.js                  (instância do axios + mensagem de erro)
│   ├── mappers.js              (JSON da API <-> formato das telas)
│   └── produtos/mesas/comandas/relatoriosService.js
├── models/                 # MODEL — regras de negócio puras (sem React)
│   ├── pedidoModel.js          (regras do pedido: total, validação, montagem)
│   ├── comandasModel.js        (divisão de conta, troco, validação de pagamento)
│   ├── produtosModel.js        (validação do formulário de produto)
│   └── relatoriosModel.js      (rótulos/constantes dos relatórios)
├── controllers/             # CONTROLLER — hooks que ligam Model <-> View
│   ├── usePedidoController.js
│   ├── useComandasController.js
│   ├── usePagamentoController.js   (divisão da conta no fechamento)
│   └── useRelatoriosController.js
├── views/                   # VIEW — apenas apresentação (React)
│   ├── components/             # peças reutilizáveis, agrupadas por tela
│   │   ├── comum/                 # Toast, NavegacaoPrincipal
│   │   ├── pedidos/               # Header, FormularioPedido, SeletorItem...
│   │   ├── comandas/              # MesaCard, ComandaDetalhe
│   │   └── relatorios/            # KpiCard, FaturamentoPorDia, VendasPorTipo, RankingItens...
│   └── pages/                  # telas completas (Pedidos, PainelComandas, Relatorios...)
├── styles/                  # CSS global e temas compartilhados
└── assets/                  # imagens (logo)
```

**Por que essa divisão:**
- **Model**: funções puras (`calcularTotalPedido`, `validarPedido`,
  `calcularTotalComanda` etc.) e os dados mockados. Não importam React e
  podem ser testados isoladamente. É aqui que entram as chamadas reais de
  API quando o back-end existir.
- **Controller**: um hook por tela (`usePedidoController`,
  `useComandasController`, `useRelatoriosController`) que guarda o estado
  (`useState`/`useMemo`) e expõe ações prontas para a view usar, chamando
  as funções do model.
- **View**: componentes React "burros", só recebem props e renderizam.
  Ficam em `views/components/<grupo>` (reutilizáveis, agrupados por tela) e `views/pages` (telas
  completas, que montam o controller + os componentes).

📍 **Precisa saber exatamente onde mexer em algo específico?** Veja o
[`ARQUITETURA.md`](./ARQUITETURA.md) — tem uma tabela "eu preciso de X →
vá no arquivo Y" e o mapa completo de Model/Controller/View por tela.
Cada arquivo de `models/` e `controllers/` também tem um comentário no
topo explicando o que ele faz.

## Telas

- **Pedidos** — fluxo original: escolhe o tipo (mesa/entrega/balcão) e
  monta o pedido.
- **Comandas** — painel com as mesas/comandas abertas. Ao fechar, a conta
  pode ser **dividida entre várias pessoas**, registrando quanto cada uma
  pagou e em qual forma (Pix, dinheiro com troco, débito, crédito).
- **Relatórios** — faturamento, ticket médio e itens mais vendidos (antes
  era o componente `TelaRelatorios` avulso).

A navegação entre as três telas fica em
`src/views/components/comum/NavegacaoPrincipal`.

## Integração com o back-end

| Tela | O que vem da API |
|---|---|
| Produtos | `/products` (criar, editar, remover, pausar/ativar no cardápio, categoria) |
| Pedidos | `/tables` (lista de mesas) e `POST /comandas` (confirmar pedido) |
| Comandas | `/comandas` (listar abertas a cada 5 s, adicionar/remover item, pagar itens e fechar) |
| Relatórios | `GET /reports/sales?period=TODAY|WEEK|MONTH` (calculado no back) |

Observações:
- Cada item adicionado a uma comanda vira um pedido para a cozinha (`kitchen.html` no back).
  Item só pode ser removido enquanto o pedido ainda não foi enviado à cozinha.
- Mensagens de erro do back (regras de negócio) aparecem no Toast, como o back as devolve (em inglês).
- A exportação de PDF dos relatórios continua como `TODO` (`useRelatoriosController.js`).
