import { DefaultSession, DefaultUser } from 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      timezone: string;
    } & DefaultSession['user'];
  }

  interface User extends DefaultUser {
    role: string;
    timezone: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: string;
    timezone: string;
  }
}
