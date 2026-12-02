import base64,collections,http.client,json,time
import preview_server as site
ALLOWED_ORIGIN='https://twistedtolerancelabs.github.io'
def reply(status,data):
 return {'statusCode':status,'headers':{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'},'body':json.dumps(data)}
def handler(event,context):
 req=event.get('requestContext',{}).get('http',{});headers={k.lower():v for k,v in event.get('headers',{}).items()}
 path=event.get('rawPath','')
 if path not in ('/api/audit-url','/api/teardown'):return reply(404,{'error':'Not found.'})
 if req.get('method')!='POST':return reply(405,{'error':'Use POST.'})
 if headers.get('origin') not in (None,ALLOWED_ORIGIN):return reply(403,{'error':'Use the form on the Palace website.'})
 if not headers.get('content-type','').startswith('application/json'):return reply(415,{'error':'JSON request required.'})
 try:
  raw=event.get('body') or ''
  raw=base64.b64decode(raw) if event.get('isBase64Encoded') else raw.encode()
  if not 0<len(raw)<=5000:return reply(413,{'error':'Request too large.'})
  data=json.loads(raw)
  if not isinstance(data,dict):raise ValueError('Invalid request.')
  with site.RATE_LOCK:
   bucket=site.RATES[req.get('sourceIp','unknown')];now=time.monotonic()
   while bucket and now-bucket[0]>60:bucket.popleft()
   if len(bucket)>=15:return reply(429,{'error':'Please wait a moment before checking again.'})
   bucket.append(now)
  if path=='/api/teardown':return reply(201,site.submit_teardown(data))
  if not site.PROBES.acquire(blocking=False):return reply(429,{'error':'Checks are busy. Please try again shortly.'})
  try:
   html,url,status=site.fetch_page(data.get('url',''));return reply(200,site.analyze_page(html,url,status))
  finally:site.PROBES.release()
 except (ValueError,UnicodeError) as error:return reply(400,{'error':str(error)})
 except (OSError,http.client.HTTPException,TimeoutError):
  if path=='/api/teardown':return reply(502,{'error':'The inquiry service could not be reached. Your request has not been confirmed.'})
  return reply(200,{'score':None,'passed':0,'total':8,'note':'The website could not be checked automatically. Request a personal teardown for a real assessment.','findings':[]})
