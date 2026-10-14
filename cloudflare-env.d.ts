declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    BUCKET?: R2Bucket;
    INVITE_CODE: string;
    SESSION_SECRET: string;
    ADMIN_CODE: string;
  }
}
