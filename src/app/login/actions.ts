'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const TEAM_ID   = 'TEAM KATA';
const PASSWORD  = 'Spacefoot';
const AUTH_COOKIE = 'fc_session';
const AUTH_TOKEN  = 'fc_authenticated_v1';

export async function loginAction(
  _prevState: { error: string } | null,
  formData: FormData
): Promise<{ error: string }> {
  const teamId   = (formData.get('team_id')  as string | null)?.trim() ?? '';
  const password = (formData.get('password') as string | null)?.trim() ?? '';

  if (teamId !== TEAM_ID || password !== PASSWORD) {
    return { error: 'Identifiant ou mot de passe incorrect.' };
  }

  cookies().set(AUTH_COOKIE, AUTH_TOKEN, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 jours
    path: '/',
  });

  redirect('/');
}

export async function logoutAction(): Promise<void> {
  cookies().delete(AUTH_COOKIE);
  redirect('/login');
}
