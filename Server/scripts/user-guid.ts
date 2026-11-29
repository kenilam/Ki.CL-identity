/**
 * Prints the userGUID of the account with an email address, for a service
 * that keeps something by userGUID and is given one by hand, such as core's
 * portfolio access.
 *
 * Run: make user.guid EMAIL=someone@example.com
 * MONGODB_DATABASE picks the database.
 */
import 'dotenv/config';

import * as database from '@/Server/data-sources/mongodb/index.js';
import { Users } from '@/Server/data-sources/mongodb/users/model.js';

const [email] = process.argv.slice(2);

if (!email) {
  throw new Error('Usage: user-guid.ts <email>');
}

await database.connect();

try {
  const user = await Users.findOne(
    { email: email.trim().toLowerCase() },
    'userGUID'
  ).lean();

  if (!user) {
    throw new Error(`No account for ${email}.`);
  }

  console.log(user.userGUID);
} finally {
  await database.mongoose.disconnect();
}
