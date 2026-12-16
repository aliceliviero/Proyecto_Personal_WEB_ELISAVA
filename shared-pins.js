// Load the pins this browser is allowed to see before rendering any page.
window.EchoesSharedPins = [];
window.EchoesPinServer = false;
window.EchoesPinsReady = location.protocol === 'file:' ? Promise.resolve() : fetch('/api/pins', { credentials: 'same-origin', cache: 'no-store' })
  .then((response) => {
    if (!response.ok) throw new Error('Pins unavailable');
    return response.json();
  })
  .then((data) => {
    window.EchoesSharedPins = Array.isArray(data.pins) ? data.pins : [];
    window.EchoesPinServer = true;
  })
  .catch(() => { /* Local previews can still display locally stored private pins. */ });
