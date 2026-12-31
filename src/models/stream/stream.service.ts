import { BadRequestException, Injectable } from '@nestjs/common';
import { StreamClient } from '@stream-io/node-sdk';

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_SECRET;

@Injectable()
export class StreamService {
  generateStreamToken(userId: string): string {
    if (!apiKey || !apiSecret) {
      throw new BadRequestException(
        'STREAM_API_KEY and STREAM_SECRET must be set',
      );
    }
    const client = new StreamClient(apiKey, apiSecret);

    const exp = Math.round(new Date().getTime() / 1000) + 60 * 60;
    const issued = Math.floor(Date.now() / 1000) - 60;

    const token = client.generateUserToken({ user_id: userId, exp, issued });

    return token;
  }
}
