// Wspólna część skryptów testowych: wczytuje .env.local i wywołuje endpoint z sekretem.
// Sekret nigdy nie jest wypisywany — trafia tylko do nagłówka Authorization.
export async function call({ baseUrl, baseUrlEnv, path, secretName, method = "GET", body }) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    console.error("Nie znalazłem pliku .env.local obok package.json.");
    process.exit(1);
  }
  const secret = process.env[secretName];
  if (!secret) {
    console.error(`Brak zmiennej ${secretName} w .env.local.`);
    process.exit(1);
  }
  const base = baseUrlEnv ? process.env[baseUrlEnv] : baseUrl;
  if (!base) {
    console.error(`Brak zmiennej ${baseUrlEnv} w .env.local (adres aplikacji, np. https://twoj-adres.vercel.app).`);
    process.exit(1);
  }
  const url = new URL(path, base);
  console.log(`${method} ${url}`);
  let response;
  try {
    response = await fetch(url, {
      method,
      redirect: "manual",
      headers: { Authorization: `Bearer ${secret}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    console.error(`Serwer pod adresem ${url.origin} nie odpowiada. Czy aplikacja jest uruchomiona?`);
    process.exit(1);
  }
  console.log(`Status: ${response.status}`);
  const text = await response.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {}
  if (data?.briefing?.content) console.log(`\n${data.briefing.content}\n`);
  else if (data?.error) console.log(`Błąd: ${data.error}`);
  else console.log(text.slice(0, 500));
  if (!response.ok) process.exitCode = 1;
}
