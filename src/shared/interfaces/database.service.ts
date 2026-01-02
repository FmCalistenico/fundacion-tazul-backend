export class DatabaseService {
  public static getInstance(): DatabaseService {
    return new DatabaseService();
  }

  public async query() {
    throw new Error('DatabaseService is not configured. Use Supabase client instead.');
  }

  public async close() {
    return;
  }
}
