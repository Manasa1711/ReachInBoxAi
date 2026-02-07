export interface ParsedEmail {
  email: string;
  valid: boolean;
}

export class CSVParser {
  static parseCSV(content: string): ParsedEmail[] {
    const lines = content.split('\n').filter(line => line.trim());
    const emails: ParsedEmail[] = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      
      if (!trimmedLine) continue;

      const email = this.extractEmail(trimmedLine);
      
      if (email) {
        emails.push({
          email,
          valid: this.isValidEmail(email),
        });
      }
    }

    return emails;
  }

  private static extractEmail(line: string): string | null {
    const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;
    const matches = line.match(emailRegex);
    return matches ? matches[0] : null;
  }

  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  static getValidEmails(content: string): string[] {
    const parsed = this.parseCSV(content);
    return parsed
      .filter(item => item.valid)
      .map(item => item.email);
  }

  static getEmailStats(content: string): {
    total: number;
    valid: number;
    invalid: number;
  } {
    const parsed = this.parseCSV(content);
    const valid = parsed.filter(item => item.valid).length;
    const invalid = parsed.filter(item => !item.valid).length;
    
    return {
      total: parsed.length,
      valid,
      invalid,
    };
  }
}
