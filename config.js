// The only file you need to touch to personalise the street.
window.STREET = {
  people: ['Ambre', 'Nassim'],
  // Permanent storage. Both values are meant to be public: they give no access
  // without your private link. Never put a secret or service_role key here.
  supabase: { url: 'https://dtntwaecnxqbxwvucxqx.supabase.co', key: 'sb_publishable_3Q2inaGMmeoHVOhtfKlG4g_bNdW3IQL' },
  // Public message relays. Everything is encrypted on your device before it
  // leaves, with a key that only exists in your private link.
  relays: ['wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt']
};
