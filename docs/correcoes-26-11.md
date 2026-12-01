Relatório técnico · Julius – Controle Financeiro

# Cabeçalhos de segurança do Julius

Correções aplicadas em novembro de 2026

## 1 Visão geral

Este relatório reúne três correções de segurança feitas no Julius. Todas usam cabeçalhos HTTP, que são instruções enviadas pelo servidor para o navegador seguir. O Quadro 1 resume cada uma.

Quadro 1 – Correções aplicadas

| Cabeçalho | Protege contra | Onde foi aplicado |
| --- | --- | --- |
| `X-Content-Type-Options: nosniff` | Navegador ler um arquivo como outro tipo (MIME sniffing) | Backend (todas as respostas) e Vite em desenvolvimento |
| `X-Frame-Options: DENY` | Clickjacking, com o Julius carregado dentro de outro site | Backend (todas as respostas), Vite em desenvolvimento e `vite preview` |
| `Content-Security-Policy` | Carregamento de scripts e recursos de origens não autorizadas, reduzindo o impacto de XSS | Vite em desenvolvimento |

Fonte: elaborado pelos autores (2026).

## 2 X-Content-Type-Options: nosniff

### 2.1 Problema

Alguns navegadores tentam "adivinhar" o tipo de um arquivo olhando o conteúdo dele, mesmo quando o servidor já informou o tipo no `Content-Type`. Isso se chama *MIME sniffing*. Como o Julius guarda arquivos enviados pelos usuários, um arquivo declarado como imagem poderia acabar sendo lido como HTML ou script, o que abre espaço para ataques de XSS.

Com o `nosniff`, o navegador para de adivinhar e usa o tipo informado pelo servidor. Ele também bloqueia scripts e folhas de estilo cujo tipo não bate com o esperado. A OWASP recomenda esse cabeçalho para aplicações web.

No Julius, o cabeçalho só era enviado na rota que entrega os arquivos anexados às despesas. As respostas JSON da API, as mensagens de erro e a documentação Swagger em `/api/docs` saíam sem ele.

### 2.2 Solução

O backend passou a enviar o `nosniff` em todas as respostas. Para isso, foi criado o middleware `securityHeaders.js`, sem usar a biblioteca Helmet. O pedido era só este cabeçalho, e o Helmet ativa outras regras junto, que poderiam quebrar a tela do Swagger.

O middleware é registrado logo depois de criar o `app`, antes do `express.json()` e das rotas. O Express executa os middlewares na ordem em que foram registrados. Por isso o cabeçalho já está definido antes de qualquer resposta, inclusive as de erro. A linha que definia o cabeçalho só na rota de anexos, em `attachmentView.js`, foi removida por ficar repetida.

Listagem 1 – Registro do middleware em app.js

```
import securityHeaders from "./middlewares/securityHeaders.js";

const app = express();
app.use(securityHeaders);
app.use(express.json());
```

Fonte: elaborado pelos autores (2026).

## 3 X-Frame-Options: DENY

### 3.1 Problema

Sem esse cabeçalho, qualquer site pode carregar o Julius dentro de um `<iframe>`. Um atacante pode deixar esse frame invisível por cima de uma página falsa e induzir o usuário logado a clicar em botões do Julius sem perceber, por exemplo para excluir uma despesa ou alterar dados da conta. Esse ataque se chama *clickjacking*.

Com o valor `DENY`, o navegador se recusa a exibir a página dentro de qualquer frame, inclusive em frames da própria origem. A OWASP recomenda essa proteção para aplicações que não precisam ser incorporadas em outros sites.

Foi escolhido `DENY` em vez de `SAMEORIGIN` porque o Julius não carrega as próprias páginas em frames. O único `<iframe>` do frontend, no componente `AttachmentViewer`, mostra comprovantes em PDF a partir de uma URL `blob:` criada com o arquivo baixado pela API. Esse documento não é carregado por HTTP, então o cabeçalho não o bloqueia.

### 3.2 Solução

No backend, o cabeçalho foi adicionado ao mesmo middleware `securityHeaders.js` da correção anterior, que passou a definir os dois cabeçalhos (Listagem 2).

Listagem 2 – Middleware securityHeaders

```
export default function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  next();
}
```

Fonte: elaborado pelos autores (2026).

O HTML da interface não passa pelo Express, porque é entregue pelo Vite. Por isso o cabeçalho também foi colocado em `server.headers`, usado pelo `npm run dev`, e em `preview.headers`, usado pelo `vite preview`. Nenhuma dependência foi adicionada.

## 4 Content-Security-Policy

### 4.1 Problema

Sem uma Content-Security-Policy (CSP), o navegador carrega scripts, estilos, imagens e conexões de qualquer origem que a página pedir. Se um atacante conseguir injetar conteúdo na página, o código injetado pode rodar e enviar dados para fora. A CSP é uma política enviada pelo servidor que limita de onde cada tipo de recurso pode vir. Ela reduz o impacto de injeções, inclusive de alguns tipos de XSS, mas não substitui a validação e a codificação segura dos dados exibidos.

### 4.2 Solução

A política foi adicionada em `server.headers`, no arquivo `frontend/vite.config.js`. No mesmo bloco também entraram `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` e `X-Frame-Options: DENY`.

Listagem 3 – Política CSP aplicada

```
default-src 'self';
base-uri 'none';
object-src 'none';
frame-ancestors 'none';
form-action 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data:;
font-src 'self' data:;
connect-src 'self' ws://localhost:5173
```

Fonte: elaborado pelos autores (2026).

Quadro 2 – O que cada diretiva faz

| Diretiva | Efeito |
| --- | --- |
| `default-src 'self'` | Por padrão, só aceita recursos da própria origem. |
| `base-uri 'none'` | Impede que a página defina uma URL base diferente. |
| `object-src 'none'` | Bloqueia plugins e objetos embutidos. |
| `frame-ancestors 'none'` | Impede que a página seja carregada em frames. É a forma moderna do `X-Frame-Options: DENY`, e os dois podem conviver. |
| `form-action 'self'` | Formulários só enviam dados para a própria origem. |
| `script-src 'self'` | Scripts só da própria origem. JavaScript inline não foi liberado. |
| `style-src 'self' 'unsafe-inline'` | Estilos da própria origem e inline, porque a interface React usa estilos dinâmicos. A exceção não vale para scripts. |
| `img-src` e `font-src` | Própria origem, com `data:` liberado para recursos embutidos. |
| `connect-src` | Própria origem e o WebSocket que o Vite usa para recarregar a página em desenvolvimento. |

Fonte: elaborado pelos autores (2026).