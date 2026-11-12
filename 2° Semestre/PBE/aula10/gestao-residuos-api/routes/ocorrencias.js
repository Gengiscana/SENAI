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
