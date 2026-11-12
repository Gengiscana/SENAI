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
