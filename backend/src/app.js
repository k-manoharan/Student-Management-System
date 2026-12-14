const express = require('express');
const cors = require('cors');
const { checkConnection } = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const auditRoutes = require('./routes/auditRoutes');
const searchRoutes = require('./routes/searchRoutes');
const importExportRoutes = require('./routes/importExportRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.get('/', async (req, res) => {
  let dbConnected = false;
  try {
    await checkConnection();
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  res.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>CampusEnroll API — Backend Server</title>
    <style>
      :root {
        --bg: #F4F3EF;
        --surface: #FFFFFF;
        --dark: #20232B;
        --text: #202124;
        --muted: #777873;
        --accent: #7772D8;
        --success: #43866B;
        --danger: #C96565;
        --border: #E5E4DE;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: 'Open Sans', Tahoma, system-ui, sans-serif;
        background: var(--bg);
        color: var(--text);
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .container {
        width: 100%;
        max-width: 720px;
        display: grid;
        gap: 16px;
      }
      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 24px;
      }
      .card-dark {
        background: var(--dark);
        color: #F7F7F5;
        border-color: rgba(255, 255, 255, 0.1);
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
      }
      .logo {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: var(--accent);
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 18px;
      }
      h1 { margin: 0; font-size: 22px; }
      p { margin: 6px 0 0; color: #A1A4AE; font-size: 14px; }
      .status-row {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
        margin-top: 18px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        background: rgba(255, 255, 255, 0.08);
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }
      .dot-ok { background: var(--success); }
      .dot-err { background: var(--danger); }
      .endpoints {
        display: grid;
        gap: 10px;
        margin-top: 12px;
      }
      .ep {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: 10px;
        font-size: 13px;
      }
      .method {
        font-weight: 700;
        color: var(--accent);
        margin-right: 10px;
      }
      .btn {
        display: inline-block;
        margin-top: 16px;
        padding: 10px 16px;
        background: var(--accent);
        color: #fff;
        text-decoration: none;
        border-radius: 10px;
        font-size: 13px;
        font-weight: 600;
      }
    </style>
  </head>
  <body>
    <main class="container">
      <section class="card card-dark">
        <div class="brand">
          <div class="logo">C</div>
          <div>
            <h1>CampusEnroll REST API</h1>
            <p>Student Management System · Backend Server</p>
          </div>
        </div>
        <div class="status-row">
          <span class="badge"><span class="dot dot-ok"></span>API Online</span>
          <span class="badge">
            <span class="dot ${dbConnected ? 'dot-ok' : 'dot-err'}"></span>
            MySQL ${dbConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
        <a class="btn" href="${clientUrl}">Open CampusEnroll Frontend</a>
      </section>

      <section class="card">
        <strong style="font-size:15px;">Available Endpoints</strong>
        <div class="endpoints">
          <div class="ep"><span><span class="method">GET</span>/api/health</span><span style="color:var(--muted)">Health &amp; DB check</span></div>
          <div class="ep"><span><span class="method">GET</span>/api/students</span><span style="color:var(--muted)">List &amp; filter students</span></div>
          <div class="ep"><span><span class="method">GET</span>/api/students/search?q=</span><span style="color:var(--muted)">Search students</span></div>
          <div class="ep"><span><span class="method">GET</span>/api/students/:id</span><span style="color:var(--muted)">Get student by ID</span></div>
          <div class="ep"><span><span class="method">POST</span>/api/students</span><span style="color:var(--muted)">Register student</span></div>
          <div class="ep"><span><span class="method">PUT</span>/api/students/:id</span><span style="color:var(--muted)">Update student</span></div>
          <div class="ep"><span><span class="method">DELETE</span>/api/students/:id</span><span style="color:var(--muted)">Delete student</span></div>
        </div>
      </section>
    </main>
  </body>
</html>`);
});

app.get('/api/health', async (req, res) => {
  try {
    await checkConnection();
    res.status(200).json({ success: true, status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(500).json({ success: false, status: 'error', database: 'disconnected' });
  }
});

app.use('/api/analytics', analyticsRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/students', importExportRoutes);
app.use('/api/students', studentRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

app.use(errorHandler);

module.exports = app;
