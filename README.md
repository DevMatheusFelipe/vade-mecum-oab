<p align="center">
  <img src="og-image.png" alt="Vade Mecum OAB · LADPOG" width="100%">
</p>

<p align="center">
  <a href="https://devmatheusfelipe.github.io/vade-mecum-oab/"><img alt="Acessar a plataforma" src="https://img.shields.io/badge/acessar-plataforma-990000?style=for-the-badge"></a>
  <img alt="Projeto de extensão" src="https://img.shields.io/badge/PIBIEX-UNITINS%20Dian%C3%B3polis-990000?style=for-the-badge">
  <img alt="Gratuito" src="https://img.shields.io/badge/acesso-gratuito-EA2700?style=for-the-badge">
</p>

# Vade Mecum OAB

Plataforma de estudos para o Exame de Ordem Unificado (OAB): lei seca, explicações didáticas, comentários, edital verticalizado, simulados, estudo reverso e controle de progresso.

Produto acadêmico do projeto de extensão da **Liga Acadêmica de Direito Privado Orlando Gomes (LADPOG)**, vinculado ao PIBIEX da UNITINS, câmpus Dianópolis.

| | |
|---|---|
| **Autor** | Matheus Felipe Silva Dias Soares |
| **Coautor** | André |
| **Orientação** | Prof. Dr. Danilo Mergulhão |

## Como usar

Acesse **https://devmatheusfelipe.github.io/vade-mecum-oab/** ou abra o `index.html` em um navegador. Não há etapa de build. No celular, a página pode ser adicionada à tela inicial como um aplicativo.

A versão online também está em https://claude.ai/artifact/WGtQ34L6DgqapkoYztmFp6. Recursos como a sincronização entre aparelhos e o download de planilhas dependem do ambiente dessa versão.

## Estrutura

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Aplicação completa (interface, simulados, progresso) |
| `material.js` | Material de estudo: lei seca e comentários |
| `ladpog-*.png` | Logotipos da LADPOG |
| `og-image.png`, `favicon.png`, `apple-touch-icon.png`, `icon-512.png` | Imagem de compartilhamento e ícones |
| `manifest.webmanifest` | Instalação como aplicativo no celular |
| `conta.js` | Login, verificação de e-mail e conexão com o banco de dados |
| `firestore.rules` | Regras de segurança do banco |
| `404.html` | Página de erro com a identidade da LADPOG |

## Privacidade e estatísticas

Cada estudante cria uma conta com e-mail e senha e confirma o e-mail no primeiro acesso. O progresso fica salvo na conta (Firebase Authentication e Cloud Firestore, em São Paulo), e a pessoa continua de onde parou em qualquer aparelho. As regras de segurança do banco estão em `firestore.rules`: cada pessoa só lê e grava o próprio progresso, e o ranking mostra apenas o apelido e os números de desempenho. No endereço público do GitHub Pages, o site conta visitas de forma anônima com o [GoatCounter](https://www.goatcounter.com), sem cookies e sem identificar quem acessa: são registradas apenas as páginas vistas, o país, o navegador e o tipo de aparelho.

---

<p align="center">
  <img src="ladpog-vert.png" alt="LADPOG" width="160"><br>
  <sub>Liga Acadêmica de Direito Privado Orlando Gomes · Projeto de extensão · UNITINS, câmpus Dianópolis</sub>
</p>
