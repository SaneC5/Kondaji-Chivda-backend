// db.js
const mysql = require('mysql2/promise');

module.exports = mysql.createPool({
  host: 'localhost',           // or your DB host
  user: 'root',
  password: 'sani2305',
  database: 'kondaji_chivda',        // the DB name you created
});
