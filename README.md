# geralink · Gerador de Link para WhatsApp e QR Code

Gere em segundos um **link direto para o WhatsApp** (com mensagem pronta) e um **QR Code** personalizado para imprimir ou postar.

Identidade visual em **laranja forte** e **tons de roxo**.

## Funcionalidades

- **Link de WhatsApp** (`wa.me`) com seletor de país, máscara de telefone brasileiro e validação
- **Mensagem pronta** opcional, com sugestões rápidas (informações, orçamento, agendamento…)
- **Seletor de emojis** por categoria (carinhas, corações, negócios, comida, festa…) inserindo direto no cursor
- **Símbolos de código ALT** (♥ Alt+3, → Alt+26, © Alt+0169, ½ Alt+171…) com o código exibido em cada símbolo
- **QR Code de qualquer link ou texto** (site, Instagram, cardápio, PIX copia-e-cola…)
- QR Code em alta resolução (1024 px) com **cor personalizável** e "olhos" em laranja
- Copiar link, testar link, **baixar PNG** e compartilhar (no celular)
- **Histórico** dos últimos links gerados (salvo só no seu navegador)
- **Links e QR Codes que não vencem**: são fixos e funcionam para sempre, enquanto o número ou endereço existir
- Responsivo e sem cadastro, 100% no navegador: nada é enviado a servidor

## Como usar

Abra o `index.html` no navegador, ou rode um servidor local:

```bash
npx serve .
# ou
python -m http.server 8000
```

No VS Code, a extensão **Live Server** também funciona: clique com o botão direito em `index.html` → *Open with Live Server*.

## Publicar no GitHub Pages

1. No repositório, vá em **Settings → Pages**
2. Em *Source*, escolha **Deploy from a branch** → `main` / `root`
3. Em alguns minutos o site fica no ar em **https://geralink.raphavanti.com.br** (domínio próprio configurado no arquivo `CNAME`)

## Estrutura

```
├── index.html     # estrutura da página
├── style.css      # identidade visual (laranja + roxo)
├── script.js      # lógica: link wa.me, QR Code, histórico, seletores
├── caracteres.js  # listas de emojis e símbolos de código ALT
└── lib/qrcode.js  # biblioteca qrcode-generator (MIT, Kazuhiko Arase)
```

## Tecnologias

HTML, CSS e JavaScript puro · [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) · fontes Sora e Inter

---

Desenvolvido por [Raphaela Vanti](https://dev.raphavanti.com.br/)
