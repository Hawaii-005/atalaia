# Segurança e Assinatura de Releases

## Ficheiros Sensíveis e Git
- **Keystore**: O ficheiro de chaves de assinatura Android (`atalaia.keystore` / `keystore.properties`) nunca deve ser commitado no repositório. O ficheiro `.gitignore` garante a exclusão de `android/keystore.properties`, `*.jks`, `*.p8`, `*.p12`, `*.key` e ficheiros `.env`.

## Assinatura no CI/CD
- No GitHub Actions, as compilações de release utilizam segredos do repositório (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`).
- O processo descodifica o keystore no runner e injeta os valores em variáveis de ambiente para a tarefa `assembleRelease`.

## Cópia de Segurança JSON
- A função de exportação de dados gera um ficheiro JSON local com os nomes e endereços IP da rede do utilizador. O ecrã de exportação apresenta um aviso prévio de privacidade antes de gravar o ficheiro.

## Tráfego HTTP em claro (decisão pendente)

- **Estado**: `android/app/src/main/res/xml/network_security_config.xml` tem `base-config cleartextTrafficPermitted="true"` — HTTP permitido para **qualquer** host, público incluído. O `<domain-config>` que lá está não limita nada: a base já deixa passar tudo.
- **Porque está assim**: as impressoras são faladas por IP privado com DHCP (o endereço muda). O Android não aceita intervalos CIDR no NSC e listar domínios não resolve IPs.
- **Mitigação em vigor**: `src/utils/httpLocal.ts` (`pedirLocal`/`pedirJsonLocal`) é o único ponto de saída HTTP por `fetch` da app — um teste de arquitetura (`tests/httpLocal.test.ts`) falha se outro ficheiro de `src/` chamar `fetch`. Recusa hosts fora de 127/8, 10/8, 172.16/12, 192.168/16, 100.64/10 (Tailscale) e nomes `.local`/`.ts.net`, e recusa redireccionamentos para fora dessa rede (máx. 3 saltos).
- **Pendente de decisão (Bruno)**:
  1. deixar como está;
  2. `base-config` a `false` e whitelist de IPs — quebra com DHCP e obriga a reconfigurar quando a máquina muda de endereço;
  3. ~~manter cleartext e migrar **todas** as chamadas para `pedirLocal`~~ — feito para o `fetch` (ver abaixo); restam as superfícies que não são `fetch`.
- Não alterar o `network_security_config` sem aprovação explícita.

### Migração para o `pedirLocal` (2026-12-09)

O `fetch` do React Native ignora `redirect: 'manual'` (é `whatwg-fetch` sobre o XHR nativo, e o OkHttp segue por omissão), por isso migrar só em JS não chegava: o módulo nativo `HttpLocal` ganhou um pedido genérico (`pedir`: método, cabeçalhos, corpo de texto ou multipart com ficheiros em streaming, `instanceFollowRedirects = false`) e o salto é decidido em JS, que recusa destinos fora da rede privada. Migrados: AFC/fatiador, consola G-code, pré-visualização, camadas, upload de G-code (Moonraker e blocos SDCP), miniaturas/`ferramentasUsadas`, inventário e descoberta (`/server/info`). A resposta atravessa a ponte como texto; nenhum chamador precisava de binário.

### Lacunas conhecidas fora do `pedirLocal`

Estas superfícies não passam pela fronteira e **seguem redireccionamentos** do carregador subjacente. O host inicial é sempre o endereço configurado da impressora; o risco é um 302 desse host para fora da rede:

| Superfície | Uso | Estado |
|---|---|---|
| `FileSystem.downloadAsync`/`createDownloadResumable` (`transferir.ts`, renomear em `FilesScreen`, snapshot em `notifications.ts`) | descargas binárias com progresso | host inicial validado com `hostPrivado`; redirect por fechar (exigiria descarga nativa própria) |
| `Image`/`WebView` (câmara `:3031/video`, `:8080/stream`, miniaturas PNG) | vídeo e imagens servidas pela impressora | por fechar; não há como interpor o `pedirLocal` num stream |
| WebSocket SDCP/Moonraker e MQTT da Saturn | estado e comandos | sem conceito de redirect HTTP; host é o configurado |
| `Linking.openURL` (vídeo do histórico, GitHub) | abre no browser/sistema | fora da app por desenho |

Fora do Android, o `pedirLocal` cai para `fetch` com `redirect: 'manual'` — caminho **por verificar** em aparelho real (a app é Android-first).
