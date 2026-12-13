(function () {
  'use strict';
  const pending = new Map();
  const json = window.OPENVGL_LOCAL_JSON;
  const keyFor = path => path.split('?')[0];

  function bytes(encoded) {
    const binary = atob(encoded);
    const result = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) result[i] = binary.charCodeAt(i);
    return result;
  }

  window.OPENVGL_OFFLINE = {
    json(path) {
      const value = json[keyFor(path)];
      if (!value) throw new Error('Local scene information is missing.');
      return structuredClone(value);
    },

    deliver(path, encoded) {
      pending.get(path)?.resolve(encoded);
    },

    async load(path, signal) {
      signal?.throwIfAborted();
      const key = keyFor(path);
      if (json[key]) return new Response(JSON.stringify(json[key]));
      if (!/^assets\/(?:(?:gallery\/[a-z0-9-]+|comparisons\/[a-z0-9-]+\/[a-z0-9-]+)\/points-\d+\.bin\.gz|gallery\/[a-z0-9-]+\/cameras\.json)$/.test(key)) {
        throw new Error('Invalid local scene path.');
      }
      let request = pending.get(key);
      if (!request) {
        const script = document.createElement('script');
        request = { script };
        request.promise = new Promise((resolve, reject) => {
          request.resolve = resolve;
          script.onerror = () => reject(new Error('Scene data is missing. Extract the entire ZIP before opening index.html.'));
          script.onload = () => reject(new Error('Scene data is incomplete.'));
        }).finally(() => {
          script.remove();
          pending.delete(key);
        });
        pending.set(key, request);
        script.src = key + '.js';
        document.head.append(script);
      }
      const encoded = await request.promise;
      signal?.throwIfAborted();
      return new Response(bytes(encoded));
    }
  };
}());
