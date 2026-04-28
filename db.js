const Datastore = require('nedb-promises');
const path = require('path');

const dbDir = path.join(__dirname, 'data');

const db = {
  zones: Datastore.create({ filename: path.join(dbDir, 'zones.db'), autoload: true }),
  resources: Datastore.create({ filename: path.join(dbDir, 'resources.db'), autoload: true }),
  shelters: Datastore.create({ filename: path.join(dbDir, 'shelters.db'), autoload: true }),
  requests: Datastore.create({ filename: path.join(dbDir, 'requests.db'), autoload: true })
};

module.exports = db;
