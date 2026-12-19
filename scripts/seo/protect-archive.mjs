import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buffer } from 'node:stream/consumers';
import { Decrypter, Encrypter } from 'age-encryption';

// Encrypt before upload. The private identity belongs on the analyst's machine only.
const [command, filename] = process.argv.slice(2);
if (command === 'seal' && filename) {
  const recipient = fs.readFileSync(new URL('./recipient.txt', import.meta.url), 'utf8').trim();
  const encrypter = new Encrypter();
  encrypter.addRecipient(recipient);
  const input = await buffer(process.stdin);
  if (!input.length) throw new Error('Refusing to seal an empty archive');
  fs.writeFileSync(filename, await encrypter.encrypt(input), { flag: 'wx', mode: 0o600 });
} else if (command === 'open' && filename) {
  if (process.stdout.isTTY) throw new Error('Redirect decrypted output to a local file or pipe');
  const identity = process.env.SEO_IDENTITY_FILE || path.join(os.homedir(), '.config/aipromptindex/seo.agekey');
  const decrypter = new Decrypter();
  decrypter.addIdentity(fs.readFileSync(identity, 'utf8').trim());
  process.stdout.write(await decrypter.decrypt(fs.readFileSync(filename)));
} else {
  throw new Error('Expected seal <destination> or open <source>');
}
