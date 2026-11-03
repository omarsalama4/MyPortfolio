# Chatbot Reliability and Layout Updates

Updated: 2026-11-03

## Request flow

Assistant identity, capabilities, greetings, and acknowledgements use the conversational route. Mixed professional questions continue to retrieval. The retriever ignores conversational noise, rejects incidental keyword matches, and preserves ranked evidence instead of forcing a project into every answer. Referential follow-ups include the latest user and assistant turns.

OpenAI generates portfolio answers from the selected verified context. Provider errors return a brief availability message. Raw source extraction is no longer a fallback. Generated answers pass through the same formatting and length controls; shortening prefers complete sentences. Public answers do not include source lists or unsolicited follow-up offers.

## Chat interface

The panel has a stable header and composer with a single flexible scrolling region. Viewport-relative sizing supports small screens and reduced available height. Messages use consistent gaps and wrap long text. The scrollbar follows the portfolio theme. Suggestions disappear after the first submission.

Only one request can be pending. A 35-second client timeout releases the interface if a request stalls. Scroll position is preserved when the visitor reads older messages; answers follow the bottom only when appropriate. Error paths restore controls.

## Verification

- `npm run test:chatbot`: retrieval smoke scenarios.
- `npm run test:chatbot:routes`: mocked provider routing, grounding, formatting, failure, and follow-up checks.
- `npm run test:chatbot:retrieval`: conversational-noise rejection, incidental matches, named entities, and descriptive multi-term retrieval.
- `npm run test:chatbot:ui`: headless Microsoft Edge against a temporary local server, with mocked API responses. Requires installed Edge and Playwright dev dependencies. Covers 1280x800, 768x900, 390x844, 320x568, and 390x440; verifies panel bounds, message gaps, wrapping, scrolling, rapid submissions, reading-position preservation, error recovery, and keyboard close. Screenshots are written to `output/playwright/`.

UI tests isolate external network dependencies. Live provider checks are separate from these deterministic regressions. Keyword retrieval remains lexical rather than embedding-based, and server memory is process-local; neither guarantees semantic recall or durable cross-instance conversation history.

## Gemini review

Gemini reviewed a bounded implementation summary through the Antigravity delegation skill. Two earlier file-based attempts returned no usable written review. The completed review identified retrieval recall, assistant-referential follow-ups, and truncation boundaries as remaining risks. Changes and checks were incorporated without adding unsupported professional claims.
