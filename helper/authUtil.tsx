import * as Random from 'expo-random';
import * as Crypto from 'expo-crypto';

function base64URLEncode(str: string) {
  return str.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function generatePKCE() {
  const randomBytes = await Random.getRandomBytesAsync(32);
  const codeVerifier = base64URLEncode(Buffer.from(randomBytes).toString('base64'));
  const codeChallenge = base64URLEncode(await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    codeVerifier
  ));
  return { codeVerifier, codeChallenge };
}