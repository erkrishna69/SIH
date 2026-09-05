/**
 * NIRIKSHAN - Issue & Safety Hazard Model (Legacy Alias)
 * File: backend/models/issue.js
 */
const Violation = require('./violation.model');

module.exports = Violation.Issue || Violation;
