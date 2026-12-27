export interface UrlParts {
  scheme: string;
  user: string;
  password: string;
  host: string;
  port: string;
  path: string;
  fragment: string;
  query: [name: string, value: string][];
}
const PORTS: Record<string, string> = { http: "80", ws: "80", https: "443", wss: "443", ftp: "21", ssh: "22", sftp: "22", postgres: "5432", postgresql: "5432", mysql: "3306", redis: "6379", mongodb: "27017", amqp: "5672" };

/** What cannot be decoded stays as it is. */
function plain(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
/** Without a scheme it is read as a site. `null` when it is not an address. */
export function readUrl(text: string): UrlParts | null {
  const value = text.trim();
  if (!value || /\s/.test(value)) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z\d+.-]*:(?!\d+(?:[/?#]|$))/i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  const scheme = url.protocol.slice(0, -1);
  return {
    scheme,
    user: plain(url.username),
    password: plain(url.password),
    host: url.hostname,
    port: url.port || PORTS[scheme] || "",
    path: plain(url.pathname),
    fragment: plain(url.hash.slice(1)),
    query: [...url.searchParams],
  };
}
