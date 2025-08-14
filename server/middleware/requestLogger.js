const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl || req.url;
  const userAgent = req.get('User-Agent') || 'Unknown';
  const ip = req.ip || req.connection.remoteAddress || 'Unknown';
  
  console.log(`[${timestamp}] REQUEST_LOGGER: ${method} ${url}`);
  console.log(`[${timestamp}] REQUEST_LOGGER: IP: ${ip}`);
  console.log(`[${timestamp}] REQUEST_LOGGER: User-Agent: ${userAgent}`);
  
  if (req.user) {
    console.log(`[${timestamp}] REQUEST_LOGGER: User: ${req.user.email} (${req.user.role})`);
    console.log(`[${timestamp}] REQUEST_LOGGER: User ID: ${req.user._id}`);
  } else {
    console.log(`[${timestamp}] REQUEST_LOGGER: User: Not authenticated`);
  }
  
  if (Object.keys(req.query).length > 0) {
    console.log(`[${timestamp}] REQUEST_LOGGER: Query params:`, req.query);
  }
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log(`[${timestamp}] REQUEST_LOGGER: Body keys:`, Object.keys(req.body));
  }
  
  if (req.files && req.files.length > 0) {
    console.log(`[${timestamp}] REQUEST_LOGGER: Files count:`, req.files.length);
  }
  
  // Log response when it finishes
  const originalSend = res.send;
  res.send = function(data) {
    console.log(`[${timestamp}] REQUEST_LOGGER: Response status: ${res.statusCode}`);
    console.log(`[${timestamp}] REQUEST_LOGGER: Response completed for ${method} ${url}`);
    
    if (res.statusCode >= 400) {
      console.error(`[${timestamp}] REQUEST_LOGGER: Error response:`, data);
    }
    
    return originalSend.call(this, data);
  };
  
  next();
};

module.exports = requestLogger;