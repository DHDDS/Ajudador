<center><img width="640" height="360" alt="image" src="https://github.com/user-attachments/assets/56493759-4a23-4ffe-8f6f-4fc7ada8b19a" /></center>

# Ajudador

Extensão para Chrome e Firefox que curte automaticamente, **uma única vez**, o vídeo aberto no YouTube quando o canal é inscrito, a transmissão está ao vivo ou o vídeo é uma estreia.

## Instalação

### Firefox (temporária, para testes)

1. Abra `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar add-on temporário**.
3. Selecione `manifest.json` nesta pasta (ou o pacote `dist/ajudador-firefox.xpi`).
4. Recarregue as abas do YouTube que já estavam abertas.

### Chrome (sem compactação)

1. Abra `chrome://extensions`.<center><img width="640" height="360" alt="image" src="https://github.com/user-attachments/assets/56493759-4a23-4ffe-8f6f-4fc7ada8b19a" /></center>
# Ajudador

Extensão para Chrome e Firefox que curte automaticamente, **uma única vez**, o vídeo aberto no YouTube quando o canal é inscrito, a transmissão está ao vivo ou o vídeo é uma estreia.

## Instalação

### Firefox

1. Abra `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar add-on temporário**.
3. Selecione `manifest.json` nesta pasta (ou o pacote `dist/ajudador-firefox.xpi`).
4. Recarregue as abas do YouTube que já estavam abertas.

### Chrome (sem compactação)

1. Abra `chrome://extensions`.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione esta pasta (ou use `dist/ajudador-chrome.zip` descompactado).
4. Recarregue as abas do YouTube que já estavam abertas.

## Uso

Clique no ícone do Ajudador na barra de ferramentas para abrir o popup:

- **Ativar:** liga/desliga toda a extensão.
- **Canais inscritos:** curte vídeos de canais em que você está inscrito.
- **Ao vivo:** curte transmissões ao vivo de qualquer canal.
- **Estreias:** curte estreias (Premieres) de qualquer canal, incluindo a página de espera antes do início.
- **Limpar histórico:** permite que vídeos já tratados voltem a ser elegíveis após recarregar a página.

A extensão só age no vídeo que você abriu e está visível, 2,5 segundos depois de a página carregar. Se mais de uma condição valer, a curtida ocorre uma única vez. Ela nunca descurte e não repete a curtida depois que você descurte manualmente.

## Como funciona

- `content.js` roda em `https://www.youtube.com/*`, detecta a página de vídeo e os eventos de navegação SPA (`yt-navigate-finish` e `popstate`).
- O botão de curtir é localizado em `ytd-watch-metadata #top-level-buttons-computed like-button-view-model button[aria-pressed]` (com fallback para o componente antigo).
- "Ao vivo" é confirmado por `#movie_player .ytp-live-badge.ytp-live-badge-is-livehead` ou pelo selo `.ytp-live-badge` visível (`display` diferente de `none`). Durante anúncios o player oculta o selo; nesse caso a extensão espera o anúncio terminar (até 180 s) antes de decidir.
- "Estreia" é confirmado por selo visível `Premiere`/`Estreia`/`Estreno` em `ytd-watch-metadata` (ou no selo do player), pela classe `.ytp-premiere` no player, ou por aviso futuro do tipo `Estreia em ...`/`Premiere in ...` em `#info-strings`; textos de estreias passadas (`Premiered ... ago`, `Estreia há ...`) são ignorados. Como o YouTube usa a mesma infraestrutura de transmissão durante a estreia, nesse período ela também é reconhecida como "Ao vivo".
- "Inscrito" é confirmado pelo atributo `subscribed` de `ytd-watch-metadata #owner ytd-subscribe-button-renderer`; há fallback pelo texto visível `Inscrito`/`Subscribed` no botão principal `#subscribe-button-shape button`.
- Se algo não puder ser confirmado, a extensão não clica.
- Não há service worker/background, requisições de rede, código remoto, telemetria nem dependências de runtime. As preferências e o histórico ficam somente em `storage.local`.
- O cooldown global de 5 segundos é serializado entre abas com `navigator.locks`.

