# DUAL IA — servidor inicial

Este projeto é um ponto de partida para o site público DUAL IA. Ele mantém as chaves das APIs no servidor e implementa:
1. Claude e ChatGPT respondendo em paralelo;
2. cada IA revisando a resposta da outra;
3. uma síntese final consolidada.

## Requisitos
- Node.js 20 ou superior.
- Uma conta/API da OpenAI e uma da Anthropic, configuradas por um adulto responsável.
- Um serviço de hospedagem para publicar o servidor.

As APIs podem cobrar por uso. “Sem limite para visitantes” não significa custo ilimitado gratuito para quem opera o site. Antes de abrir ao público, configure orçamento, alertas, limites de requisição, proteção contra abuso e monitoração. Este exemplo ainda não inclui esses controles de produção.

## Rodar localmente
1. Descompacte o projeto.
2. Abra um terminal nesta pasta.
3. Execute `npm install`.
4. Copie `.env.example` para `.env`.
5. Preencha as chaves diretamente no `.env` local. Nunca envie o arquivo a ninguém nem faça commit dele.
6. Execute `npm start`.
7. Abra `http://localhost:3000`.

## Endpoint
`POST /api/chat`

Corpo:
```json
{ "message": "Sua pergunta" }
```

Retorna `claude`, `chatgpt`, `reviews` e `final`.

## Antes de publicar
- Sirva sempre por HTTPS.
- Guarde as chaves como variáveis secretas no painel do provedor de hospedagem, não em arquivos públicos.
- Adicione rate limiting por IP, proteção contra bots, limite de tamanho, política de privacidade e monitoramento de custos.
- Não prometa uso ilimitado até existir orçamento suficiente para pagar todas as chamadas.
- Confirme os nomes atuais dos modelos e os termos/idade mínima de cada provedor.
- Faça revisão de segurança e testes antes de disponibilizar ao público.
