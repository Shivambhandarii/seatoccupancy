import { releaseExpired } from '@/lib/occupancy-firestore';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

let running: Promise<void> | undefined;
async function cleanup() {
  try {
    // No caller-supplied date, room or seat. The server alone determines expiry.
    running ??= releaseExpired().finally(() => { running = undefined; });
    await running;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== 'Bearer ' + secret) {
    return new Response(null, { status: 401 });
  }
  return cleanup();
}

// Open clients can wake up cleanup if the daily scheduler runs late.
export async function POST(request: Request) {
  if (request.headers.get('x-seat-expiry') !== '1') return new Response(null, { status: 403 });
  return cleanup();
}
