/*
 * db.js
 * Configura y exporta el pool de conexiones a PostgreSQL.
 * Usa la variable DATABASE_URL del archivo .env para conectarse a Supabase.
 * El pool maneja multiples conexiones simultaneas de forma eficiente.
 */

import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool, types } = pg

// node-postgres devuelve las columnas NUMERIC como string (para no perder
// precisión), pero financial_statements las suma directo en el cliente —
// sin este parser, "800 + '25.00'" concatena en vez de sumar. OID 1700 = numeric.
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)))

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

pool.connect()
  .then(() => console.log('Conectado a PostgreSQL - Supabase'))
  .catch(err => console.error('Error conectando a BD:', err.message))

export default pool