import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type SavedSource = {
  title: string;
  url: string;
  domain?: string;
  publishedAt?: string | null;
  source?: string;
};

export type ResearchRecord = {
  id: string;
  topic: string;
  audience: string;
  result: string;
  sources: SavedSource[];
  providers: string[];
  createdAt: string;
};

export type ContentRecord = {
  id: string;
  topic: string;
  audience: string;
  format: string;
  platform: string;
  output: string;
  createdAt: string;
};

type DbGlobal = typeof globalThis & { __atlasLocalDb?: Database.Database };

function openDatabase(): Database.Database {
  const root = process.env.ATLAS_DATA_DIR
    ? path.resolve(process.env.ATLAS_DATA_DIR)
    : path.join(process.cwd(), "data");
  mkdirSync(root, { recursive: true });

  const db = new Database(path.join(root, "atlas.sqlite"));
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  db.exec(`
    create table if not exists research_runs (
      id text primary key,
      topic text not null,
      audience text not null,
      result text not null,
      sources_json text not null,
      providers_json text not null,
      created_at text not null
    );

    create table if not exists content_drafts (
      id text primary key,
      topic text not null,
      audience text not null,
      format text not null,
      platform text not null,
      output text not null,
      created_at text not null
    );

    create index if not exists research_runs_created_idx on research_runs(created_at desc);
    create index if not exists content_drafts_created_idx on content_drafts(created_at desc);
  `);
  return db;
}

export function getLocalDb(): Database.Database {
  const globalDb = globalThis as DbGlobal;
  if (!globalDb.__atlasLocalDb) globalDb.__atlasLocalDb = openDatabase();
  return globalDb.__atlasLocalDb;
}

export function saveResearchRun(input: {
  topic: string;
  audience: string;
  result: string;
  sources: SavedSource[];
  providers: string[];
}): string {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  getLocalDb().prepare(`
    insert into research_runs (id, topic, audience, result, sources_json, providers_json, created_at)
    values (@id, @topic, @audience, @result, @sources, @providers, @createdAt)
  `).run({
    id,
    topic: input.topic,
    audience: input.audience,
    result: input.result,
    sources: JSON.stringify(input.sources),
    providers: JSON.stringify(input.providers),
    createdAt
  });
  return id;
}

export function listResearchRuns(limit = 20): ResearchRecord[] {
  const rows = getLocalDb().prepare(`
    select id, topic, audience, result, sources_json, providers_json, created_at
    from research_runs order by created_at desc limit ?
  `).all(Math.max(1, Math.min(limit, 100))) as Array<{
    id: string; topic: string; audience: string; result: string;
    sources_json: string; providers_json: string; created_at: string;
  }>;

  return rows.map(row => ({
    id: row.id,
    topic: row.topic,
    audience: row.audience,
    result: row.result,
    sources: JSON.parse(row.sources_json) as SavedSource[],
    providers: JSON.parse(row.providers_json) as string[],
    createdAt: row.created_at
  }));
}

export function saveContentDraft(input: Omit<ContentRecord, "id" | "createdAt">): ContentRecord {
  const record: ContentRecord = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString()
  };
  getLocalDb().prepare(`
    insert into content_drafts (id, topic, audience, format, platform, output, created_at)
    values (@id, @topic, @audience, @format, @platform, @output, @createdAt)
  `).run(record);
  return record;
}

export function listContentDrafts(limit = 20): ContentRecord[] {
  const rows = getLocalDb().prepare(`
    select id, topic, audience, format, platform, output, created_at
    from content_drafts order by created_at desc limit ?
  `).all(Math.max(1, Math.min(limit, 100))) as Array<{
    id: string; topic: string; audience: string; format: string;
    platform: string; output: string; created_at: string;
  }>;

  return rows.map(row => ({
    id: row.id,
    topic: row.topic,
    audience: row.audience,
    format: row.format,
    platform: row.platform,
    output: row.output,
    createdAt: row.created_at
  }));
}
