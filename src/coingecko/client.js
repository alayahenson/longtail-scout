'use strict';

const { MockCoinGeckoClient } = require('./mock');
const { LiveCoinGeckoClient } = require('./live');

// Single seam between the rest of the codebase and CoinGecko.
// DATA_MODE=mock (default) -> recorded fixtures, offline, zero keys.
// DATA_MODE=live           -> REST adapter via the connector helper (the
//                             Analyst key stays in the credential vault and
//                             is injected by the platform), raw snapshots saved.
function createCoinGeckoClient(config) {
  if (config.dataMode === 'live') return new LiveCoinGeckoClient(config);
  return new MockCoinGeckoClient();
}

module.exports = { createCoinGeckoClient };
