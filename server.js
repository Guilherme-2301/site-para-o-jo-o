const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

/*
===============================
CONFIGURAÇÃO DO BANCO
===============================
*/

// Produção (Render)
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: {
        rejectUnauthorized: false,
      },
    })
  // Desenvolvimento (Local)
  : new Pool({
      user: 'postgres',
      host: 'localhost',
      database: 'loja_miniaturas',
      password: '2301',
      port: 5432,
    });

/*
===============================
SERVIR PASTA PUBLIC
===============================
*/

const pastaProjeto = path.join(__dirname, 'public');
app.use(express.static(pastaProjeto));

app.get('/', (req, res) => {
  res.sendFile(path.join(pastaProjeto, 'index.html'));
});

/*
===============================
ROTAS
===============================
*/

/* ===============================
   CADASTRAR PEDIDO
================================= */
app.post('/cadastrar', async (req, res) => {

  const {
    nome,
    cpf,
    telefone,
    modelo_miniatura,
    cor,
    numeracao,
    valor_inicial,
    notas
  } = req.body;

  try {

    await pool.query(
      `INSERT INTO pedidos
      (nome, cpf, telefone, modelo_miniatura, cor, numeracao, valor_inicial, notas)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [nome, cpf, telefone, modelo_miniatura, cor, numeracao, valor_inicial, notas]
    );

    res.json({ sucesso: true });

  } catch (err) {

    console.error('Erro ao salvar:', err);
    res.status(500).json({ erro: 'Erro ao salvar no banco' });

  }
});


/* ===============================
   LISTAR PEDIDOS
================================= */
app.get('/listar', async (req, res) => {

  try {

    const resultado = await pool.query(
      'SELECT * FROM pedidos ORDER BY id DESC'
    );

    res.json(resultado.rows);

  } catch (err) {

    console.error('Erro ao listar:', err);
    res.status(500).json({ erro: 'Erro ao buscar dados' });

  }
});


/*
===============================
PORTA
===============================
*/

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});