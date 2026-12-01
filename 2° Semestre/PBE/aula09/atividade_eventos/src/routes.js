const express = require("express")
const router = express.Router()

const Usuario = require('./controllers/usuario')
const Evento = require('./controllers/evento')

const rotaInicial = (req, res) => {
    res.json("Back-end Eventos Climáticos respondendo")
}

router.get('/', rotaInicial)
router.post('/usuarios', Usuario.cadastrar)
router.get('/usuarios', Usuario.listar)
router.patch('/usuarios/:id', Usuario.atualizar)
router.delete('/usuarios/:id', Usuario.deletar)
router.post('/usuarios/login', Usuario.login)
router.post('/eventos', Evento.cadastrar)
router.get('/eventos', Evento.listar)
router.get('/eventos/resumo', Evento.resumo)
router.patch('/eventos/:id', Evento.atualizar)
router.delete('/eventos/:id', Evento.deletar)

module.exports = router