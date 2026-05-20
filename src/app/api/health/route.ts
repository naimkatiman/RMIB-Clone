// Plain JSON health check. Lives outside [locale] so Railway can probe it
// without going through the i18n middleware (middleware matcher excludes /api).
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json(
    {
      status: 'ok',
      uptime: process.uptime(),
      service: 'rmib-clone',
    },
    {
      headers: { 'Cache-Control': 'no-store' },
    },
  );
}
