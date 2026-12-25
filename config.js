// The only file you need to touch to personalise the street.
window.STREET = {
  people: ['Ambre', 'Nassim'],
  // Public message relays. Everything is encrypted on your device before it
  // leaves, with a key that only exists in your private link.
  relays: ['wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt']
};
