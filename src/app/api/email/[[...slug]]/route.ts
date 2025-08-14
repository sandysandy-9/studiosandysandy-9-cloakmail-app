// Inspired by https://github.com/hasan-alsharaf/tmp-mail-io
import {NextRequest, NextResponse} from 'next/server';

const API_URL = 'https://api.internal.temp-mail.io/api/v3';

export async function GET(
  request: NextRequest,
  {params}: {params: {slug: string[]}}
) {
  const [action, ...emailParts] = params.slug;
  const email = emailParts.join('/');

  if (action === 'request' && email) {
    try {
      const response = await fetch(`${API_URL}/email/${email}/messages`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return NextResponse.json(data);
    } catch (error) {
      console.error('Failed to fetch emails:', error);
      return NextResponse.json(
        {message: 'Failed to fetch emails'},
        {status: 500}
      );
    }
  }

  return NextResponse.json({message: 'Invalid request'}, {status: 400});
}