## Privacidade

Nenhum dado sai do navegador. O único histórico guardado localmente são IDs públicos de vídeos já tratados (máximo de 300, com remoção dos mais antigos), timestamps e as quatro preferências do popup. Limpar o histórico apaga os IDs; as preferências permanecem.

## Limitações e avisos

- **Termos do YouTube:** curtidas automatizadas podem contrariar os Termos de Serviço e levar a restrições na conta. Use por sua conta e risco.
- O DOM do YouTube muda com frequência. Os seletores ficam centralizados em `SEL`, no topo de `content.js`; se o YouTube mudar a estrutura, a extensão falha sem clicar até os seletores serem atualizados.
- Escopo: YouTube desktop (`www.youtube.com`), vídeos `/watch` e `/live`. Shorts, YouTube Music e mobile não são atendidos.
- O estado "inscrito" é confirmado pelo atributo `subscribed` usado pelo YouTube; o fluxo real de uma conta logada e inscrita não foi testado neste ambiente.
- A aba precisa estar visível. Abas em segundo plano não recebem curtidas.

---

# Ajudador (English)

Extension for Chrome and Firefox that automatically likes, **only once**, the currently open YouTube video when the channel is subscribed, the stream is live, or the video is a premiere.

## Installation

### Firefox (temporary)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` in this folder (or the `dist/ajudador-firefox.xpi` package).
4. Reload the YouTube tabs that were already open.

### Chrome (unpacked)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder (or use the unzipped `dist/ajudador-chrome.zip`).
4. Reload the YouTube tabs that were already open.

## Usage

Click the Ajudador icon in the toolbar to open the popup:

- **Enable:** turns the whole extension on/off.
- **Subscribed channels:** likes videos from channels you are subscribed to.
- **Live:** likes live streams from any channel.
- **Premieres:** likes premieres from any channel, including the waiting page before they start.
- **Clear history:** lets previously handled videos become eligible again after reloading the page.

The extension only acts on the video you have open and that is visible, 2.5 seconds after the page loads. If more than one condition applies, the like happens only once. It never unlikes and does not repeat the like after you manually unlike.

## How it works

- `content.js` runs on `https://www.youtube.com/*`, detects the video page and SPA navigation events (`yt-navigate-finish` and `popstate`).
- The like button is located at `ytd-watch-metadata #top-level-buttons-computed like-button-view-model button[aria-pressed]` (with a fallback to the legacy component).
- "Live" is confirmed by `#movie_player .ytp-live-badge.ytp-live-badge-is-livehead` or by a visible `.ytp-live-badge` badge (`display` other than `none`). During ads the player hides the badge; in that case the extension waits for the ad to finish (up to 180 s) before deciding.
- "Premiere" is confirmed by a visible `Premiere`/`Estreia`/`Estreno` badge in `ytd-watch-metadata` (or in the player badge), by the `.ytp-premiere` class on the player, or by a future notice such as `Estreia em ...`/`Premiere in ...` in `#info-strings`; text from past premieres (`Premiered ... ago`, `Estreia há ...`) is ignored. Because YouTube uses the same streaming infrastructure during a premiere, during that period it is also recognized as "Live".
- "Subscribed" is confirmed by the `subscribed` attribute of `ytd-watch-metadata #owner ytd-subscribe-button-renderer`; there is a fallback using the visible text `Inscrito`/`Subscribed` on the main button `#subscribe-button-shape button`.
- If something cannot be confirmed, the extension does not click.
- There is no service worker/background, network requests, remote code, telemetry, or runtime dependencies. Preferences and history are stored only in `storage.local`.
- The 5-second global cooldown is serialized across tabs with `navigator.locks`.

## Privacy

No data leaves the browser. The only history stored locally consists of public IDs of already handled videos (maximum of 300, oldest removed first), timestamps, and the four popup preferences. Clearing history deletes the IDs; preferences remain.

