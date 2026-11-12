require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ api: 'Gestão de Resíduos', status: 'ok' }));
app.use('/usuarios', require('./routes/usuarios'));
app.use('/ocorrencias', require('./routes/ocorrencias'));

// Tratamento central de erros do MySQL
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Registro duplicado (email já cadastrado)' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'usuarioId não existe' });
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ erro: 'Não é possível excluir: usuário possui ocorrências' });
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`));
