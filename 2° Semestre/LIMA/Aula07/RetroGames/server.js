const express = require("express")
const cors = require("cors")
const mysql = require("mysql2")

//Configuração conexão BD
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "db_retrogames"
})

db.connect((erro) => {
    if (erro) {
        console.error("Erro ao conectar o mysql:", erro)
    } else {
        console.log("Conectado ao BD com sucesso!")
    }
})

//Listar jogos
const mostrarJogos = (req, res) => {
    const sql = "SELECT id, titulo, plataforma, desenvolvedora, imagem_url, preco from jogos"

    db.query(sql, (erro, resultados) => {
        if (erro) {
            return res.status(500).send("Erro ao consultar o BD")
        }
        res.send(resultados)
    })
}
//Cadastrar jogo
const novoJogo = (req, res) => {
    const { titulo, plataforma, desenvolvedora, imagem, preco } = req.body
    if (titulo && plataforma && desenvolvedora && imagem && preco) {
        const sql = "INSERT INTO jogos (titulo, plataforma, desenvolvedora, imagem_url, preco) VALUES (?, ?, ?, ?, ?)"
        const valores = [titulo, plataforma, desenvolvedora, imagem, preco]

        db.query(sql, valores, (erro, resultado) => {
            if (erro) {
                return res.status(500).send("Erro ao inserir jogo")
            }
            res.send("Jogo cadastrado com sucesso")
        })
    } else {
        res.status(400).send("Erro: Preencha todos os campos")
    }
}

//Astualizar jogo
const atualizarJogo = (req, res) => {
    const { id } = req.params
    const { titulo, plataforma, desenvolvedora, imagem, preco } = req.body

    if (titulo && plataforma && desenvolvedora && imagem && preco) {
        const sql = "UPDATE jogos SET titulo = ?, plataforma = ?, desenvolvedora = ?, imagem_url = ?, preco = ? WHERE id = ?"
        const valores = [titulo, plataforma, desenvolvedora, imagem, preco, id]

        db.query(sql, valores, (erro, resultado) => {
            if (erro) {
                return res.status(500).send("Erro ao atualizar jogo")
            }
            res.send("Jogo atualizado com sucesso")
        })
    } else {
        res.status(400).send("Erro: Preencha todos os campos")
    }
}

//Deletar jogo
const deletarJogo = (req, res) => {
    const { id } = req.params

    db.query("DELETE FROM jogos WHERE id = ?", [id], (erro) => {
        if (erro) {
            return res.status(500).send("Erro ao excluir jogo")
        }
        res.send("Jogo excluído com sucesso")
    })
}

//Middlewares
const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

const porta = 3000

//Rotas
app.get("/listar", mostrarJogos)
app.post("/cadastrar", novoJogo)
app.put("/atualizar/:id", atualizarJogo)
app.delete("/deletar/:id", deletarJogo)

app.listen(porta, () => {
    console.log(`Servidor rodando >:3 porta ${porta}`)
})