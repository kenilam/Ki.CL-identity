import bcrypt from 'bcrypt';
import generator from 'generate-password';

import * as environment from '@/Server/environment.js';

interface GeneratePasswordProps {
  password?: string;
}

interface GeneratePasswordResult {
  password: string;
  hash: string;
}

export async function generatePassword(
  props: GeneratePasswordProps = {}
): Promise<GeneratePasswordResult> {
  const password =
    props.password ||
    generator.generate({
      length: 16,
      numbers: true,
      symbols: true,
      uppercase: true,
      lowercase: true,
      strict: true,
    });

  const salt = await bcrypt.genSalt(environment.SALT);
  const hash = await bcrypt.hash(password, salt);

  return { password, hash };
}
