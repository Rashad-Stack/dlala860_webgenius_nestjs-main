// import {
//   BadRequestException,
//   Body,
//   Controller,
//   Post,
//   Session,
// } from '@nestjs/common';

// type AdminDetails = {
//   theme?: string;
//   [key: string]: unknown;
// };

// type AdminSession = Record<string, unknown> & {
//   currentAdmin?: AdminDetails;
// };

// @Controller('admin/api')
// export class ThemeController {
//   @Post('theme')
//   updateTheme(
//     @Body() body: { themeId: string },
//     @Session() session: AdminSession,
//   ) {
//     console.log('Received body:', body);

//     const themeId = body.themeId;
//     if (!themeId) throw new BadRequestException('themeId missing');

//     if (!session.currentAdmin) {
//       session.currentAdmin = {};
//     }

//     session.currentAdmin.theme = themeId;

//     return { success: true, themeId };
//   }
// }
