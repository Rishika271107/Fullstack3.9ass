export async function loginApi({ email, password }) {
  const response = await fetch('http://localhost:4000/api/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || 'Invalid credentials');
  }

  const payload = await response.json();
  // expected payload example: { user: { id: '1', name: 'Rishi', email: '...' }, token: 'jwt-token' }
  return payload;
}
