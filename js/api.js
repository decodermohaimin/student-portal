/* Small Supabase REST client, shared by the portal and the admin panel */
const BASE = SUPABASE_URL.replace(/\/+$/, '');
const TOKENS = 'portal-tokens';

const tokens = {
  get() {
    try {
      return JSON.parse(sessionStorage.getItem(TOKENS));
    } catch (e) {
      return null;
    }
  },
  set(v) {
    try {
      v ? sessionStorage.setItem(TOKENS, JSON.stringify(v)) : sessionStorage.removeItem(TOKENS);
    } catch (e) {}
  },
};

async function request(path, { method = 'GET', body, token, headers = {} } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const error = new Error(
      data?.msg ||
        data?.message ||
        data?.error_description ||
        'Request failed (' + res.status + ')',
    );
    error.status = res.status;
    throw error;
  }
  return data;
}

async function grant(type, body) {
  const d = await request('/auth/v1/token?grant_type=' + type, { method: 'POST', body });
  const t = { access: d.access_token, refresh: d.refresh_token, uid: d.user.id };
  tokens.set(t);
  return t;
}
const signIn = (email, password) => grant('password', { email, password });

/* request as the signed-in user, renewing an expired token once */
async function authed(path, options = {}) {
  let t = tokens.get();
  if (!t) throw new Error('Please sign in again');
  try {
    return await request(path, { ...options, token: t.access });
  } catch (e) {
    if (e.status !== 401) throw e;
    t = await grant('refresh_token', { refresh_token: t.refresh });
    return request(path, { ...options, token: t.access });
  }
}
const db = {
  list: (table, query = '') => authed(`/rest/v1/${table}?select=*${query}`),
  add: (table, rows, upsertOn) =>
    authed(`/rest/v1/${table}${upsertOn ? '?on_conflict=' + upsertOn : ''}`, {
      method: 'POST',
      body: rows,
      headers: { Prefer: upsertOn ? 'resolution=merge-duplicates' : 'return=minimal' },
    }),
  edit: (table, filter, values) =>
    authed(`/rest/v1/${table}?${filter}`, { method: 'PATCH', body: values }),
  remove: (table, filter) => authed(`/rest/v1/${table}?${filter}`, { method: 'DELETE' }),
};
const dmy = (iso) => iso.split('-').reverse().join('/');