## Limitations and warnings

- **YouTube Terms:** automated likes may violate the Terms of Service and lead to account restrictions. Use at your own risk.
- The YouTube DOM changes frequently. Selectors are centralized in `SEL` at the top of `content.js`; if YouTube changes the structure, the extension fails without clicking until the selectors are updated.
- Scope: desktop YouTube (`www.youtube.com`), `/watch` and `/live` videos. Shorts, YouTube Music, and mobile are not supported.
- The "subscribed" state is confirmed by the `subscribed` attribute used by YouTube; the real flow of a logged-in, subscribed account was not tested in this environment.
- The tab must be visible. Background tabs do not receive likes.
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione esta pasta (ou use `dist/ajudador-chrome.zip` descompactado).
4. Recarregue as abas do YouTube que já estavam abertas.

## Uso

Clique no ícone do Ajudador na barra de ferramentas para abrir o popup:

- **Ativar:** liga/desliga toda a extensão.
- **Canais inscritos:** curte vídeos de canais em que você está inscrito.
- **Ao vivo:** curte transmissões ao vivo de qualquer canal.
- **Estreias:** curte estreias (Premieres) de qualquer canal, incluindo a página de espera antes do início.
- **Limpar histórico:** permite que vídeos já tratados voltem a ser elegíveis após recarregar a página.

A extensão só age no vídeo que você abriu e está visível, 2,5 segundos depois de a página carregar. Se mais de uma condição valer, a curtida ocorre uma única vez. Ela nunca descurte e não repete a curtida depois que você descurte manualmente.

## Como funciona

- `content.js` roda em `https://www.youtube.com/*`, detecta a página de vídeo e os eventos de navegação SPA (`yt-navigate-finish` e `popstate`).
- O botão de curtir é localizado em `ytd-watch-metadata #top-level-buttons-computed like-button-view-model button[aria-pressed]` (com fallback para o componente antigo).
- "Ao vivo" é confirmado por `#movie_player .ytp-live-badge.ytp-live-badge-is-livehead` ou pelo selo `.ytp-live-badge` visível (`display` diferente de `none`). Durante anúncios o player oculta o selo; nesse caso a extensão espera o anúncio terminar (até 180 s) antes de decidir.
- "Estreia" é confirmado por selo visível `Premiere`/`Estreia`/`Estreno` em `ytd-watch-metadata` (ou no selo do player), pela classe `.ytp-premiere` no player, ou por aviso futuro do tipo `Estreia em ...`/`Premiere in ...` em `#info-strings`; textos de estreias passadas (`Premiered ... ago`, `Estreia há ...`) são ignorados. Como o YouTube usa a mesma infraestrutura de transmissão durante a estreia, nesse período ela também é reconhecida como "Ao vivo".
- "Inscrito" é confirmado pelo atributo `subscribed` de `ytd-watch-metadata #owner ytd-subscribe-button-renderer`; há fallback pelo texto visível `Inscrito`/`Subscribed` no botão principal `#subscribe-button-shape button`.
- Se algo não puder ser confirmado, a extensão não clica.
- Não há service worker/background, requisições de rede, código remoto, telemetria nem dependências de runtime. As preferências e o histórico ficam somente em `storage.local`.
- O cooldown global de 5 segundos é serializado entre abas com `navigator.locks`.

## Privacidade

Nenhum dado sai do navegador. O único histórico guardado localmente são IDs públicos de vídeos já tratados (máximo de 300, com remoção dos mais antigos), timestamps e as quatro preferências do popup. Limpar o histórico apaga os IDs; as preferências permanecem.

## Limitações e avisos

