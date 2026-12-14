'use strict';
const config = require('./src/config');
const { createApp } = require('./src/app');

const app = createApp();
app.listen(config.port, () => {
  console.log(`EBAH site running at http://localhost:${config.port}`);
  console.log(`Admin panel:        http://localhost:${config.port}/admin`);
});
