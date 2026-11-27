# Pet Shop / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

App de pet shop + veterinária em HTML + Tailwind: loja com carrinho, agendamento de serviços (banho/tosa/vet), prontuário do pet (consultas, vacinas, alergias), agenda, produtos e estoque, pedidos e dashboard. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Loja com carrinho + agendamento de serviços
- Prontuário do pet (consultas, vacinas, alergias)
- Agenda banho/tosa/vet + estoque
- Dashboard: vendas, atendimentos, receita
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Loja: Produtos e carrinho
- Prontuário: Consultas e vacinas
- Agenda: Banho, tosa e vet
- Dashboard: Vendas e atendimentos

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `vet@petshop.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
18 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/petshop-react
- Vue 3: https://github.com/danilo62x/petshop-vue3
- Angular 19: https://github.com/danilo62x/petshop-angular
- Laravel 11: https://github.com/danilo62x/petshop-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
