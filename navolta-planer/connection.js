const temporaryStatuses = new Set([408, 429, 500, 502, 503, 504]);
let retryUntil = 0;
let lastStatus = 503;
export const wait = ms => new Promise(resolve => setTimeout(resolve,ms));

function unavailable() {
  return Object.assign(new Error('Microsoft Planner ist vorübergehend nicht erreichbar.'),{
    temporary:true,status:lastStatus,retryAt:retryUntil
  });
}

function retryAfter(headers) {
  const value=headers?.get('Retry-After');
  if(!value) return 0;
  return /^\d+$/.test(value)?Number(value)*1000:Math.max(0,Date.parse(value)-Date.now())||0;
}

export async function fetchPlanner(url,options={}) {
  const read=(options.method||'GET')==='GET';
  for(let attempt=0; ;attempt++) {
    if(retryUntil>Date.now()) throw unavailable();
    let response;
    try {
      response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000),...options});
    } catch(error) {
      if(!(error instanceof TypeError)&&error.name!=='TimeoutError') throw error;
    }
    if(response&&!temporaryStatuses.has(response.status)) return response;
    lastStatus=response?.status??503;
    const delay=Math.max(1200*2**attempt,retryAfter(response?.headers));
    retryUntil=Math.max(retryUntil,Date.now()+delay);
    // Planner writes can have taken effect even if the response was lost.
    if(!read||attempt>=2||delay>8000) throw unavailable();
    await wait(Math.max(0,retryUntil-Date.now())+25);
  }
}
