# Racha Arbitragem

MVP mobile-first para arbitragem de jogos de racha com foco em uso rápido, funcionamento offline e recuperação segura de partida em andamento.

## Stack

- Vue 3 + Vite + TypeScript
- Pinia
- Vue Router
- Tailwind CSS v4
- Dexie / IndexedDB
- `vite-plugin-pwa`
- Capacitor config pronta para sync

## Scripts

```bash
npm install
npm run dev
npm run build
npm run cap:sync
```

## Entrega do MVP

- Home com retomada de partida em andamento
- Cadastro rápido de nova partida
- Tela ao vivo com placar, cronômetro e ações rápidas
- Modais para gol e cartões
- Timeline com edição, remoção e desfazer
- Resumo final da partida
- Histórico local persistido offline
- PWA com service worker e assets locais
