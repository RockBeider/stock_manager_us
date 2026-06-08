import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import https from 'https'

function yahooFinanceProxy() {
  let cachedCookie = null;
  let cachedCrumb = null;
  let crumbExpires = 0;

  const agent = new https.Agent({
    rejectUnauthorized: false
  });

  const getCrumb = async () => {
    if (cachedCrumb && Date.now() < crumbExpires) {
      return { cookie: cachedCookie, crumb: cachedCrumb };
    }

    try {
      // 1. Get Cookie from fc.yahoo.com
      const cookieRes = await new Promise((resolve, reject) => {
        https.get('https://fc.yahoo.com', { agent }, (res) => {
          resolve(res);
        }).on('error', reject);
      });
      
      const setCookie = cookieRes.headers['set-cookie'];
      if (setCookie) {
        cachedCookie = setCookie.map(c => c.split(';')[0]).join('; ');
      }

      // 2. Get Crumb
      const crumbStr = await new Promise((resolve, reject) => {
        https.get('https://query1.finance.yahoo.com/v1/test/getcrumb', {
          headers: {
            'Cookie': cachedCookie || '',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
          },
          agent
        }, (res) => {
          let data = '';
          res.on('data', chunk => data += chunk);
          res.on('end', () => resolve(data));
        }).on('error', reject);
      });

      cachedCrumb = crumbStr;
      crumbExpires = Date.now() + 25 * 60 * 1000; // 25 minutes TTL
      console.log('Yahoo Crumb fetched successfully.');

      return { cookie: cachedCookie, crumb: cachedCrumb };
    } catch (error) {
      console.error('Failed to get Yahoo crumb:', error);
      return { cookie: null, crumb: null };
    }
  };

  return {
    name: 'yahoo-finance-proxy',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url.startsWith('/api/yahoo/')) {
          const { cookie, crumb } = await getCrumb();
          
          // Original URL: /api/yahoo/v7/finance/quote?symbols=AAPL
          const targetPathAndQuery = req.url.replace('/api/yahoo/', '/');
          const targetUrl = new URL(targetPathAndQuery, 'https://query2.finance.yahoo.com');
          
          if (crumb) {
            targetUrl.searchParams.set('crumb', crumb);
          }

          const options = {
            hostname: targetUrl.hostname,
            port: 443,
            path: targetUrl.pathname + targetUrl.search,
            method: req.method,
            headers: {
              ...req.headers,
              host: targetUrl.hostname,
              'Cookie': cookie || '',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
            },
            agent
          };
          
          // Remove origin/referer to avoid CORS issues on Yahoo's side
          delete options.headers.origin;
          delete options.headers.referer;

          const proxyReq = https.request(options, (proxyRes) => {
            // Set CORS headers for our local client
            res.setHeader('Access-Control-Allow-Origin', '*');
            res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
            res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
            
            res.writeHead(proxyRes.statusCode, proxyRes.headers);
            proxyRes.pipe(res, { end: true });
          });

          req.pipe(proxyReq, { end: true });
          proxyReq.on('error', (err) => {
            res.statusCode = 500;
            res.end(err.message);
          });
          
          return; // Stop here
        }
        next();
      });
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), yahooFinanceProxy()],
})
