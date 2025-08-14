// Inspired by https://github.com/hasan-alsharaf/tmp-mail-io
import {NextRequest, NextResponse} from 'next/server';
import admin from 'firebase-admin';
import { config } from 'dotenv';

config(); // Load environment variables from .env file

const API_URL = 'https://api.internal.temp-mail.io/api/v3';
const API_KEY_HEADER = 'X-RapidAPI-Key';

// Initialize Firebase Admin SDK
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

async function getApiKey() {
  try {
    const appCheck = admin.appCheck();
    const result = await appCheck.createToken(process.env.NEXT_PUBLIC_FIREBASE_APP_ID!, {
        ttlMillis: 3600000,
      });
    return result.token;
  } catch (err) {
    console.error('Error creating App Check token. ', err);
    return;
  }
}

async function proxyRequest(
  path: string,
  method: 'GET' | 'POST',
  body?: any
) {
  const rapidApiKey = await getApiKey();
  if (!rapidApiKey) {
    return NextResponse.json({message: 'Could not create API key'}, {status: 500});
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        [API_KEY_HEADER]: rapidApiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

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
  const body = await request.json();

  if (action === 'create' && body.email) {
    return proxyRequest('/email/new', 'POST', {name: body.email.split('@')[0], domain: body.email.split('@')[1]});
  }

  return NextResponse.json({message: 'Invalid POST request'}, {status: 400});
}
