CREATE TABLE IF NOT EXISTS usage_daily (
 day TEXT NOT NULL,
 kind TEXT NOT NULL CHECK(kind IN ('selection','simulation')),
 calculator TEXT NOT NULL CHECK(calculator IN ('charge','charging','trip','monthly','autonomy','solar')),
 car_id TEXT NOT NULL,
 car_name TEXT NOT NULL,
 total INTEGER NOT NULL DEFAULT 1 CHECK(total > 0),
 PRIMARY KEY(day,kind,calculator,car_id)
) WITHOUT ROWID;

CREATE VIEW IF NOT EXISTS carros_30_dias AS
SELECT MAX(car_name) AS carro,
       SUM(CASE WHEN kind='selection' THEN total ELSE 0 END) AS selecoes,
       SUM(CASE WHEN kind='simulation' THEN total ELSE 0 END) AS simulacoes
FROM usage_daily
WHERE day >= date('now','-29 days') AND car_id <> ''
GROUP BY car_id
ORDER BY simulacoes DESC, selecoes DESC, carro;

CREATE VIEW IF NOT EXISTS calculadoras_30_dias AS
SELECT CASE calculator
         WHEN 'charge' THEN 'Por bateria'
         WHEN 'charging' THEN 'Por tempo'
         WHEN 'trip' THEN 'Viagem'
         WHEN 'monthly' THEN 'Mensal'
         WHEN 'autonomy' THEN 'Autonomia'
         WHEN 'solar' THEN 'Solar'
       END AS calculadora,
       SUM(total) AS simulacoes
FROM usage_daily
WHERE day >= date('now','-29 days') AND kind='simulation'
GROUP BY calculator
ORDER BY simulacoes DESC, calculadora;
