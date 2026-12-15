import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.readonly',
];

let auth: Auth | null = null;
try {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
} catch {
  auth = null;
}

// Strictly in-memory OAuth access token cache — NEVER persisted to localStorage or sessionStorage.
let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;

function setAccessToken(token: string | null, expiresInSec = 3500) {
  cachedAccessToken = token;
  tokenExpiresAt = token ? Date.now() + expiresInSec * 1000 : 0;
}

export function getAccessToken(): string | null {
  if (cachedAccessToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedAccessToken;
  }
  return null;
}

export function initAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, (user) => {
    if (!user) {
      setAccessToken(null, 0);
    }
    callback(user);
  });
}

export async function signInWithGoogleWorkspace(): Promise<{ user: User; token: string }> {
  if (!auth) {
    throw new Error('Firebase Auth is not initialized for this host.');
  }
  const provider = new GoogleAuthProvider();
  WORKSPACE_SCOPES.forEach((s) => provider.addScope(s));
  provider.setCustomParameters({ prompt: 'consent' });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken;
  if (!token) {
    throw new Error('Google Sign-In succeeded but no Workspace access token was granted.');
  }
  setAccessToken(token);
  return { user: result.user, token };
}

export async function refreshWorkspaceToken(): Promise<string> {
  const existing = getAccessToken();
  if (existing) return existing;
  const res = await signInWithGoogleWorkspace();
  return res.token;
}

export async function signOutGoogleWorkspace(): Promise<void> {
  setAccessToken(null, 0);
  if (auth) {
    await signOut(auth);
  }
}

export interface DriveSpreadsheetItem {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

async function fetchGoogleApi(url: string, init: RequestInit = {}): Promise<Response> {
  const token = await refreshWorkspaceToken();
  const res = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    setAccessToken(null, 0);
    throw new Error('Workspace session expired. Please reconnect Google Sheets & Drive.');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Google API error (${res.status}): ${text || res.statusText}`);
  }
  return res;
}

export async function searchDriveSpreadsheets(queryName = ''): Promise<DriveSpreadsheetItem[]> {
  const qParts = [
    'trashed = false',
    "(mimeType = 'application/vnd.google-apps.spreadsheet' or mimeType = 'text/csv' or mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')",
  ];
  if (queryName.trim()) {
    const escaped = queryName.trim().replace(/'/g, "\\'");
    qParts.push(`name contains '${escaped}'`);
  }
  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id, name, mimeType, modifiedTime, webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '25',
  });
  const res = await fetchGoogleApi(`https://www.googleapis.com/drive/v3/files?${params.toString()}`);
  const data = (await res.json()) as { files?: DriveSpreadsheetItem[] };
  return data.files || [];
}

export async function fetchDriveCsvText(fileId: string): Promise<string> {
  const res = await fetchGoogleApi(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
  );
  return res.text();
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  sheetTabs: string[];
}

export async function getSpreadsheetMetadata(spreadsheetId: string): Promise<SpreadsheetMetadata> {
  const params = new URLSearchParams({
    fields: 'spreadsheetId,properties.title,sheets.properties.title',
  });
  const res = await fetchGoogleApi(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?${params.toString()}`,
  );
  const data = (await res.json()) as {
    spreadsheetId: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const sheetTabs = (data.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Spreadsheet',
    sheetTabs,
  };
}

export async function readSheetValues(
  spreadsheetId: string,
  tabName: string,
  rangeSuffix = 'A1:Z200',
): Promise<string[][]> {
  const safeTab = `'${tabName.replace(/'/g, "''")}'!${rangeSuffix}`;
  const res = await fetchGoogleApi(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(safeTab)}`,
  );
  const data = (await res.json()) as { values?: string[][] };
  return data.values || [];
}

export async function createPlannerSpreadsheet(
  title: string,
  tabName: string,
  rows: (string | number)[][],
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const createRes = await fetchGoogleApi('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: tabName } }],
    }),
  });
  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
  };

  const range = `'${tabName.replace(/'/g, "''")}'!A1`;
  await fetchGoogleApi(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: rows }),
    },
  );

  return created;
}

export async function appendRowsToSheet(
  spreadsheetId: string,
  tabName: string,
  rows: (string | number)[][],
): Promise<{ updatedRows: number }> {
  const range = `'${tabName.replace(/'/g, "''")}'!A1`;
  const res = await fetchGoogleApi(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: rows }),
    },
  );
  const data = (await res.json()) as { updates?: { updatedRows?: number } };
  return { updatedRows: data.updates?.updatedRows || rows.length };
}
