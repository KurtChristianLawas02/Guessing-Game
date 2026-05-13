/**
 * Creates (or updates) a platform admin user and grants access to /api/admin.
 *
 * Usage (from backend folder):
 *   npm run create-admin
 *
 * Optional env (defaults shown):
 *   ADMIN_SEED_EMAIL=admin@localhost.test
 *   ADMIN_SEED_USERNAME=admin
 *   ADMIN_SEED_PASSWORD=Admin123!
 */
import 'dotenv/config';
import { query } from '../config/database.js';
import { hashPassword } from '../utils/password.js';

const email = process.env.ADMIN_SEED_EMAIL || 'admin@localhost.test';
const username = process.env.ADMIN_SEED_USERNAME || 'admin';
const password = process.env.ADMIN_SEED_PASSWORD || 'Admin123!';

async function insertUser(hashedPassword) {
  const params = [username, email, hashedPassword, null, 'Admin', 'User', null, null, null];
  try {
    const result = await query(
      `INSERT INTO users (username, email, password, phone, first_name, last_name, date_of_birth, country, city, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      params
    );
    return result.insertId;
  } catch (e) {
    if (e.code === 'ER_BAD_FIELD_ERROR' && String(e.message).includes('status')) {
      const result = await query(
        `INSERT INTO users (username, email, password, phone, first_name, last_name, date_of_birth, country, city)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        params
      );
      return result.insertId;
    }
    throw e;
  }
}

async function main() {
  const hashed = await hashPassword(password);

  const existing = await query('SELECT id FROM users WHERE email = ? OR username = ?', [email, username]);
  let userId;

  if (existing.length > 0) {
    userId = existing[0].id;
    await query('UPDATE users SET password = ? WHERE id = ?', [hashed, userId]);
    console.log(`Updated password for existing user id=${userId}`);
  } else {
    userId = await insertUser(hashed);
    console.log(`Created user id=${userId}`);

    try {
      await query('INSERT INTO wallets (user_id, balance, bonus_balance) VALUES (?, 0, 100)', [userId]);
      console.log('Wallet row created.');
    } catch (wErr) {
      console.warn('Wallet insert skipped or failed:', wErr.message);
    }
  }

  const admins = await query('SELECT id FROM admins WHERE user_id = ?', [userId]);
  if (admins.length === 0) {
    await query('INSERT INTO admins (user_id, role) VALUES (?, ?)', [userId, 'super_admin']);
    console.log('Inserted admins row (super_admin).');
  } else {
    await query('UPDATE admins SET role = ? WHERE user_id = ?', ['super_admin', userId]);
    console.log('Updated admins row to super_admin.');
  }

  console.log('\n--- Sign in on the app (field accepts email OR username) ---');
  console.log('  Email:    ', email);
  console.log('  Username: ', username);
  console.log('  Password: ', password);
  console.log('After login you will be redirected to /admin if this user is in the admins table.\n');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
