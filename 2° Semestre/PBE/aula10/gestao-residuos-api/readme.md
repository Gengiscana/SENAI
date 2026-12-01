Código gerador: (utilize o GitBash)

Código gerado por IA

```
mkdir -p gestao-residuos-api/routes && cd gestao-residuos-api
npm init -y >/dev/null
npm install express mysql2 cors dotenv bcryptjs

cat > .env <<'EOF'
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=gestao_residuos
EOF

cat > db.js <<'EOF'
require('dotenv').config();
const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true
});
EOF

cat > routes/usuarios.js <<'EOF'
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../db');
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

// READ - listar todos
router.get('/', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT id, nome, email FROM usuario');
  res.json(rows);
}));

// READ - buscar um
router.get('/:id', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT id, nome, email FROM usuario WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Usuário não encontrado' });
  res.json(rows[0]);
}));

// CREATE
router.post('/', wrap(async (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha) return res.status(400).json({ erro: 'nome, email e senha são obrigatórios' });
  const hash = await bcrypt.hash(senha, 10);
  const [r] = await db.query('INSERT INTO usuario (nome, email, senha) VALUES (?, ?, ?)', [nome, email, hash]);
  res.status(201).json({ id: r.insertId, nome, email });
}));

// UPDATE
router.put('/:id', wrap(async (req, res) => {
  const { nome, email, senha } = req.body;
  const [rows] = await db.query('SELECT * FROM usuario WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Usuário não encontrado' });
  const atual = rows[0];
  const hash = senha ? await bcrypt.hash(senha, 10) : atual.senha;
  await db.query('UPDATE usuario SET nome = ?, email = ?, senha = ? WHERE id = ?',
    [nome ?? atual.nome, email ?? atual.email, hash, req.params.id]);
  res.json({ id: Number(req.params.id), nome: nome ?? atual.nome, email: email ?? atual.email });
}));

// DELETE
router.delete('/:id', wrap(async (req, res) => {
  const [r] = await db.query('DELETE FROM usuario WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ erro: 'Usuário não encontrado' });
  res.status(204).end();
}));

// LOGIN simples
router.post('/login', wrap(async (req, res) => {
  const { email, senha } = req.body;
  const [rows] = await db.query('SELECT * FROM usuario WHERE email = ?', [email]);
  if (!rows.length || !(await bcrypt.compare(senha || '', rows[0].senha)))
    return res.status(401).json({ erro: 'Email ou senha inválidos' });
  res.json({ id: rows[0].id, nome: rows[0].nome, email: rows[0].email });
}));

module.exports = router;
EOF

cat > routes/ocorrencias.js <<'EOF'
const router = require('express').Router();
const db = require('../db');
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

const RISCOS = ['Baixo', 'Medio', 'Alto'];
const STATUS = ['Novo', 'Tratado', 'Pendente'];

// READ - listar (filtros opcionais: ?status=Novo&nivelRisco=Alto&usuarioId=1)
router.get('/', wrap(async (req, res) => {
  const filtros = [], valores = [];
  for (const campo of ['status', 'nivelRisco', 'usuarioId']) {
    if (req.query[campo]) { filtros.push(`o.${campo} = ?`); valores.push(req.query[campo]); }
  }
  const where = filtros.length ? 'WHERE ' + filtros.join(' AND ') : '';
  const [rows] = await db.query(
    `SELECT o.*, u.nome AS usuarioNome
       FROM ocorrencia o JOIN usuario u ON u.id = o.usuarioId
       ${where} ORDER BY o.id`, valores);
  res.json(rows);
}));

// READ - buscar uma
router.get('/:id', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT o.*, u.nome AS usuarioNome
       FROM ocorrencia o JOIN usuario u ON u.id = o.usuarioId
      WHERE o.id = ?`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Ocorrência não encontrada' });
  res.json(rows[0]);
}));

// CREATE
router.post('/', wrap(async (req, res) => {
  const { usuarioId, local, tipoResiduo, nivelRisco = 'Medio', status = 'Novo', data } = req.body;
  if (!usuarioId || !local || !tipoResiduo)
    return res.status(400).json({ erro: 'usuarioId, local e tipoResiduo são obrigatórios' });
  if (!RISCOS.includes(nivelRisco)) return res.status(400).json({ erro: `nivelRisco deve ser: ${RISCOS.join(', ')}` });
  if (!STATUS.includes(status)) return res.status(400).json({ erro: `status deve ser: ${STATUS.join(', ')}` });

  const [r] = data
    ? await db.query('INSERT INTO ocorrencia (usuarioId, local, tipoResiduo, nivelRisco, status, data) VALUES (?,?,?,?,?,?)',
        [usuarioId, local, tipoResiduo, nivelRisco, status, data])
    : await db.query('INSERT INTO ocorrencia (usuarioId, local, tipoResiduo, nivelRisco, status) VALUES (?,?,?,?,?)',
        [usuarioId, local, tipoResiduo, nivelRisco, status]);
  const [rows] = await db.query('SELECT * FROM ocorrencia WHERE id = ?', [r.insertId]);
  res.status(201).json(rows[0]);
}));

