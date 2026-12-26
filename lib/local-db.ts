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

export type VisualJobRecord = {
  id: string;
  promptId: string;
  prompt: string;
  negativePrompt: string;
  checkpoint: string;
  ratio: string;
  status: "queued" | "running" | "completed" | "failed";
  queueNumber: number;
  error: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VisualAssetRecord = {
  id: string;
  jobId: string;
  filename: string;
  filePath: string;
  prompt: string;
  checkpoint: string;
  ratio: string;
  mimeType: string;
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

    create table if not exists visual_jobs (
      id text primary key,
      prompt_id text not null unique,
      prompt text not null,
      negative_prompt text not null,
      checkpoint text not null,
      ratio text not null,
      status text not null,
      queue_number integer not null default 0,
      error text,
      created_at text not null,
      updated_at text not null
    );

    create table if not exists visual_assets (
      id text primary key,
      job_id text not null references visual_jobs(id) on delete cascade,
      filename text not null,
      file_path text not null,
      prompt text not null,
      checkpoint text not null,
      ratio text not null,
      mime_type text not null,
      created_at text not null
    );

    create index if not exists visual_jobs_created_idx on visual_jobs(created_at desc);
    create index if not exists visual_assets_created_idx on visual_assets(created_at desc);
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


export function createVisualJob(input: {
  promptId: string;
  prompt: string;
  negativePrompt: string;
  checkpoint: string;
  ratio: string;
  queueNumber: number;
}): VisualJobRecord {
  const record: VisualJobRecord = {
    id: randomUUID(),
    promptId: input.promptId,
    prompt: input.prompt,
    negativePrompt: input.negativePrompt,
    checkpoint: input.checkpoint,
    ratio: input.ratio,
    status: "queued",
    queueNumber: input.queueNumber,
    error: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  getLocalDb().prepare(`
    insert into visual_jobs
      (id, prompt_id, prompt, negative_prompt, checkpoint, ratio, status, queue_number, error, created_at, updated_at)
    values
      (@id, @promptId, @prompt, @negativePrompt, @checkpoint, @ratio, @status, @queueNumber, @error, @createdAt, @updatedAt)
  `).run(record);
  return record;
}

export function updateVisualJob(
  id: string,
  update: { status: VisualJobRecord["status"]; error?: string | null; queueNumber?: number }
): void {
  getLocalDb().prepare(`
    update visual_jobs
    set status = @status,
        error = @error,
        queue_number = @queueNumber,
        updated_at = @updatedAt
    where id = @id
  `).run({
    id,
    status: update.status,
    error: update.error ?? null,
    queueNumber: update.queueNumber ?? 0,
    updatedAt: new Date().toISOString()
  });
}

export function getVisualJob(id: string): VisualJobRecord | null {
  const row = getLocalDb().prepare(`
    select id, prompt_id, prompt, negative_prompt, checkpoint, ratio, status, queue_number, error, created_at, updated_at
    from visual_jobs where id = ?
  `).get(id) as {
    id: string; prompt_id: string; prompt: string; negative_prompt: string;
    checkpoint: string; ratio: string; status: VisualJobRecord["status"];
    queue_number: number; error: string | null; created_at: string; updated_at: string;
  } | undefined;

  if (!row) return null;
  return {
    id: row.id,
    promptId: row.prompt_id,
    prompt: row.prompt,
    negativePrompt: row.negative_prompt,
    checkpoint: row.checkpoint,
    ratio: row.ratio,
    status: row.status,
    queueNumber: row.queue_number,
    error: row.error,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function saveVisualAsset(input: Omit<VisualAssetRecord, "id" | "createdAt">): VisualAssetRecord {
  const record: VisualAssetRecord = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString()
  };
  getLocalDb().prepare(`
    insert into visual_assets
      (id, job_id, filename, file_path, prompt, checkpoint, ratio, mime_type, created_at)
    values
      (@id, @jobId, @filename, @filePath, @prompt, @checkpoint, @ratio, @mimeType, @createdAt)
  `).run(record);
  return record;
}

export function getVisualAsset(id: string): VisualAssetRecord | null {
  const row = getLocalDb().prepare(`
    select id, job_id, filename, file_path, prompt, checkpoint, ratio, mime_type, created_at
    from visual_assets where id = ?
  `).get(id) as {
    id: string; job_id: string; filename: string; file_path: string; prompt: string;
    checkpoint: string; ratio: string; mime_type: string; created_at: string;
  } | undefined;

  if (!row) return null;
  return {
    id: row.id,
    jobId: row.job_id,
    filename: row.filename,
    filePath: row.file_path,
    prompt: row.prompt,
    checkpoint: row.checkpoint,
    ratio: row.ratio,
    mimeType: row.mime_type,
    createdAt: row.created_at
  };
}

export function listVisualAssets(limit = 20): VisualAssetRecord[] {
  const rows = getLocalDb().prepare(`
    select id, job_id, filename, file_path, prompt, checkpoint, ratio, mime_type, created_at
    from visual_assets order by created_at desc limit ?
  `).all(Math.max(1, Math.min(limit, 100))) as Array<{
    id: string; job_id: string; filename: string; file_path: string; prompt: string;
    checkpoint: string; ratio: string; mime_type: string; created_at: string;
  }>;

  return rows.map(row => ({
    id: row.id,
    jobId: row.job_id,
    filename: row.filename,
    filePath: row.file_path,
    prompt: row.prompt,
    checkpoint: row.checkpoint,
    ratio: row.ratio,
    mimeType: row.mime_type,
    createdAt: row.created_at
  }));
}
