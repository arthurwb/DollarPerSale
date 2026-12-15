import { useEffect, useState } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";
import image_parser from "../util/image_parser";
import "./Kayden.css";

type Entry = {
  id: string;
  title: string;
  content?: unknown;
  images?: string;
  author?: string;
  date?: string;
  link?: string;
  contributors?: string;
};

function useEntries(url: string | undefined) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!url) {
      setError("Keystone URL is not configured.");
      return;
    }
    let active = true;
    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load content from Keystone.");
        return response.json();
      })
      .then((data: Entry[]) => { if (active) setEntries(data); })
      .catch((err: Error) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [url]);

  return { entries, error };
}

function contentText(content: unknown): string {
  if (!Array.isArray(content)) return "";
  return content.map((block: any) => {
    if (typeof block === "string") return block;
    return (block?.children ?? []).map((child: any) => child?.text ?? "").join("");
  }).filter(Boolean).join("\n\n");
}

function EntryImages({ images, title }: { images?: string; title: string }) {
  const urls = (images ?? "").split(",").map((url) => url.trim()).filter(Boolean);
  if (!urls.length) return null;
  return <div className="kayden-image-grid">{urls.map((url, index) => <img key={`${url}-${index}`} src={image_parser(url, 1000)} alt={`${title} ${index + 1}`} />)}</div>;
}

function KaydenHome() {
  const { entries, error } = useEntries(import.meta.env.VITE_SERVER_URL_POST);
  const about = entries[0];
  return <section>
    <h1>Home</h1>
    {error && <p>{error}</p>}
    {!error && !about && <p>Loading…</p>}
    {about && <article>
      <h2>{about.title}</h2>
      <p className="kayden-preserve-lines">{contentText(about.content)}</p>
      <EntryImages images={about.images} title={about.title} />
    </article>}
  </section>;
}

function Comics() {
  const projectBase = import.meta.env.VITE_SERVER_URL_PROJECT;
  const { entries, error } = useEntries(projectBase ? `${projectBase}projects` : undefined);
  return <section>
    <h1>Comics</h1>
    {error && <p>{error}</p>}
    {!error && !entries.length && <p>Loading…</p>}
    <ul className="kayden-entry-list">{entries.map((comic) => <li key={comic.id}><Link to={`/kayden/comics/${comic.id}`}>{comic.title}</Link></li>)}</ul>
  </section>;
}

function ComicPage() {
  const { id } = useParams();
  const projectBase = import.meta.env.VITE_SERVER_URL_PROJECT;
  const { entries, error } = useEntries(projectBase ? `${projectBase}projects` : undefined);
  const comic = entries.find((entry) => entry.id === id);
  return <section>
    <p><Link to="/kayden/comics">← Comics</Link></p>
    {error && <p>{error}</p>}
    {!error && !comic && <p>Loading…</p>}
    {comic && <article>
      <h1>{comic.title}</h1>
      <p className="kayden-preserve-lines">{contentText(comic.content)}</p>
      <EntryImages images={comic.images} title={comic.title} />
      {comic.link && <p><a href={comic.link}>Read comic</a></p>}
    </article>}
  </section>;
}

function Art() {
  const { entries, error } = useEntries(import.meta.env.VITE_SERVER_URL_POST);
  return <section>
    <h1>Art</h1>
    {error && <p>{error}</p>}
    {!error && !entries.length && <p>Loading…</p>}
    <div className="kayden-entry-grid">{entries.map((item) => <article key={item.id}>
      <h2>{item.title}</h2>
      <EntryImages images={item.images} title={item.title} />
    </article>)}</div>
  </section>;
}

function Kayden() {
  return <main className="kayden-page">
    <header><nav aria-label="Kayden pages">
      <Link to="/kayden">Home</Link>
      <Link to="/kayden/comics">Comics</Link>
      <Link to="/kayden/art">Art</Link>
    </nav></header>
    <div className="kayden-content">
      <Routes>
        <Route index element={<KaydenHome />} />
        <Route path="comics" element={<Comics />} />
        <Route path="comics/:id" element={<ComicPage />} />
        <Route path="art" element={<Art />} />
      </Routes>
    </div>
  </main>;
}

export default Kayden;