- **Termos do YouTube:** curtidas automatizadas podem contrariar os Termos de Serviço e levar a restrições na conta. Use por sua conta e risco.
- O DOM do YouTube muda com frequência. Os seletores ficam centralizados em `SEL`, no topo de `content.js`; se o YouTube mudar a estrutura, a extensão falha sem clicar até os seletores serem atualizados.
- Escopo: YouTube desktop (`www.youtube.com`), vídeos `/watch` e `/live`. Shorts, YouTube Music e mobile não são atendidos.
- O estado "inscrito" foi validado com o atributo `subscribed` usado pelo YouTube e reproduzido em testes de DOM; o fluxo real de uma conta logada e inscrita não foi testado neste ambiente.
- A aba precisa estar visível. Abas em segundo plano não recebem curtidas.

## Desenvolvimento e verificação

```bash
./scripts/check.sh
```

O script conta as linhas de código (manifest, JS, HTML, CSS, SVG, shell e testes) e falha se o total passar de 399. Também executa `node --test tests/logic.test.js` (requer Node 18+ e `jsdom` disponível na raiz do workspace).

### Verificação realizada

- `scripts/check.sh`: 396 / 399 linhas e 9 testes aprovados (executado com `NODE_PATH` apontando para o `node_modules` já existente, sem instalar nada).
- `web-ext lint`: 0 erros, 0 avisos, 0 notificações (na pasta e no XPI do Firefox).
- Pacotes gerados em `dist/`: `ajudador-firefox.xpi` (com metadados Gecko) e `ajudador-chrome.zip` (sem `browser_specific_settings`).
- Firefox 162 e Chrome for Testing 159 (headless): 1 clique em live; 0 cliques em vídeo normal não inscrito; 1 clique em vídeo com `subscribed` simulado e nenhum clique repetido após novo `yt-navigate-finish`.
- Popup no Chrome: opções gravam em `storage.local`, contador e botão Limpar refletem o histórico, e com "Ao vivo" desligado não há clique.
- O estado real de uma conta logada e inscrita não foi testado neste ambiente (sem login); o ramo foi validado com o atributo `subscribed` simulado no DOM real do YouTube e em testes jsdom.

### Memória

Não há processo de background da extensão. O content script usa um único `MutationObserver` temporário durante a resolução do DOM (com timeout de 15 s e desconexão garantida), sem `setInterval` e sem reter nós do DOM entre navegações. A meta é heap incremental da extensão ≤ 2 MB; como o content script compartilha o processo do YouTube, o RSS total do processo não mede a extensão isoladamente.

Medição em página de teste controlada (Chrome 159, 3 execuções idênticas): **+317.644 bytes (~310 KB) de heap JS incremental**, +7.459 bytes de backing storage, 5 listeners contra 1 sem extensão e o mesmo número de nós DOM. Consulte `PLANO.md` para o protocolo completo.

---

# Ajudador (English)

Extension for Chrome and Firefox that automatically likes, **only once**, the currently open YouTube video when the channel is subscribed, the stream is live, or the video is a premiere.

## Installation

### Firefox (temporary, for testing)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` in this folder (or the `dist/ajudador-firefox.xpi` package).
4. Reload the YouTube tabs that were already open.

### Chrome (unpacked)

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select this folder (or use the unzipped `dist/ajudador-chrome.zip`).
4. Reload the YouTube tabs that were already open.

## Usage

Click the Ajudador icon in the toolbar to open the popup:

- **Enable:** turns the whole extension on/off.
- **Subscribed channels:** likes videos from channels you are subscribed to.
- **Live:** likes live streams from any channel.
- **Premieres:** likes premieres from any channel, including the waiting page before they start.
- **Clear history:** lets previously handled videos become eligible again after reloading the page.

The extension only acts on the video you have open and that is visible, 2.5 seconds after the page loads. If more than one condition applies, the like happens only once. It never unlikes and does not repeat the like after you manually unlike.

## How it works

