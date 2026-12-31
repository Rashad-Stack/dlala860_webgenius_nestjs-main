import { Injectable } from '@nestjs/common';
import { MailerService as NestMailerService } from '@nestjs-modules/mailer';
import Handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';

const templatesDir = path.resolve(process.cwd(), 'src/mailer/templates');

@Injectable()
export class MailerService {
  constructor(private readonly mailerService: NestMailerService) {}

  async sendEmail(
    to: string,
    subject: string,
    templateName: string,
    context: any,
  ) {
    try {
      const templatePath = path.join(templatesDir, `${templateName}.hbs`);
      const templateSource = fs.readFileSync(templatePath, 'utf8');
      const compiledTemplate = Handlebars.compile(templateSource);
      const htmlContent = compiledTemplate(context);

      await this.mailerService.sendMail({
        to,
        subject,
        html: htmlContent, // Use the rendered HTML
        attachments: [
          {
            filename: `logo.png`,
            path: path.resolve(process.cwd(), 'src/view/assets/logo.png'),
            cid: 'logo@your.app',
          },
        ],
      });
      console.log('Email sent successfully!');
    } catch (error) {
      console.error('Error sending email', error);
    }
  }
}
