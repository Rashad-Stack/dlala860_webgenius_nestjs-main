import { Injectable, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class FlagService {
  private readonly flagApiUrl = 'https://restcountries.com/v3.1/name';

  // Alternative method using REST Countries API for country code lookup
  async getCountryCode(countryName: string): Promise<string | null> {
    try {
      const response = await fetch(
        // `https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fields=cca2`,
        `${this.flagApiUrl}/${encodeURIComponent(countryName)}?fields=flags`,
      );

      if (response.ok) {
        const data = await response.json();
        if (!data || data.length === 0) {
          throw new HttpException('Country not found', HttpStatus.NOT_FOUND);
        }
        return data[0]?.flags?.svg || null;
      }

      return null;
    } catch (error) {
      console.error('Error fetching country code:', error);
      return null;
    }
  }
}
