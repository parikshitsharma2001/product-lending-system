import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getRoot() {
    return {
      message: 'Welcome to the School Equipment Lending Portal API. Check /docs for endpoints.',
    };
  }
}