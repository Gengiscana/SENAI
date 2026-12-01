# Gestão de Eventos Climáticos
Projeto para aulas de back-end, com o objetivo de criar uma API RESTful para gerenciar eventos climáticos conectando Node.js com MariaDB. O projeto inclui funcionalidades para cadastrar, listar, atualizar e excluir eventos climáticos, bem como autenticação de usuários.
<br><img alt="MER" src="docs/mer_der_conceitual.png">
<br><img alt="DC" src="docs/uml_dc.png">

## Tecnologias utilizadas
- Node.js
- Express.js
- MariaDB (XAMPP">
- VsCode
# Instruções para testar
- 1 Clonar o repositório
- 2 Instalar as dependências com `npm install`
- 3 Configurar o banco de dados MariaDB com as tabelas necessárias
    - Abra o XAMPP de start no Mysql, abra o **Shell** acesse o MariaDB com o comando:
    ```bash
    mysql -u root
    ```
    - Copie e cole o conteúdo do arquivo `db/script.sql` no shell do MariaDB para criar e popular o banco de dados.
- 4 Iniciar o servidor com `npm run dev`
- 5 Testar as rotas da API utilizando o Thunder Client ou Insomnia ou Postman, conforme especificado no arquivo `src/rotes.js`.

## Testes com Thunder Client
### Usuário
<details><summary>Listar Usuários</summary><img alt="Screeshot01" src="./docs/testes/screenshot01.png"></details>
<details><summary>Cadastrar novo usuário</summary><img alt="Screeshot02" src="./docs/testes/screenshot02.png"></details>
<details><summary>Atualizar usuário</summary><img alt="Screenshot05" src="./docs/teste/screenschot05.png"></details>
<details><summary>Excluir usuário</summary><img alt="Screnshot06" src="./docs/testes/screenshot06.png"></details>
<details><summary>Login usuário</summary><img alt="Screnshot07" src="./docs/testes/Screenshot07.png"></details>

### Evento
<details><summary>Listar Eventos</summary><img alt="Screeshot03" src="./docs/testes/screenshot03.png"></details>
<details><summary>Listar Eventos (Resumo)</summary><img alt="Screeshot08" src="./docs/testes/screenshot08.png"></details>
<details><summary>Cadastrar novo Evento</summary><img alt="Screeshot04" src="./docs/testes/screenshot04.png"></details>
<details><summary>Atualizar Evento</summary><img alt="Screeshot09" src="./docs/testes/screenshot09.png"></details>
<details><summary>Excluir Evento</summary><img alt="Screeshot10" src="./docs/testes/screenshot10.png"></details>