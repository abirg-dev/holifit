import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  if (!process.env.POSTGRES_URL) {
    return NextResponse.json({ 
      error: 'Database not configured.' 
    }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const date = searchParams.get('date');

  if (!userId || !date) {
    return NextResponse.json({ error: 'userId and date are required' }, { status: 400 });
  }

  try {
    const { rows } = await sql`
      SELECT data FROM daily_logs 
      WHERE user_id = ${userId} AND date = ${date}
    `;
    
    if (rows.length === 0) {
      // Return empty log structure if not found
      return NextResponse.json({ 
        data: {
          userId,
          date,
          consumedCalories: 0,
          consumedWater: 0,
          meals: [],
          workouts: [],
          macros: { protein: 0, carbs: 0, fats: 0, fibre: 0 }
        } 
      }, { status: 200 });
    }
    
    return NextResponse.json({ data: rows[0].data }, { status: 200 });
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
    const { userId, date, data } = body;

    if (!userId || !date || !data) {
      return NextResponse.json({ error: 'userId, date, and data are required' }, { status: 400 });
    }

    const { rows } = await sql`
      INSERT INTO daily_logs (user_id, date, data)
      VALUES (${userId}, ${date}, ${JSON.stringify(data)})
      ON CONFLICT (user_id, date) 
      DO UPDATE SET 
        data = EXCLUDED.data,
        updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    return NextResponse.json({ log: rows[0] }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
