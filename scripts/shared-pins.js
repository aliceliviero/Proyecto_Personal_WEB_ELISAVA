// Load the pins this browser is allowed to see before rendering any page.
window.EchoesSharedPins = [];
window.EchoesPinServer = false;
const echoesRoot = new URL('../', document.currentScript.src);
window.EchoesHomeUrl = (path) => new URL(path, echoesRoot).href;
window.EchoesPageUrl = (path) => window.EchoesHomeUrl(`pages/${path}`);
window.EchoesApiUrl = (route) => window.EchoesHomeUrl(`api/${route}`);
window.EchoesPinsReady = location.protocol === 'file:' ? Promise.resolve() : fetch(window.EchoesApiUrl('pins'), { credentials: 'same-origin', cache: 'no-store' })
  .then((response) => {
    if (!response.ok) throw new Error('Pins unavailable');
    return response.json();
  })
  .then((data) => {
    window.EchoesSharedPins = Array.isArray(data.pins) ? data.pins : [];
    window.EchoesPinServer = true;
  })
  .catch(() => { /* Local previews can still display locally stored private pins. */ });
