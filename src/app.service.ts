import { Injectable } from '@nestjs/common';
import { join } from 'path';

@Injectable()
export class AppService {
  getHello() {
    return join(process.cwd(), 'src', 'view', 'home.html');
  }
}
