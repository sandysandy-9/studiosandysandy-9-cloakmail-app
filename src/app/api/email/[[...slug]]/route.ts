// Inspired by https://github.com/hasan-alsharaf/tmp-mail-io
import {NextRequest, NextResponse} from 'next/server';

const API_URL = 'https://api.internal.temp-mail.io/api/v3';
const API_KEY_HEADER = 'X-RapidAPI-Key';
// This is a public key for a free temporary email service.
const API_KEY_VALUE = '94a99c4afcmsh555998184a44116p10e5d1jsn8f48f1060959';

async function proxyRequest(
  path: string,
  method: 'GET' | 'POST',
  body?: any
) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        [API_KEY_HEADER]: API_KEY_VALUE,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
       const errorData = await response.json();
       console.error(`API Error for ${path}:`, errorData);
       return NextResponse.json(errorData, {status: response.status});
    }

    const data = await response.json();
    return NextResponse.json(data, {status: response.status});
  } catch (error) {
    console.error(`Failed to proxy request to ${path}:`, error);
    return NextResponse.json(
      {message: `Failed to proxy request to ${path}`},
      {status: 500}
    );
  }
}

export async function GET(
  request: NextRequest,
  {params}: {params: {slug: string[]}}
) {
  const [action, ...emailParts] = params.slug;
  const email = emailParts.join('/');

  if (action === 'messages' && email) {
    return proxyRequest(`/email/${email}/messages`, 'GET');
  }

  return NextResponse.json({message: 'Invalid GET request'}, {status: 400});
}

export async function POST(
  request: NextRequest,
  {params}: {params: {slug: string[]}}
) {
  const [action] = params.slug;

  if (action === 'new') {
    return proxyRequest('/email/new', 'POST', {});
  }
  
  if (action === 'create') {
      const body = await request.json();
      if(body.email) {
         return proxyRequest('/email/new', 'POST', {name: body.email.split('@')[0], domain: body.email.split('@')[1]});
      }
  }


  return NextResponse.json({message: 'Invalid POST request'}, {status: 400});
}