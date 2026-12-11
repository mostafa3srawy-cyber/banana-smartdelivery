(function (root) {
  'use strict';

  const quietErrors = new Set(['empty', 'no_speech', 'no-speech', 'timeout']);
  const maxUtteranceLength = 200;

  function delay(milliseconds, signal) {
    if (!milliseconds || signal.aborted) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(finish, milliseconds);
      signal.addEventListener('abort', finish, { once: true });

      function finish() {
        clearTimeout(timer);
        signal.removeEventListener('abort', finish);
        resolve();
      }
    });
  }

  function finishDeviceOperation(operation) {
    if (typeof operation !== 'function') return;
    try {
      Promise.resolve(operation()).catch(() => {});
    } catch {
      // Invalidate the session even if the device audio adapter is unavailable.
    }
  }

  function transcriptFrom(result) {
    const value = typeof result === 'string' ? result : result?.transcript;
    return typeof value === 'string' ? value.trim().slice(0, maxUtteranceLength) : '';
  }

  function create({
    listen, speak, answer, stopListening, stopSpeaking, onState, onError, gapMs = 240,
  }) {
    if (![listen, speak, answer].every((operation) => typeof operation === 'function')) {
      throw new TypeError('A voice conversation needs listen, answer and speak operations.');
    }
    let session = null;

    function stop(reason = 'user') {
      if (!session) return false;
      const stopped = session;
      session = null;
      stopped.abort();
      finishDeviceOperation(stopListening);
      finishDeviceOperation(stopSpeaking);
      onState?.('idle', { reason });
      return true;
    }

    function fail(current, error, phase, afterSpeak) {
      if (session !== current) return;
      if (error?.code === 'cancelled' || error?.name === 'AbortError') {
        stop('cancelled');
        return;
      }
      stop('error');
      onError?.(error, { phase });
      afterSpeak?.();
    }

    async function converse(current) {
      const { signal } = current;
      let quietTurns = 0;
      while (session === current) {
        let transcript;
        onState?.('listening', { retry: quietTurns > 0 });
        if (session !== current) return;
        try {
          transcript = transcriptFrom(await listen({ signal }));
          if (!transcript) throw Object.assign(new Error('The recognizer returned no words.'), { code: 'empty' });
        } catch (error) {
          if (session !== current) return;
          if (!quietErrors.has(error?.code) || quietTurns > 0) {
            fail(current, error, 'listening');
            return;
          }
          quietTurns++;
          onState?.('waiting', { reason: 'quiet' });
          await delay(gapMs, signal);
          continue;
        }
        if (session !== current) return;
        quietTurns = 0;

        onState?.('thinking', {});
        if (session !== current) return;
        let reply;
        try {
          reply = await answer(transcript, { signal });
          if (!reply || ![reply.spokenText, reply.text].some((value) => typeof value === 'string' && value.trim())) {
            throw Object.assign(new Error('No spoken reply is available.'), { code: 'empty_reply' });
          }
        } catch (error) {
          fail(current, error, 'thinking');
          return;
        }
        if (session !== current) return;

        onState?.('speaking', {});
        if (session !== current) return;
        try {
          await speak(reply, { signal });
        } catch (error) {
          fail(current, error, 'speaking', reply.afterSpeak);
          return;
        }
        if (session !== current) return;
        if (reply.end || typeof reply.afterSpeak === 'function') {
          stop('complete');
          reply.afterSpeak?.();
          return;
        }
        onState?.('waiting', {});
        await delay(gapMs, signal);
      }
    }

    function start() {
      if (session) return false;
      const current = new AbortController();
      session = current;
      converse(current).catch((error) => fail(current, error, 'conversation'));
      return true;
    }

    return Object.freeze({ start, stop, isActive: () => session !== null });
  }

  const api = Object.freeze({ create });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BananaVoiceConversation = api;
})(typeof globalThis === 'object' ? globalThis : this);