- `content.js` runs on `https://www.youtube.com/*`, detects the video page and SPA navigation events (`yt-navigate-finish` and `popstate`).
- The like button is located at `ytd-watch-metadata #top-level-buttons-computed like-button-view-model button[aria-pressed]` (with a fallback to the legacy component).
- "Live" is confirmed by `#movie_player .ytp-live-badge.ytp-live-badge-is-livehead` or by a visible `.ytp-live-badge` badge (`display` other than `none`). During ads the player hides the badge; in that case the extension waits for the ad to finish (up to 180 s) before deciding.
- "Premiere" is confirmed by a visible `Premiere`/`Estreia`/`Estreno` badge in `ytd-watch-metadata` (or in the player badge), by the `.ytp-premiere` class on the player, or by a future notice such as `Estreia em ...`/`Premiere in ...` in `#info-strings`; text from past premieres (`Premiered ... ago`, `Estreia há ...`) is ignored. Because YouTube uses the same streaming infrastructure during a premiere, during that period it is also recognized as "Live".
- "Subscribed" is confirmed by the `subscribed` attribute of `ytd-watch-metadata #owner ytd-subscribe-button-renderer`; there is a fallback using the visible text `Inscrito`/`Subscribed` on the main button `#subscribe-button-shape button`.
- If something cannot be confirmed, the extension does not click.
- There is no service worker/background, network requests, remote code, telemetry, or runtime dependencies. Preferences and history are stored only in `storage.local`.
- The 5-second global cooldown is serialized across tabs with `navigator.locks`.

## Privacy

No data leaves the browser. The only history stored locally consists of public IDs of already handled videos (maximum of 300, oldest removed first), timestamps, and the four popup preferences. Clearing history deletes the IDs; preferences remain.

## Limitations and warnings

- **YouTube Terms:** automated likes may violate the Terms of Service and lead to account restrictions. Use at your own risk.
- The YouTube DOM changes frequently. Selectors are centralized in `SEL` at the top of `content.js`; if YouTube changes the structure, the extension fails without clicking until the selectors are updated.
- Scope: desktop YouTube (`www.youtube.com`), `/watch` and `/live` videos. Shorts, YouTube Music, and mobile are not supported.
- The "subscribed" state was validated with the `subscribed` attribute used by YouTube and reproduced in DOM tests; the real flow of a logged-in, subscribed account was not tested in this environment.
- The tab must be visible. Background tabs do not receive likes.

## Development and verification

```bash
./scripts/check.sh
```

The script counts lines of code (manifest, JS, HTML, CSS, SVG, shell, and tests) and fails if the total exceeds 399. It also runs `node --test tests/logic.test.js` (requires Node 18+ and `jsdom` available at the workspace root).

### Verification performed

- `scripts/check.sh`: 396 / 399 lines and 9 tests passed (run with `NODE_PATH` pointing to the existing `node_modules`, without installing anything).
- `web-ext lint`: 0 errors, 0 warnings, 0 notices (on the folder and on the Firefox XPI).
- Packages generated in `dist/`: `ajudador-firefox.xpi` (with Gecko metadata) and `ajudador-chrome.zip` (without `browser_specific_settings`).
- Firefox 162 and Chrome for Testing 159 (headless): 1 click on a live stream; 0 clicks on a regular video from an unsubscribed channel; 1 click on a video with a simulated `subscribed` attribute and no repeated click after a new `yt-navigate-finish`.
- Chrome popup: options save to `storage.local`, the counter and Clear button reflect the history, and with "Live" turned off there is no click.
- The real state of a logged-in, subscribed account was not tested in this environment (no login); the branch was validated with the simulated `subscribed` attribute on the real YouTube DOM and in jsdom tests.

### Memory

There is no background process for the extension. The content script uses a single temporary `MutationObserver` while resolving the DOM (with a 15 s timeout and guaranteed disconnection), no `setInterval`, and does not retain DOM nodes between navigations. The target is incremental heap from the extension ≤ 2 MB; because the content script shares the YouTube process, the process's total RSS does not measure the extension in isolation.

Measurement on a controlled test page (Chrome 159, 3 identical runs): **+317,644 bytes (~310 KB) of incremental JS heap**, +7,459 bytes of backing storage, 5 listeners versus 1 without the extension, and the same number of DOM nodes. See `PLANO.md` for the full protocol.
