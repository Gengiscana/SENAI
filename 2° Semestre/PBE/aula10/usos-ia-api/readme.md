Código gerador: (utlize por meio do GitBash)
Feito por meio de IA

```
mkdir -p usos-ia-api/routes && cd usos-ia-api
npm init -y >/dev/null
npm install express mysql2 cors dotenv bcryptjs

cat > .env <<'EOF'
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=usos_ia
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
  connectionLimit: 10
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

cat > routes/usoia.js <<'EOF'
const router = require('express').Router();
const db = require('../db');
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

const TIPOS = ['Empresa', 'Escola', 'Outros'];
const RISCOS = ['Baixo', 'Medio', 'Alto'];
const BOOLS = [true, false, 0, 1, 'true', 'false', '0', '1'];
const toBool = v => v === true || v === 1 || v === '1' || v === 'true';
const fmt = r => ({ ...r, revisaoHumana: !!r.revisaoHumana });

// READ - listar (filtros: ?tipo=Escola&nivelRisco=Alto&usuarioId=1&revisaoHumana=false)
router.get('/', wrap(async (req, res) => {
  const filtros = [], valores = [];
  for (const campo of ['tipo', 'nivelRisco', 'usuarioId']) {
    if (req.query[campo]) { filtros.push(`o.${campo} = ?`); valores.push(req.query[campo]); }
  }
  if (req.query.revisaoHumana !== undefined) {
    filtros.push('o.revisaoHumana = ?');
    valores.push(toBool(req.query.revisaoHumana) ? 1 : 0);
  }
  const where = filtros.length ? 'WHERE ' + filtros.join(' AND ') : '';
  const [rows] = await db.query(
    `SELECT o.*, u.nome AS usuarioNome
       FROM usoia o JOIN usuario u ON u.id = o.usuarioId
       ${where} ORDER BY o.id`, valores);
  res.json(rows.map(fmt));
}));

// READ - buscar um
router.get('/:id', wrap(async (req, res) => {
  const [rows] = await db.query(
    `SELECT o.*, u.nome AS usuarioNome
       FROM usoia o JOIN usuario u ON u.id = o.usuarioId
      WHERE o.id = ?`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Uso de IA não encontrado' });
  res.json(fmt(rows[0]));
}));

// CREATE
router.post('/', wrap(async (req, res) => {
  const { usuarioId, sistema, finalidade, tecnologia,
          tipo = 'Empresa', nivelRisco = 'Baixo', revisaoHumana = true } = req.body;
  if (!usuarioId || !sistema || !finalidade || !tecnologia)
    return res.status(400).json({ erro: 'usuarioId, sistema, finalidade e tecnologia são obrigatórios' });
  if (!TIPOS.includes(tipo)) return res.status(400).json({ erro: `tipo deve ser: ${TIPOS.join(', ')}` });
  if (!RISCOS.includes(nivelRisco)) return res.status(400).json({ erro: `nivelRisco deve ser: ${RISCOS.join(', ')}` });
  if (!BOOLS.includes(revisaoHumana)) return res.status(400).json({ erro: 'revisaoHumana deve ser true ou false' });

  const [r] = await db.query(
    'INSERT INTO usoia (usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco, revisaoHumana) VALUES (?,?,?,?,?,?,?)',
    [usuarioId, sistema, tipo, finalidade, tecnologia, nivelRisco, toBool(revisaoHumana) ? 1 : 0]);
  const [rows] = await db.query('SELECT * FROM usoia WHERE id = ?', [r.insertId]);
  res.status(201).json(fmt(rows[0]));
}));

// UPDATE (parcial: só atualiza o que for enviado)
router.put('/:id', wrap(async (req, res) => {
  const [rows] = await db.query('SELECT * FROM usoia WHERE id = ?', [req.params.id]);
  if (!rows.length) return res.status(404).json({ erro: 'Uso de IA não encontrado' });
  const n = { ...rows[0], ...req.body };
  if (!TIPOS.includes(n.tipo)) return res.status(400).json({ erro: `tipo deve ser: ${TIPOS.join(', ')}` });
  if (!RISCOS.includes(n.nivelRisco)) return res.status(400).json({ erro: `nivelRisco deve ser: ${RISCOS.join(', ')}` });
  if (!BOOLS.includes(n.revisaoHumana)) return res.status(400).json({ erro: 'revisaoHumana deve ser true ou false' });

  await db.query(
    `UPDATE usoia SET usuarioId=?, sistema=?, tipo=?, finalidade=?, tecnologia=?, nivelRisco=?, revisaoHumana=? WHERE id=?`,
    [n.usuarioId, n.sistema, n.tipo, n.finalidade, n.tecnologia, n.nivelRisco,
     toBool(n.revisaoHumana) ? 1 : 0, req.params.id]);
  const [atual] = await db.query('SELECT * FROM usoia WHERE id = ?', [req.params.id]);
  res.json(fmt(atual[0]));
}));

// DELETE
router.delete('/:id', wrap(async (req, res) => {
  const [r] = await db.query('DELETE FROM usoia WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ erro: 'Uso de IA não encontrado' });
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

app.get('/', (req, res) => res.json({ api: 'Usos de IA', status: 'ok' }));
app.use('/usuarios', require('./routes/usuarios'));
app.use('/usoia', require('./routes/usoia'));

// Tratamento central de erros do MySQL
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ erro: 'Registro duplicado (email já cadastrado)' });
  if (err.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ erro: 'usuarioId não existe' });
  if (err.code === 'ER_ROW_IS_REFERENCED_2') return res.status(409).json({ erro: 'Não é possível excluir: usuário possui registros de uso de IA' });
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`));
EOF

npm pkg set scripts.start="node server.js" >/dev/null
echo "Pronto! Edite o .env com sua senha do MySQL e rode: npm start"
```

## Testes das rotas
### Usuarios
<details>
<summary>Listar</summary>

Ao listar os usuários isso será mostrado:
![listar](docs/listarUsuarios.png)
</details>
<details>
<summary>Buscar</summary>

Ao buscar um usuário isso será mostrado:
![buscar](docs/buscarUsuarios.png)
</details>
<details>
<summary>Criar</summary>

Ao criar um usuário isso será mostrado:
![criar](docs/criarUsuario.png)
</details>
<details>
<summary>Atualizar</summary>

Ao atualizar um usuário isso será mostrado:
![atualizar](docs/atualizarUsuario.png)
</details>
<details>
<summary>Excluir</summary>

<details>
<summary>Erro</summary>

Ao tentar excluir um usuário com registros isso é mostrado:
![erroDelete](docs/erroExcluirUsuario.png)
</details>

<details>
<summary>Sucesso</summary>

Isso é o que aparece quando o usuário é excluido:
![excluir](docs/excluirUsuario.png)
</details>
</details>
<details>
<summary>Login</summary>

Ao fazer login em um usuário isso é mostrado:
![login](docs/loginUsuario.png)
(O usuário da Ana Souza foi recriado para fazer esse teste)
</details>

## DER
![der](docs/DER.png)

## MER
![mer](docs/MER.png)