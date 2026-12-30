# Threat Model (STRIDE) — English Autêntico PWA

**Última atualização:** 2026-12-29 (Etapa `v2-E5`)  
**Arquitetura:** Client-side PWA 100% offline-first (zero backend próprio). Camada BYOK opcional entregue e isolada em `js/byok_ai.js` (`v2-E5`).

## 1. Análise STRIDE por Fronteira de Confiança

| Fronteira | Ameaça STRIDE | Risco | Mitigação Atual / Planejada | Status |
|---|---|---|---|---|
| **DOM / Renderização (`innerHTML`)** | **T**ampering / **I**nformation Disclosure (XSS) | Médio | `js/sanitize.js` (`escapeHtml`), CSP restritiva em `index.html:31` (`default-src 'self'`, `base-uri 'self'`, `form-action 'self'`). Novos conteúdos de `#mobile-explore-sheet` são estáticos sem interpolação de entrada do usuário. | ✅ Mitigado |
| **`IAImport` (JSON / texto livre colado)** | **T**ampering / **S**poofing (JSON malicioso / XSS stored) | Médio | Validação de schema + sanitização antes de salvar em `localStorage` e renderizar. | ✅ Existente |
| **`localStorage` / IndexedDB** | **T**ampering / **D**enial of Service (`QuotaExceededError`) | Baixo | Guards `Number.isFinite` no FSRS (`js/flashcards.js`), fallback de `QuotaExceededError` em `js/app/state.js` (`e1-fechada`), `BackupReminder`. | ✅ Mitigado |
| **Fontes & CDN (`driver.js`, Google Fonts)** | **T**ampering (Supply Chain) | Baixo | Reduzido de 6 para 2 famílias de fonte em `v2-E1`; SW aplica `stale-while-revalidate`. *(Avaliar SRI / self-host em `v2-E4` — registrado em `docs/05-buracos.md`.)* | 🟡 Monitorado |
| **Notificações / Microfone (`SpeechRecognition`, `MediaRecorder`)** | **I**nformation Disclosure (Privacidade de voz) | Baixo | Áudio permanece 100% no dispositivo; permissão só solicitada sob clique explícito do usuário; `verifyContextoSeguro()` em `pronunciation.js`. | ✅ Mitigado |
| **Camada Híbrida BYOK (`v2-E5`)** | **I**nformation Disclosure (Vazamento de API Key) / **T**ampering (XSS em resposta de LLM) | Alto (mitigado) | Chave isolada em `sessionStorage` por padrão (opt-in explícito para `localStorage`), jamais enviada a servidor próprio, jamais logada nem incluída em `Profile.exportBackup()`, botão de limpeza em 1 clique (`clearKey()`). CSP `connect-src` restrita a `generativelanguage.googleapis.com` e `api.openai.com`. Toda resposta/história gerada é sanitizada via `Sanitize.escapeHtml` antes de renderizar ou salvar. | ✅ Mitigado (`v2-E5`) |
| **Sync *Local-First* Gist Privado (`v3-E3`)** | **I**nformation Disclosure (PAT `gist` / chaves em snapshot) | Médio (mitigado) | `en_byok_key`, `en_byok_config` e `en_sync_token` são estritamente excluídos de `collectSnapshot()`, códigos de transferência e Gist. Token armazenado em `sessionStorage` por padrão (`localStorage` só opt-in) com limpeza em 1 clique. CSP `connect-src` adiciona apenas `https://api.github.com`. | ✅ Mitigado (`v3-E3`) |
| **Primitivas UI & Tooltip Interativo (`v4-E1`)** | **T**ampering / XSS via entrada digitada no Quiz, letras de canções, chaves de desbloqueio ou retorno de tradução | Médio (mitigado) | Todos os métodos de `UIPrimitives` (`renderCircularProgress`, `renderAnnotation`, `renderCorrectionDiff`, `ToggleTooltip.open`) sanitizam via `Sanitize.escapeHtml` (com fallback local completo) e usam `textContent` ao atualizar tradução assíncrona. Zero novos domínios em CSP, zero acesso/escrita em chaves sensíveis. | ✅ Mitigado (`v4-E1`) |
| **AudioUI: Voice Selector & Dialogue Player (`v4-E2`)** | **T**ampering / XSS via nomes de vozes do SO ou falas de diálogos customizados | Baixo (mitigado) | `AudioUI` escapa todos os nomes, idiomas e atributos `data-*` com `Sanitize.escapeHtml` e usa `textContent`/handlers parametrizados (zero `eval`, zero `new Function`, zero novos domínios em CSP, zero envio à rede). | ✅ Mitigado (`v4-E2`) |
| **RetentionUI: Timer, Confetti, Heatmap & Tour Offline (`v4-E3`)** | **T**ampering / DoS por excesso de partículas DOM ou XSS em tooltips do Heatmap | Baixo (mitigado) | Clamp estrito de partículas (`8..36`), auto-remoção do container em `1150ms`, respeito a `prefers-reduced-motion`, escape XSS em `aria-label`/`title` das células do Heatmap e zero novos domínios em CSP. | ✅ Mitigado (`v4-E3`) |

## 2. Checklist OWASP ASVS / MASVS (Recorte PWA Offline)
- [x] Zero segredos/credenciais em código-fonte, datasets ou `sw.js`.
- [x] CSP definida em `index.html` (`default-src 'self'`).
- [x] Sem `eval()` / `new Function()` no código da aplicação.
- [x] Dados pessoais e de progresso ficam estritamente no dispositivo (LGPD: minimização + controle total de exportação/exclusão em `#profile`).
- [x] Permissões de navegador (microfone, notificações) solicitadas apenas após ação explícita.
- [x] Zoom e acessibilidade respeitados (`user-scalable=no` removido em `v2-E1`).
