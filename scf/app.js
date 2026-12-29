const http = require('http')
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

const root = path.join(__dirname, 'public')
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
}
const compressible = /^(text\/|application\/(json|xml|manifest\+json)|image\/svg\+xml)/
const gzipCache = new Map()

function send(res, status, headers, body) {
  res.writeHead(status, headers)
  res.end(body)
}

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, { Allow: 'GET, HEAD' })
    return
  }
  let pathname
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    send(res, 400, {})
    return
  }
  const relative = pathname === '/' ? '/index.html' : pathname
  const file = path.resolve(root, '.' + relative)
  if (file !== root && !file.startsWith(root + path.sep)) {
    send(res, 403, {})
    return
  }
  fs.readFile(file, (error, data) => {
    if (error) {
      send(res, 404, { 'Content-Type': 'text/plain; charset=utf-8' }, 'Not Found')
      return
    }
    const ext = path.extname(file).toLowerCase()
    const type = types[ext] || 'application/octet-stream'
    const headers = {
      'Content-Type': type,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cache-Control': relative.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=0, must-revalidate'
    }
    let body = data
    if (compressible.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
      const stat = fs.statSync(file)
      const key = file + ':' + stat.mtimeMs
      let gz = gzipCache.get(key)
      if (!gz) {
        gz = zlib.gzipSync(data, { level: 9 })
        gzipCache.set(key, gz)
      }
      body = gz
      headers['Content-Encoding'] = 'gzip'
      headers['Vary'] = 'Accept-Encoding'
    }
    headers['Content-Length'] = body.length
    send(res, 200, headers, req.method === 'HEAD' ? undefined : body)
  })
}).listen(9000, '0.0.0.0')
