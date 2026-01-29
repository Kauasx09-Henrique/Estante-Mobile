<h1 align="center">
  📚 Marcador - Mobile
</h1>

<p align="center">
  <img alt="License" src="https://img.shields.io/static/v1?label=license&message=MIT&color=84CC16&labelColor=0F172A">
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-v0.76-blue?logo=react&color=84CC16&labelColor=0F172A">
  <img alt="Expo" src="https://img.shields.io/badge/Expo-52.0-white?logo=expo&color=84CC16&labelColor=0F172A">
</p>

<p align="center">
  <strong>Seu companheiro definitivo para rastrear leituras, competir com amigos e gamificar seu hábito de ler.</strong>
</p>

<p align="center">
  <a href="#-projeto">Projeto</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-tecnologias">Tecnologias</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-funcionalidades">Funcionalidades</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-layout">Layout</a>&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;
  <a href="#-como-executar">Como Executar</a>
</p>

<br>

## 💻 Projeto

O **Marcador** é uma aplicação mobile desenvolvida para ajudar leitores a organizarem sua vida literária. Diferente de apps comuns, o foco aqui é a **socialização e gamificação**. O usuário pode desafiar amigos para uma "Leitura Conjunta" (Duo), acompanhar o progresso em tempo real, conversar via chat integrado e disputar posições no Ranking Global.

Este repositório contém o **Front-end Mobile** da aplicação.

## 🚀 Tecnologias

Este projeto foi desenvolvido com as seguintes tecnologias e bibliotecas:

- **[React Native](https://reactnative.dev/)** (via Expo)
- **[React Navigation](https://reactnavigation.org/)** (Stack & Bottom Tabs)
- **[Axios](https://axios-http.com/)** (Consumo de API REST)
- **[Lucide React Native](https://lucide.dev/)** (Ícones modernos)
- **[Context API](https://reactjs.org/docs/context.html)** (Gerenciamento de Autenticação e Estado Global)
- **[React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)** (Animações fluidas no Ranking e Listas)

## ✨ Funcionalidades

- **🏠 Home Inteligente:** Visualização rápida de leituras em andamento com barras de progresso visuais.
- **📚 Estante Virtual (Galeria):** Separação automática de livros "Lidos" em uma galeria visual premium com reflexos e estatísticas.
- **⚔️ Modo Duo (Leitura Conjunta):**
  - Competição 1x1 em tempo real.
  - Chat integrado por livro.
  - Comparação visual de progresso (Eu vs. Amigo).
- **🏆 Ranking Gamificado:** Leaderboard com animações de pódio para os top 3 leitores (Ouro, Prata e Bronze).
- **👤 Perfil de Usuário:** Gestão de avatar e dados pessoais.

## 🎨 Layout

O design foi construído com foco em **UX/UI moderno**, utilizando uma paleta de cores consistente e elementos visuais de alta fidelidade.

- **Cor Primária:** `#84CC16` (Lime Green)
- **Background:** `#F8FAFC` (Slate 50)
- **Estilo:** Clean, com uso de sombras suaves (elevation), cards flutuantes e feedback visual animado.

*(Espaço reservado para colocar prints ou GIFs do app funcionando)*

## 📦 Como Executar

### Pré-requisitos

Antes de começar, você vai precisar ter instalado em sua máquina as seguintes ferramentas:
[Git](https://git-scm.com), [Node.js](https://nodejs.org/en/). Além disso, é bom ter um editor para trabalhar com o código como [VSCode](https://code.visualstudio.com/).

Você também precisará do **Backend** rodando para que o aplicativo funcione:
> Acesse o repositório do Backend aqui: [Link para o seu repo do backend]

### 🎲 Rodando o Mobile

```bash
# Clone este repositório
$ git clone [https://github.com/SEU_USUARIO/marcador-mobile.git](https://github.com/SEU_USUARIO/marcador-mobile.git)

# Acesse a pasta do projeto no terminal/cmd
$ cd marcador-mobile

# Instale as dependências
$ npm install

# Execute a aplicação
$ npx expo start
