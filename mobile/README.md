# BusRoute Mobile (Expo / React Native)

Mesmo backend do app web, agora em uma casca mobile nativa (Android/iOS via
Expo Go). Nenhuma funcionalidade de API muda — só a interface.

## Telas (mapeadas às mesmas regras de negócio do web)

| Aba | Tela | Regra de Negócio |
|---|---|---|
| Buscar | `SearchScreen` | RN01 (rotas) + RN08 (filtro PCD) |
| (ao tocar num resultado) | `LineDetailsScreen` | RN02 (horários), RN05 (compra), RN07 (favoritar) |
| Rastreamento | `TrackingScreen` | RN03 |
| Favoritos | `FavoritesScreen` | RN07 |
| Passagens | `TicketsScreen` | RN06 |
| Conta | `AccountScreen` | login / cadastro |

## Pré-requisitos

- Ter o **backend já rodando** (pasta `../backend`, veja o README principal)
- App **Expo Go** instalado no celular (Android: Play Store, iOS: App Store)
  — ou um emulador Android/iOS configurado na sua máquina
- Celular e computador **na mesma rede Wi-Fi**

## Passo 1 — Descobrir o IP local do seu computador

O celular não enxerga `localhost`, então precisa do IP da máquina que roda
o backend:

- **Windows**: abra o cmd e rode `ipconfig` → procure "Endereço IPv4"
  (geralmente algo como `192.168.0.10` ou `192.168.1.5`)
- **Mac/Linux**: rode `ifconfig` ou `ipconfig getifaddr en0`

## Passo 2 — Configurar a URL da API

Abra `mobile/app.json` e troque:

```json
"extra": {
  "apiUrl": "http://SEU_IP_LOCAL:3333"
}
```

Por exemplo, se o `ipconfig` mostrou `192.168.0.10`:

```json
"extra": {
  "apiUrl": "http://192.168.0.10:3333"
}
```

**Não use `localhost` aqui** — só funciona rodando no navegador (`expo start --web`).

## Passo 3 — Instalar e rodar

```bash
cd mobile
npm install
npx expo start
```

Vai abrir um QR code no terminal:
- **Android**: abre o app Expo Go e escaneia o QR code
- **iOS**: abre a câmera nativa do iPhone e aponta pro QR code (ela reconhece
  e oferece abrir no Expo Go)

O app deve carregar com a tela de busca de rotas. Testa com origem
`Terminal Central` e destino `Universidade Federal` (mesmos dados do seed).

## Problemas comuns

- **"Network request failed"**: o IP em `app.json` está errado, ou o celular
  não está na mesma rede Wi-Fi do computador, ou o backend não está rodando.
- **QR code não abre**: confirme que o Expo Go está atualizado e que o
  terminal do `expo start` não mostra erro de bundling.
- **Firewall do Windows**: às vezes bloqueia a porta 3333 para dispositivos
  na rede local — se o app não conectar, permite o Node.js/porta 3333 no
  firewall (Painel de Controle → Firewall do Windows Defender → Permitir um
  aplicativo).

## Versionamento

Este app mobile faz parte do mesmo repositório do projeto (`busroute/`).
Depois de testar, adiciona e commita normalmente:

```bash
git add mobile
git commit -m "Adiciona app mobile (Expo/React Native) reaproveitando o backend"
git push
```
