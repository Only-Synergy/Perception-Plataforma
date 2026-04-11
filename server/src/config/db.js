/*
 * db.js
 * Configura y exporta el pool de conexiones a PostgreSQL.
 * Usa la variable DATABASE_URL del archivo .env para conectarse a Supabase.
 * El pool maneja multiples conexiones simultaneas de forma eficiente.
 */

import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
})

pool.connect()
  .then(() => console.log('Conectado a PostgreSQL - Supabase'))
  .catch(err => console.error('Error conectando a BD:', err.message))

export default pool