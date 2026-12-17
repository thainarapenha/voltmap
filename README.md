# VoltMap

<img width="4096" height="3072" alt="voltmap" src="https://github.com/user-attachments/assets/b4db8f93-05b7-44eb-81ef-b4c368c253a3" />

O Voltmap é um aplicativo mobile em desenvolvimento para localizar e consultar pontos de recarga para veículos elétricos.

A proposta é facilitar a busca por estações de recarga, permitindo visualizar os pontos disponíveis no mapa, consultar informações de cada estação e salvar locais favoritos para acessá-los posteriormente.

<div align="center">React Native | TypeScript | MapBox | GeoJson | Open Charge Map API | Expo</div>

## O que já foi desenvolvido

### Telas e modais
- [x] Tela principal do mapa
- [x] Tela de estações salvas (favoritos)
- [x] Modal de detalhes da estação
- [x] Banners com mensagem de erro

### Mapa e localização
- [x] Integração do mapa com Mapbox.
- [x] Exibição de estações de recarga utilizando a Open Charge Map API.
- [x] Agrupamento de marcadores (clusters) para melhorar a visualização no mapa.
- [x] Seleção de uma estação e exibição dos seus detalhes em um painel inferior.
- [x] Solicitação e utilização da localização do dispositivo.
- [x] Ação para centralizar o mapa na localização atual do usuário.
- [x] Abertura de uma estação favorita diretamente no mapa.

### Carregamento e conectividade
- [x] Monitoramento da conexão com a internet.
- [x] Identificação de falhas de comunicação com a API.
- [x] Retentativas automáticas no carregamento das estações.
- [x] Controle de retentativas exponenciais.
- [x] Suspensão e retomada das tentativas conforme a conectividade.
- [x] Feedback visual para falhas no carregamento das estações.

### Integrações
- [x] MapBox
- [x] Open Charge Map API

##  O que falta:
- [ ] Ajustar o níveis e animações de zoom
- [ ] Melhorar carregamento e atualização das estações
- [ ] Pesquisa de estações
- [ ] Tela de configuração e permissão
- [ ] Implementar Nominatim
- [ ] Sincronização de dados
- [ ] Testes automatizados
- [ ] i18n de tradução
- [ ] Code Review de novas implementações
- [ ] Atualizar documentação

## Observações:
Para executar o projeto existem duas possibilidades:
- **Dispositivo físico:** instalar o APK de development build no celular e executar o Metro pelo computador.
  
> O projeto utiliza **Expo Development Build** para ser executado em dispositivos Android físicos. O Expo Go não é compatível com a execução completa do aplicativo.

- **Emulador Android:** criar um dispositivo virtual pelo Android Studio, instalar o APK de development build nele e iniciar o projeto com npx expo start --dev-client.

> O **Android Studio** não é obrigatório para executar o projeto.


### Pré-requisitos
-   Node.js e npm instalados.
-   Dispositivo físico com Android ou Dispositivo virtual pelo Android Studio.
-   Credenciais de acesso ao Mapbox e OpenChargeMap configuradas no arquivo `.env`.
-   Conexão com a internet.

### Configurando as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência e configure as variáveis necessárias:

```env
EXPO_PUBLIC_OCM_API_KEY=sua_chave_open_charge_map
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=seu_token_mapbox
```
Não compartilhe ou versione o arquivo `.env`.

##  Instalando e Executando

Clonando o repositório:

```
https://github.com/thainarapenha/voltmap.git
```

Entrar na pasta do projeto:

```
cd voltmap
```

Instalando todos os pacotes:

```
npm install
```

Rodando o projeto utilizando um development build:

```
npx expo start --dev-client
```

Para gerar um novo development build Android:

```
eas build --profile development --platform android
```

## Contato
Site: [thainarapenha.com](https://www.thainarapenha.com/)
LinkedIn: [Thainara Penha](https://www.linkedin.com/in/thainarapenha/)
