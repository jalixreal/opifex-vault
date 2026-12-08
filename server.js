const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 4810;
const VAULT_FILE = path.join(__dirname, "data", "vault.opx");
fs.mkdirSync(path.dirname(VAULT_FILE), { recursive: true });

let unlockedKey = null;
let unlockedSalt = null;
let vaultItems = [];

function deriveKey(pass, salt) {
  return crypto.scryptSync(pass, salt, 32);
}

function saveVault() {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", unlockedKey, iv);
  const plain = Buffer.from(JSON.stringify(vaultItems), "utf8");
  const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  fs.writeFileSync(VAULT_FILE, JSON.stringify({
    v: 1,
    salt: unlockedSalt.toString("hex"),
    iv: iv.toString("hex"),
    tag: tag.toString("hex"),
    data: enc.toString("hex"),
  }));
}

function unlockVault(password) {
  if (!fs.existsSync(VAULT_FILE)) {
    unlockedSalt = crypto.randomBytes(16);
    unlockedKey = deriveKey(password, unlockedSalt);
    vaultItems = [];
    saveVault();
    return true;
  }
  const raw = JSON.parse(fs.readFileSync(VAULT_FILE, "utf8"));
  const salt = Buffer.from(raw.salt, "hex");
  const key = deriveKey(password, salt);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(raw.iv, "hex"));
  decipher.setAuthTag(Buffer.from(raw.tag, "hex"));
  const dec = Buffer.concat([decipher.update(Buffer.from(raw.data, "hex")), decipher.final()]);
  unlockedSalt = salt;
  unlockedKey = key;
  vaultItems = JSON.parse(dec.toString("utf8"));
  return true;
}

const HTML = `<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"/><title>OPİFEX VAULT</title><style>
*{box-sizing:border-box}body{margin:0;background:#08080d;color:#ececf1;font:13px/1.5 Inter,'Segoe UI',system-ui,sans-serif}
.top{height:46px;display:flex;align-items:center;justify-content:space-between;padding:0 18px;background:#101016;border-bottom:1px solid #23232f}
.brand{display:flex;align-items:center;gap:8px;font-weight:600}.wrap{max-width:1040px;margin:24px auto;padding:0 18px}
.card{background:#101016;border:1px solid #23232f;border-radius:10px;padding:16px;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:14px}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mono{font-family:'JetBrains Mono',Consolas,monospace}
.muted{color:#9898a6;font-size:12px}.btn{height:34px;padding:0 14px;border-radius:6px;border:1px solid #23232f;background:#16161e;color:#ececf1;cursor:pointer;font:inherit}
.btn.p{background:#7c6cff;border-color:#7c6cff;color:#fff;font-weight:500}.btn.d{border-color:#ff6b81;color:#ff6b81}
.in{background:#16161e;border:1px solid #23232f;color:#ececf1;border-radius:6px;padding:7px 10px;font:inherit;outline:none}
.in:focus{border-color:#7c6cff}.badge{display:inline-block;padding:2px 8px;border-radius:99px;font-size:11px;background:rgba(124,108,255,.15);color:#b9adff}
.badge.ok{background:rgba(61,220,151,.15);color:#3ddc97}.badge.err{background:rgba(255,107,129,.15);color:#ff6b81}
.item{display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#16161e;border:1px solid #23232f;border-radius:8px;margin-bottom:8px}
</style></head><body>
<div class="top"><div class="brand"><svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 2l8.66 5v10L12 22l-8.66-5V7L12 2z" fill="rgba(124,108,255,0.2)" stroke="#7c6cff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.5" fill="#7c6cff"/></svg><span>OPİFEX VAULT</span><span class="badge">AES-256-GCM</span></div><button class="btn d" onclick="lock()">Kasayı Kilitle</button></div>
<div class="wrap" id="app"></div>
<script>
async function api(u,b){const r=await fetch(u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{});const d=await r.json();if(!r.ok)throw new Error(d.error||'Hata');return d;}
async function render(){
  const st=await api('/api/status');
  if(!st.unlocked){
    app.innerHTML='<div class="card" style="max-width:420px;margin:60px auto"><h3>Kasayı Aç / Oluştur</h3><p class="muted">Master parolanız yerel AES-256-GCM anahtarı türetir.</p><div class="row"><input id="pw" type="password" class="in" placeholder="Master Parola" style="flex:1" onkeydown="if(event.key===\'Enter\')unlock()"/><button class="btn p" onclick="unlock()">Aç</button></div></div>';
    return;
  }
  app.innerHTML='<div class="card"><div class="row"><input id="t" class="in" placeholder="Başlık (ör. GitHub)"/><input id="u" class="in" placeholder="Kullanıcı / E-posta"/><input id="p" class="in mono" placeholder="Parola" style="flex:1"/><button class="btn" onclick="genPw()">Üret</button><button class="btn p" onclick="add()">Kaydet</button></div></div>'+
  st.items.map(i=>'<div class="item"><div><strong>'+i.title+'</strong> <span class="muted">'+i.user+'</span><div class="mono muted">'+i.pass+'</div></div><button class="btn d" onclick="del(\''+i.id+'\')">Sil</button></div>').join('');
}
window.unlock=async()=>{try{await api('/api/unlock',{password:pw.value});render();}catch(e){alert('Yanlış parola!');}};
window.lock=async()=>{await api('/api/lock',{});render();};
window.genPw=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';let s='';const a=new Uint32Array(20);crypto.getRandomValues(a);for(const n of a)s+=c[n%c.length];p.value=s;};
window.add=async()=>{await api('/api/items',{title:t.value,user:u.value,pass:p.value});render();};
window.del=async(id)=>{await api('/api/delete',{id});render();};
render();
</script></body></html>`;

const server = http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const json = (st, d) => { res.writeHead(st, { "Content-Type": "application/json" }); res.end(JSON.stringify(d)); };
    try {
      const b = body ? JSON.parse(body) : {};
      if (req.url === "/") { res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); return res.end(HTML); }
      if (req.url === "/api/status") return json(200, { unlocked: Boolean(unlockedKey), items: unlockedKey ? vaultItems : [] });
      if (req.url === "/api/unlock") { unlockVault(String(b.password || "")); return json(200, { ok: true }); }
      if (req.url === "/api/lock") { unlockedKey = null; vaultItems = []; return json(200, { ok: true }); }
      if (!unlockedKey) return json(401, { error: "Kasa kilitli" });
      if (req.url === "/api/items") { vaultItems.unshift({ id: String(Date.now()), title: b.title || "Kayıt", user: b.user || "", pass: b.pass || "" }); saveVault(); return json(200, { ok: true }); }
      if (req.url === "/api/delete") { vaultItems = vaultItems.filter((x) => x.id !== b.id); saveVault(); return json(200, { ok: true }); }
      res.writeHead(404); res.end("404");
    } catch (e) { json(400, { error: e.message }); }
  });
});
server.listen(PORT, "127.0.0.1", () => console.log("OPİFEX VAULT -> http://127.0.0.1:" + PORT));
