'use strict';
/**
 * Reset the admin login if the password is forgotten:
 *   npm run reset-admin                     -> admin / Ebah@2026
 *   npm run reset-admin -- myname MyPass123 -> custom username and password
 */
const db = require('../src/db');
const config = require('../src/config');

const username = (process.argv[2] || config.defaultAdmin.username).toLowerCase();
const password = process.argv[3] || config.defaultAdmin.password;

const users = db.collection('users');
users.replaceAll([]);
db.createUser(username, password, { isDefault: !process.argv[3] });
console.log(`Admin login reset. Username: ${username}  Password: ${password}`);
