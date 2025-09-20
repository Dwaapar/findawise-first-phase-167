// Vercel serverless function to proxy API calls to Railway backend
export default async function handler(req, res) {
  const backendUrl = process.env.RAILWAY_BACKEND_URL;
  
  if (!backendUrl) {
    return res.status(500).json({ error: 'Backend URL not configured' });
  }

  const { method, body } = req;
  const path = req.query.path || '';
  const origin = req.headers.origin;
  
  // Build query string from remaining query parameters
  const queryParams = { ...req.query };
  delete queryParams.path; // Remove the path parameter
  const queryString = new URLSearchParams(queryParams).toString();
  const fullPath = queryString ? `${path}?${queryString}` : path;
  
  // CORS origin allowlist (unified with backend)
  const allowedOrigins = [
    process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
    process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
    process.env.FRONTEND_URL,
  ];
  
  // Add ALLOWED_ORIGINS if specified (comma-separated)
  if (process.env.ALLOWED_ORIGINS) {
    allowedOrigins.push(...process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()));
  }
  
  const filteredOrigins = allowedOrigins.filter(Boolean);
  
  // Check if origin is allowed
  const isOriginAllowed = !origin || filteredOrigins.includes(origin);
  
  // Set CORS headers
  if (isOriginAllowed && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (!isOriginAllowed && origin) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  
  try {
    // Build safe headers (only essential ones)
    const safeHeaders = {
      'content-type': req.headers['content-type'],
      'authorization': req.headers['authorization'],
      'cookie': req.headers['cookie'],
      'user-agent': req.headers['user-agent'],
      'x-forwarded-for': req.headers['x-forwarded-for'],
      'x-real-ip': req.headers['x-real-ip'],
    };
    
    // Remove undefined headers
    Object.keys(safeHeaders).forEach(key => {
      if (safeHeaders[key] === undefined) {
        delete safeHeaders[key];
      }
    });

    const response = await fetch(`${backendUrl}/api/${fullPath}`, {
      method,
      headers: safeHeaders,
      body: method !== 'GET' && method !== 'HEAD' ? JSON.stringify(body) : undefined,
    });

    // Forward Set-Cookie headers for auth/session flows
    const setCookieHeaders = response.headers.get('set-cookie');
    if (setCookieHeaders) {
      res.setHeader('set-cookie', setCookieHeaders);
    }

    const data = await response.text();
    
    res.status(response.status);
    
    if (response.headers.get('content-type')?.includes('application/json')) {
      res.json(JSON.parse(data));
    } else {
      res.send(data);
    }
  } catch (error) {
    console.error('Proxy error:', error);
    res.status(500).json({ error: 'Proxy request failed' });
  }
}