// UPDATE (parcial: só atualiza o que for enviado)
router.put('/:id', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM ocorrencia WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Ocorrência não encontrada' });
  const n = { ...rows[0], ...req.body };
  if (!RISCOS.includes(n.nivelRisco)) return res.status(400).json({ erro: `nivelRisco deve ser: ${RISCOS.join(', ')}` });
  if (!STATUS.includes(n.status)) return res.status(400).json({ erro: `status deve ser: ${STATUS.join(', ')}` });

  await db.query(
    'UPDATE ocorrencia SET usuarioId=?, local=?, tipoResiduo=?, nivelRisco=?, status=?, data=? WHERE id=?',
    [n.usuarioId, n.local, n.tipoResiduo, n.nivelRisco, n.status, n.data, req.params.id]);
  const [atual] = await db.query('SELECT * FROM ocorrencia WHERE id = ?', [req.params.id]);
  res.json(atual[0]);
}));

// DELETE
router.delete('/:id', wrap(async (req, res) => {
  const [r] = await db.query('DELETE FROM ocorrencia WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ erro: 'Ocorrência não encontrada' });
  res.status(204).end();
}));

module.exports = router;
EOF

cat > server.js <<'EOF'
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
EOF

npm pkg set scripts.start="node server.js" >/dev/null
echo "Pronto! Edite o .env com sua senha do MySQL e rode: npm start"
```


## Testes
Para testar o código do script.sql no MySQL Workbench ou pelo Shell.

Inicie o servidor pelo terminal com o comando:
```
node server.js
```

E em seguida siga estes passos para fazer os testes:
(Os testes serão feitos pela extensão do VsCode Thunder Client)
### Usuários
<details>
<summary>Listar</summary>

Ao usar a rota GET para listar teremos o seguinte resultado:
![listar](docs/listarUsuarios.png)
</details>
<details>
<summary>Buscar</summary>

Ao usar a rota GET para buscar teremos o seguinte resultado:
![buscar](docs/buscarUsuarios.png)
</details>
<details>
<summary>Criar</summary>

<details>
<summary>Erro</summary>

Ao tentar criar um usuario e houver erro ou falta de informação isso será mostrado:
![errocriar](docs/criarUsuarioErro.png)
</details>
<details>
<summary>Sucesso</summary>

Ao criar corretamente isso será mostrado:
![criar](docs/criarUsuario.png)
</details>
</details>
<details>
<summary>Atualizar</summary>

Ao atualizar um usuario isso será mostrado:
![atualizar](docs/atualizarUsuario.png)
</details>
<details>
<summary>Deletar</summary>

Ao deletar um usuário, o resultado será este:
![deletar](docs/deletarUsuario1.png)
![resultado](docs/deletarUsuario2.png)
Aqui deletamos o usuário criado anteriormente
</details>
<details>
<summary>Login</summary>

Ao fazer a função de login isso será mostrado:
![login](docs/loginUsuario.png)
</details>

### Ocorrencias
<details>
<summary>Listar</summary>

Ao listar as ocorrencias isso será mostrado:
![listar](docs/listarOcorr.png)
</details>
<details>
<summary>Buscar</summary>

Ao buscar uma ocorrencia isso será mostrado:
![buscar](docs/buscarOcorr.png)
</details>
<details>
<summary>Criar</summary>

Ao criar uma ocorrencia isso será mostrado:
![criar](docs/criarOcorr.png)
</details>
<details>
<summary>Atualizar</summary>

Ao atualizar uma ocorrencia isso será mostrado:
![atualizar](docs/atualizarOcorr.png)
</details>
<details>
<summary>Deletar</summary>

Ao deletar uma ocorrencia isso será mostrado:
![deletar](docs/deletarOcorr1.png)
![resultado](docs/deletarOcorr2.png)
Aqui foi deletado a ocorrencia criada anteriormente
</details>

## DER
![der](docs/der.png)

## MER
![mer](docs/mer.png)