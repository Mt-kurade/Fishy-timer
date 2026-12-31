// Cloudflare Worker. All secrets are deployment bindings, never browser settings.
const encoder=new TextEncoder();
const tokenURL='https://oauth2.googleapis.com/token';
const scope='https://www.googleapis.com/auth/calendar.events';

export default {
  async fetch(request,env){
    const origin=request.headers.get('Origin');
    if(!origin||origin!==env.APP_ORIGIN)return new Response(null,{status:403});
    const headers={
      'Access-Control-Allow-Origin':origin,'Vary':'Origin','Cache-Control':'no-store',
      'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type, X-Fishyy'
    };
    const reply=(status,data={})=>Response.json(data,{status,headers});
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method!=='POST'||request.headers.get('X-Fishyy')!=='calendar'||
       request.headers.get('Content-Type')!=='application/json')return reply(403);
    try{
      const {code,ticket,clientId,disconnect}=await request.json();
      if(!env.CLIENT_ID||!env.CLIENT_SECRET||clientId!==env.CLIENT_ID)return reply(400);
      const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(env.SESSION_KEY),c=>c.charCodeAt(0)),
        'AES-GCM',false,['encrypt','decrypt']);
      const additionalData=encoder.encode(JSON.stringify([origin,clientId]));
      let grant;
      if(ticket){
        let refresh_token;
        try{
          const bytes=Uint8Array.from(atob(ticket),c=>c.charCodeAt(0));
          const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData},key,bytes.slice(12));
          refresh_token=new TextDecoder().decode(plain);
        }catch{return reply(401);}
        if(disconnect){
          const revoked=await fetch('https://oauth2.googleapis.com/revoke',{
            method:'POST',body:new URLSearchParams({token:refresh_token})
          });
          return reply(revoked.ok?200:502);
        }
        grant={grant_type:'refresh_token',refresh_token};
      }else if(typeof code==='string'&&code){
        grant={grant_type:'authorization_code',code,redirect_uri:origin};
      }else return reply(400);
      const response=await fetch(tokenURL,{method:'POST',body:new URLSearchParams({
        ...grant,client_id:clientId,client_secret:env.CLIENT_SECRET
      })});
      const result=await response.json();
      if(!response.ok)return reply(result.error==='invalid_grant'?401:502);
      if(!result.access_token||!result.expires_in||!result.scope?.split(' ').includes(scope))return reply(401);
      const {access_token,expires_in,refresh_token}=result;
      let next=ticket;
      if(refresh_token){
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},key,encoder.encode(refresh_token));
        next=btoa(String.fromCharCode(...iv,...new Uint8Array(encrypted)));
      }
      return reply(200,{access_token,expires_in,ticket:next});
    }catch{return reply(502);}
  }
};
