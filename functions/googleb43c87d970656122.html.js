export function onRequestGet() {
  return new Response('google-site-verification: googleb43c87d970656122.html', {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}
