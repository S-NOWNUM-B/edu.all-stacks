import type { NextAuthConfig } from 'next-auth';

/* eslint-disable @typescript-eslint/no-explicit-any */
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: '/admin',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }: any) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith('/admin');
      
      if (isOnAdmin) {
