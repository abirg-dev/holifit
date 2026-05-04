import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  if (!process.env.POSTGRES_URL) {
    return NextResponse.json({ 
      error: 'Database not configured.' 
    }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const uid = searchParams.get('uid');

  if (!uid) {
    return NextResponse.json({ error: 'UID is required' }, { status: 400 });
  }

  try {
    const { rows } = await sql`SELECT * FROM users WHERE uid = ${uid}`;
    if (rows.length === 0) {
      return NextResponse.json({ profile: null }, { status: 200 });
    }
    return NextResponse.json({ profile: rows[0] }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!process.env.POSTGRES_URL) {
    return NextResponse.json({ 
      error: 'Database not configured.' 
    }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { uid, email, name, onboarding_complete, stats, goals } = body;

    if (!uid || !email) {
      return NextResponse.json({ error: 'UID and Email are required' }, { status: 400 });
    }

    const { rows } = await sql`
      INSERT INTO users (uid, email, name, onboarding_complete, stats, goals)
      VALUES (${uid}, ${email}, ${name}, ${onboarding_complete || false}, ${JSON.stringify(stats || {})}, ${JSON.stringify(goals || {})})
      ON CONFLICT (uid) 
      DO UPDATE SET 
        name = EXCLUDED.name,
        onboarding_complete = EXCLUDED.onboarding_complete,
        stats = EXCLUDED.stats,
        goals = EXCLUDED.goals,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    return NextResponse.json({ profile: rows[0] }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
