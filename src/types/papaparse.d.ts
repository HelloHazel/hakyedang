declare module "papaparse" {
  export interface ParseResult<T> {
    data: T[];
    errors: Array<{
      code: string;
      message: string;
      row?: number;
      type: string;
    }>;
    meta: {
      fields?: string[];
    };
  }

  export interface ParseConfig {
    header?: boolean;
    skipEmptyLines?: boolean | "greedy";
    transformHeader?: (header: string) => string;
  }

  export default class Papa {
    static parse<T>(input: string, config?: ParseConfig): ParseResult<T>;
  }
}
