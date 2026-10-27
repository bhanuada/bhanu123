const fs = require('node:fs');
const path = require('node:path');
const cryptoJs = require('crypto-js');
const dotenv = require('dotenv');

const environment = process.env.ENV_NAME ?? process.env.NODE_ENV ?? 'demo';
const envFile = path.resolve(__dirname, `../env-files/.env.${environment}`);
const secretKey = process.env.SECRET_KEY;

if (!secretKey) {
  throw new Error('Set SECRET_KEY in the terminal before encrypting credentials.');
}

if (!fs.existsSync(envFile)) {
  throw new Error(`Environment file not found: ${envFile}`);
}

const content = fs.readFileSync(envFile, 'utf8');
const values = dotenv.parse(content);

if (values.USER_NAME_ENCRYPTED || values.PASSWORD_ENCRYPTED) {
  throw new Error('Credentials are already encrypted in this env file.');
}

if (!values.USER_NAME || !values.PASSWORD) {
  throw new Error('The env file must contain USER_NAME and PASSWORD before encryption.');
}

const encryptedUsername = cryptoJs.AES.encrypt(values.USER_NAME, secretKey).toString();
const encryptedPassword = cryptoJs.AES.encrypt(values.PASSWORD, secretKey).toString();

const updatedContent = content
  .replace(/^USER_NAME=.*$/m, `USER_NAME_ENCRYPTED=${encryptedUsername}`)
  .replace(/^PASSWORD=.*$/m, `PASSWORD_ENCRYPTED=${encryptedPassword}`);

fs.writeFileSync(envFile, updatedContent);
console.log(`USER_NAME_ENCRYPTED=${encryptedUsername}`);
console.log(`PASSWORD_ENCRYPTED=${encryptedPassword}`);
