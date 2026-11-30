import fs from 'node:fs'
import path from 'node:path'
import mysql from 'mysql2/promise'
import { config } from '../config.js'

const dir = config.migrationsDir
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()

const conn = await mysql.createConnection({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  ssl: config.db.ssl
    ? { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    : undefined,
  multipleStatements: true,
})

for (const file of files) {
  const sql = fs
    .readFileSync(path.join(dir, file), 'utf8')
    .replace(/^\s*CREATE DATABASE[^;]*;/gim, '')
    .replace(/^\s*USE\s+[^;]*;/gim, '')
  await conn.query(sql)
  console.log('OK:', file)
}

await conn.end()
console.log('Migrasi selesai.')