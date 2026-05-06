# avaliacao-app

Aplicação Angular 21 para envio e visualização de avaliações.

## Pré-requisitos

- Node.js 20+
- npm 9+

## Instalação

```bash
npm install
```

## Rodando em desenvolvimento

O projeto inclui um **proxy reverso** configurado para redirecionar as chamadas
`/avaliacao` e `/intervalos` para o backend Go em `http://localhost:8080`.

```bash
npm start
```

A aplicação ficará disponível em `http://localhost:4200`.

> **Certifique-se** de que o backend Go está rodando em `http://localhost:8080`
> antes de iniciar o Angular.

## Build de produção

```bash
npm run build
```

Os artefatos serão gerados em `dist/avaliacao-app/`.

---

## Fluxo da aplicação

1. Usuário preenche a descrição e seleciona uma nota de 0 a 10.
2. Ao clicar em **Enviar avaliação**, o app faz `POST /avaliacao` com:
   ```json
   { "descricao": "...", "nota": 8 }
   ```
3. Com `success: true` na resposta, faz `GET /intervalos` e exibe o gráfico de
   distribuição de notas.
4. O botão **Nova avaliação** reinicia o formulário.

## Proxy config (`proxy.conf.json`)

Se o backend rodar em uma porta diferente, edite o arquivo:

```json
{
  "/avaliacao": {
    "target": "http://localhost:8080",
    ...
  },
  "/intervalos": {
    "target": "http://localhost:8080",
    ...
  }
}
```
