import { execFile, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { once } from 'node:events';

function review(structure) {
  const home = process.env.RSI_WEEK4_EVIDENCE_HOME;
  if (!home) return Response.json({ error: '请用评审启动脚本打开本页' }, { status: 503 });
  return new Promise((done) => {
    const child = execFile(process.env.RSI_WEEK4_REVIEW_PYTHON || 'python',
      [join(home, 'review_canvas.py')], { timeout: 15000, maxBuffer: 2_000_000, windowsHide: true },
      (error, stdout) => {
        try {
          done(Response.json(JSON.parse(stdout), { status: error ? 422 : 200 }));
        } catch {
          done(Response.json({ error: '无法加载评审记录，请检查 Python 和证据目录' }, { status: 503 }));
        }
      });
    child.stdin.on('error', () => {});
    child.stdin.end(structure);
  });
}

async function localRun(structure) {
  if (!process.env.DASHSCOPE_API_KEY || !process.env.RSI_WEEK4_BENCHMARK_HOME) {
    return Response.json({ error: '实跑需要准备基准工作区，并设置 DASHSCOPE_API_KEY' }, { status: 503 });
  }
  const home = resolve(process.env.RSI_WEEK4_BENCHMARK_HOME);
  const python = join(home, '.venv', ...(process.platform === 'win32' ? ['Scripts', 'python.exe'] : ['bin', 'python']));
  const runner = join(home, 'qwen', 'run_canvas_campaign.py');
  if (!existsSync(python) || !existsSync(runner)) {
    return Response.json({ error: '基准运行器缺失，请先执行 prepare.py --install' }, { status: 503 });
  }
  const id = randomUUID();
  const folder = join(home, 'output', 'qwen_rsi_flow', 'platform', id);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'canvas.json'), structure);
  const log = openSync(join(folder, 'runner.log'), 'wx');
  try {
    const child = spawn(python, ['-u', runner, folder], {
      cwd: home, stdio: ['ignore', log, log], detached: true, windowsHide: true,
    });
    await once(child, 'spawn');
    child.once('exit', (exitCode) => {
      writeFileSync(join(folder, 'completion.json'), JSON.stringify({ exitCode }));
    });
    child.unref();
  } finally {
    closeSync(log);
  }
  return Response.json({ data: { value: { launchStatus: 'started', platformRunId: id, runDirectory: folder } } });
}

export function GET(request) {
  const host = request.headers.get('host') ?? '';
  const home = process.env.RSI_WEEK4_BENCHMARK_HOME;
  const id = new URL(request.url).searchParams.get('id');
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
      || process.env.RSI_WEEK4_LOCAL_RUN !== '1'
      || !home || !/^[a-f\d-]{36}$/.test(id ?? '')) {
    return new Response(null, { status: 404 });
  }
  const folder = join(home, 'output', 'qwen_rsi_flow', 'platform', id);
  const marker = join(folder, 'completion.json');
  const results = join(folder, 'results.json');
  const completion = existsSync(marker) ? JSON.parse(readFileSync(marker, 'utf8')) : null;
  return Response.json({
    completion,
    results: completion && existsSync(results) ? JSON.parse(readFileSync(results, 'utf8')) : [],
  });
}

export async function POST(request) {
  const host = request.headers.get('host') ?? '';
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
      || request.headers.get('origin') !== 'http://' + host) {
    return new Response(null, { status: 403 });
  }
  const structure = await request.text();
  if (structure.length > 150000) return new Response(null, { status: 413 });
  let mode;
  try {
    mode = JSON.parse(structure).mode;
  } catch {
    return Response.json({ error: '无效的画布请求' }, { status: 400 });
  }
  if (mode === 'review') return review(structure);
  const token = process.env.RSI_WEEK4_TOKEN;
  if (!token && process.env.RSI_WEEK4_LOCAL_RUN === '1' && mode === 'fresh') {
    return localRun(structure);
  }
  if (!token) {
    return Response.json({ error: '此启动方式只启用了归档回放。实跑请使用 -Live 或启动 Spring Boot。' }, { status: 503 });
  }
  const backend = process.env.RSI_FLOW_BACKEND_URL ?? 'http://127.0.0.1:39910';
  const result = await fetch(backend + '/api/engine/flow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ flowId: 'RSI_WEEK4_CANVAS', params: { structure, token } }),
  });
  return new Response(await result.text(), {
    status: result.status, headers: { 'Content-Type': 'application/json' },
  });
}
