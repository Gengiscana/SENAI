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
