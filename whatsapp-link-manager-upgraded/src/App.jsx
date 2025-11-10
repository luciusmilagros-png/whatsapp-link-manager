import React, { useState, useEffect } from "react";
import { auth, provider, signInWithPopup, signOut, db, collection, addDoc, getDocs, query, orderBy } from './firebase';

function encodeMessage(msg) {
  return encodeURIComponent(msg).replace(/%23/g, '%23');
}
function makeWaLink(number, msg) {
  const num = String(number).replace(/[^0-9]/g, '');
  return `https://wa.me/${num}?text=${encodeMessage(msg)}`;
}

export default function App(){
  const [phone, setPhone] = useState(import.meta.env.VITE_DEFAULT_PHONE || '14433339942');
  const [user, setUser] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [title, setTitle] = useState('Facebook - Join Community');
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState('Hello, I want to join your stock investment community! #FBsource');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(u => {
      setUser(u);
      if (u) loadUserTemplates(u.uid);
      else setTemplates([]);
    });
    return unsubscribe;
  }, []);

  async function loadUserTemplates(uid){
    try {
      const q = query(collection(db, 'users', uid, 'templates'), orderBy('created', 'desc'));
      const snap = await getDocs(q);
      const arr = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setTemplates(arr);
    } catch(e){
      console.error(e);
    }
  }

  async function handleLogin(){
    try {
      await signInWithPopup(auth, provider);
    } catch(e){
      alert(e.message);
    }
  }
  async function handleLogout(){
    await signOut(auth);
  }

  async function addTemplate(){
    if(!user){ alert('Please sign in first'); return; }
    const doc = {
      name: title || 'Untitled',
      language: 'EN',
      message,
      created: new Date().toISOString()
    };
    setLoading(true);
    try {
      await addDoc(collection(db, 'users', user.uid, 'templates'), doc);
      await loadUserTemplates(user.uid);
      setLoading(false);
    } catch(e){
      setLoading(false);
      alert(e.message);
    }
  }

  async function shortenLink(long_url){
    try {
      const resp = await fetch('/api/shorten', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ long_url })
      });
      const data = await resp.json();
      if(!resp.ok) throw new Error(data.error || 'Shorten failed');
      return data.link;
    } catch(e){
      alert('Shorten error: ' + e.message);
      return null;
    }
  }

  return (
    <div style={{fontFamily:'Inter, system-ui, Arial', padding:24, background:'#f8fafc', minHeight:'100vh'}}>
      <div style={{maxWidth:1000, margin:'0 auto'}}>
        <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20}}>
          <div>
            <h1 style={{fontSize:22, margin:0}}>WhatsApp Link Manager (Upgraded)</h1>
            <p style={{color:'#6b7280', marginTop:6}}>Login to save templates to your account and generate short links.</p>
          </div>
          <div style={{textAlign:'right'}}>
            {user ? (
              <div>
                <div style={{fontSize:13}}>{user.displayName}</div>
                <div style={{fontSize:12, color:'#6b7280'}}>{user.email}</div>
                <button onClick={handleLogout} style={{marginTop:8, padding:'6px 10px'}}>Sign out</button>
              </div>
            ) : (
              <div>
                <button onClick={handleLogin} style={{padding:'8px 12px', background:'#2563eb', color:'#fff', borderRadius:6}}>Sign in with Google</button>
              </div>
            )}
          </div>
        </header>

        <section style={{background:'#fff', padding:16, borderRadius:8, marginBottom:16}}>
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12}}>
            <div>
              <label style={{fontSize:13, color:'#374151'}}>Phone (international)</label>
              <input value={phone} onChange={e=>setPhone(e.target.value)} style={{marginTop:8, width:'100%', padding:8, borderRadius:6, border:'1px solid #e5e7eb'}} />
              <div style={{fontSize:12, color:'#6b7280', marginTop:6}}>Example: 14433339942 (no +, no spaces)</div>
            </div>
            <div>
              <label style={{fontSize:13, color:'#374151'}}>Template Title</label>
              <input value={title} onChange={e=>setTitle(e.target.value)} style={{marginTop:8, width:'100%', padding:8, borderRadius:6, border:'1px solid #e5e7eb'}} />
              <div style={{marginTop:8}}>
                <button onClick={addTemplate} style={{padding:'8px 12px', background:'#16a34a', color:'#fff', borderRadius:6}} disabled={loading}>Save Template</button>
              </div>
            </div>
            <div>
              <label style={{fontSize:13, color:'#374151'}}>Message</label>
              <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={3} style={{marginTop:8, width:'100%', padding:8, borderRadius:6, border:'1px solid #e5e7eb'}} />
              <div style={{fontSize:12, color:'#6b7280', marginTop:6}}>Default message will be URL-encoded for wa.me</div>
            </div>
          </div>
        </section>

        <div style={{display:'grid', gridTemplateColumns:'280px 1fr', gap:16}}>
          <aside style={{background:'#fff', padding:12, borderRadius:8}}>
            <h3 style={{marginTop:0}}>Your Templates</h3>
            <div>
              {templates.length===0 && <div style={{color:'#6b7280'}}>No templates saved yet.</div>}
              {templates.map(t=>(
                <div key={t.id} style={{padding:8, borderRadius:6, marginBottom:8, border:'1px solid #e5e7eb'}}>
                  <div style={{fontWeight:600}}>{t.name}</div>
                  <div style={{fontSize:12, color:'#6b7280'}}>{t.message}</div>
                  <div style={{marginTop:8, display:'flex', gap:8}}>
                    <a href={makeWaLink(phone, t.message)} target="_blank" rel="noreferrer" style={{padding:'6px 8px', border:'1px solid #e5e7eb', borderRadius:6}}>Open</a>
                    <button onClick={async ()=>{ const long = makeWaLink(phone, t.message); const s = await shortenLink(long); if(s) navigator.clipboard.writeText(s); }} style={{padding:'6px 8px', borderRadius:6}}>Generate Short Link</button>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <main style={{background:'#fff', padding:16, borderRadius:8}}>
            <h3>Preview</h3>
            <div style={{marginTop:12}}>
              <div style={{fontSize:13, color:'#6b7280'}}>Live link:</div>
              <div style={{marginTop:8}}><a href={makeWaLink(phone, message)} target="_blank" rel="noreferrer">{makeWaLink(phone, message)}</a></div>
              <div style={{marginTop:12}}><button onClick={()=>navigator.clipboard.writeText(makeWaLink(phone, message))} style={{padding:'8px 12px', borderRadius:6}}>Copy Link</button></div>
            </div>

            <div style={{marginTop:20, fontSize:13, color:'#6b7280'}}>
              Notes: Shorten links require BITLY_TOKEN to be set in serverless environment. Firebase config requires VITE_ environment variables.
            </div>
          </main>
        </div>

        <footer style={{marginTop:20, textAlign:'center', color:'#9ca3af'}}>QuantMind Analytics · WhatsApp Link Manager</footer>
      </div>
    </div>
  );
}
