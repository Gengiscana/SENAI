const API_URL = 'http://localhost:3000'

const btnCadastrar = document.getElementById('btnCadastrar')
const btnCancelar = document.getElementById('btnCancelar')
const modal = document.getElementById('modalCadastro')
const form = document.getElementById('formDisco')
const lista = document.getElementById('listarDiscos')
const mensagemVazia = document.getElementById('mensagemVazia')
let idEditando = null

btnCadastrar.addEventListener('click', () => {
    modal.showModal()
})

btnCancelar.addEventListener('click', () => {
    modal.close()
})

modal.addEventListener('close', () => {
    idEditando = null
    form.reset()
})

async function carregarDisco() {
    try {
        const resposta = await fetch(`${API_URL}/listar`)
        if (!resposta.ok) throw new Error('Erro ' + resposta.status)
        const discos = await resposta.json()

        lista.innerHTML = ''
        if (!discos.length) {
            mensagemVazia.hidden = false
            lista.appendChild(mensagemVazia)
            return
        }
        mensagemVazia.hidden = true

        discos.forEach(disco => {
            criarCard(disco.id, disco.album, disco.artista, disco.genero, disco.imagem_url, disco.preco)
        })
    } catch (erro) {
        console.error("Erro ao carregar discos:", erro)
        alert('Não foi possível conectar ao servidor.')
    }
}

// Cadastrar novo disco (Post)

form.addEventListener('submit', async (evento) => {
    evento.preventDefault()
    if (idEditando) {
        await atualizarDisco(idEditando)
    } else {
        await cadastrarDisco()
    }
})


async function cadastrarDisco() {
    const novoDisco = {
        album: document.getElementById('album').value.trim(),
        artista: document.getElementById('artista').value.trim(),
        genero: document.getElementById('genero').value.trim(),
        imagem: document.getElementById('imagem').value.trim(),
        preco: Number(document.getElementById('preco').value)
    }

    try {
        const resposta = await fetch(API_URL + '/cadastrar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(novoDisco)
        })
        if (resposta.ok) {
            form.reset()
            modal.close()
            carregarDisco()
        } else {
            alert('Erro ao salvar disco. Verificar database.')
        }
    } catch (erro) {
        console.error('Erro na requisição:', erro)
        alert('Erro de conexão com o servidor.')
    }
}

async function atualizarDisco(id) {
    const discoAtualizado = {
        album: document.getElementById('album').value.trim(),
        artista: document.getElementById('artista').value.trim(),
        genero: document.getElementById('genero').value.trim(),
        imagem: document.getElementById('imagem').value.trim(),
        preco: Number(document.getElementById('preco').value)
    }

    try {
        const resp = await fetch(API_URL + '/atualizar/' + id, {
            method: 'PUT',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(discoAtualizado)
        })

        if (resp.ok) {
            modal.close()
            carregarDisco()
        } else {
            alert("Erro ao atualizar o disco. Verifica o Banco de Dados.")
        }
    } catch (erro) {
        console.error('Erro na requisição: ' + erro)
        alert('Erro de Conexão com o servidor.')
    }
}

async function deletarDiscos(id) {
    if (!confirm('Excluir este disco?')) return

    try {
        const resp = await fetch(API_URL + '/deletar/' + id, {
            method: 'DELETE'
        })
        if (resp.ok) {
            carregarDisco()
        } else {
            alert("Erro ao excluir o disco. Verifique o Banco de Dados.")
        }
    } catch (erro) {
        console.error("Erro na requisição: ", erro)
        alert("Erro de conexão com o servidor.")
    }
}

function criarCard(id, album, artista, genero, imagem, preco) {

    const card = document.createElement('article')
    card.classList.add('card-disco')

    const capa = document.createElement('div')
    capa.classList.add('capa')

    const imagemCapa = document.createElement('img')
    imagemCapa.src = imagem
    capa.appendChild(imagemCapa)

    const info = document.createElement('div')
    info.classList.add('info-disco')

    const titulo = document.createElement('h3')
    titulo.textContent = album

    const nomeArtista = document.createElement('p')
    nomeArtista.textContent = "Artista: " + artista

    const nomeGenero = document.createElement('p')
    nomeGenero.textContent = "Gênero: " + genero

    const valor = document.createElement('strong')
    valor.classList.add("preco")
    valor.textContent = Number(preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

    const acoesCard = document.createElement('div')
    acoesCard.classList.add('acoes-card')

    const btnEditar = document.createElement('button')
    btnEditar.type = 'button'
    btnEditar.classList.add('btn-editar')
    btnEditar.textContent = 'Editar'

    btnEditar.addEventListener('click', () => {
        idEditando = id
        document.getElementById('album').value = album
        document.getElementById('artista').value = artista
        document.getElementById('genero').value = genero
        document.getElementById('imagem').value = imagem
        document.getElementById('preco').value = preco
        modal.showModal()
    })

    const btnExcluir = document.createElement('button')
    btnExcluir.type = 'button'
    btnExcluir.classList.add('btn-excluir')
    btnExcluir.textContent = 'Excluir'

    btnExcluir.addEventListener('click', () => deletarDiscos(id))

    acoesCard.append(btnEditar, btnExcluir)
    info.append(titulo, nomeArtista, nomeGenero, valor, acoesCard)
    card.append(capa, info)
    lista.append(card)
}


carregarDisco()