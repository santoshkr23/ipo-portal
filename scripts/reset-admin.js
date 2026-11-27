// Usage: npm run reset-admin -- you@example.com NewPassword123
import '../src/env.js';
import { get, run, insert } from '../src/db.js';
import { hash } from '../src/auth.js';

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.log('Usage: npm run reset-admin -- <email> <new-password (min 8 chars)>');
  process.exit(1);
}
const e = email.toLowerCase();
const u = get('SELECT id FROM users WHERE email = ?', [e]);
if (u) run("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?", [hash(password), u.id]);
else insert('users', { name: 'Admin', email: e, password_hash: hash(password), role: 'admin' });
run('DELETE FROM sessions');
console.log(`Admin ${e} ${u ? 'password reset' : 'created'}.`);
