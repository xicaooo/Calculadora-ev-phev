# Contagens da calculadora web
O Worker atende apenas POST em `https://evphev.app/__evphev_count`. O restante continua no GitHub Pages.
- A única entrada aceita é `{kind,car,mode}`. Dados enviados são categorias de um catálogo estático. Cada interação incrementa um total diário em UTC, não cria registros de visitantes.
- Não ative logs de invocação ou traces neste Worker. Não envie cookies ou o referenciador; não armazene IP, valores da simulação ou identificadores de dispositivo.
- A interface só conta ações explícitas, não o resultado calculado automaticamente na abertura. O uso de uma calculadora entra no total mesmo sem uma escolha deliberada de carro; nesse caso o carro inicial não aparece no ranking. Cada combinação ação × carro × calculadora é contada no máximo uma vez por abertura da página. Não se trata de visitantes únicos.
- Para publicar um catálogo atualizado, publique também o Worker: a lista de modelos vem do mesmo `calc/data.js` da calculadora. Empacote o módulo principal e os dados (ou concatene os dados de `calc/data.js` antes de `worker.js`, retirando apenas o import). Use um binding D1 `COUNTS` e aplique `schema.sql` antes de ativar a rota. Não habilite workers.dev ou previews para esse Worker.
- No D1 privado, as views `carros_30_dias` e `calculadoras_30_dias` resumem os últimos 30 dias (incluindo hoje).
- Validação: `node scripts/check-measurement.mjs` e `node scripts/check-search.mjs`.
