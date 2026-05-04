import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: Request) {
  if (!process.env.POSTGRES_URL) {
    return NextResponse.json({ 
      error: 'Database not configured. Please add POSTGRES_URL to your environment variables in Settings > Secrets.' 
    }, { status: 500 });
  }

  try {
    const { email, password, name } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await sql`SELECT * FROM users WHERE email = ${email}`;
    if (existingUser.rows.length > 0) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const uid = uuidv4();

    // In a real app, hash the password!
    const { rows } = await sql`
      INSERT INTO users (uid, email, password, name, onboarding_complete)
      VALUES (${uid}, ${email}, ${password}, ${name || ''}, false)
      RETURNING uid, email, name, onboarding_complete;
    `;

    return NextResponse.json({ user: rows[0] }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
