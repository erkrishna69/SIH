/**
 * NIRIKSHAN - Officer Login & Account Model (Legacy Alias)
 * File: backend/models/login.js
 * Bridges legacy imports to the modernized officer.model.js
 */
const Officer = require('./officer.model');

module.exports = Officer.Login || Officer;
