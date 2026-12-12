<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Ellis</title>
<meta name="theme-color" content="#6a11cb">
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:Arial}
body{background:linear-gradient(135deg,#6a11cb,#2575fc);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:15px}
.container{display:flex;width:850px;max-width:95%;background:white;border-radius:20px;overflow:hidden}
.left{width:45%;background:linear-gradient(180deg,#6a11cb,#2575fc);color:white;padding:40px}
.logo{font-weight:bold;font-size:22px}.logo span{color:#ffd700}
.left h1{font-size:32px;margin:50px 0 15px}.left p{opacity:.9}
.right{width:55%;padding:35px}
.tabs{display:flex;gap:20px;margin-bottom:25px}
.tabs button{border:none;background:none;font-weight:bold;font-size:16px;cursor:pointer;color:#999;padding-bottom:5px}
.tabs button.active{color:#6a11cb;border-bottom:3px solid #6a11cb}
label{display:block;margin:12px 0 5px;font-size:13px;font-weight:bold}
input[type=email],input[type=password],input[type=text]{width:100%;padding:12px;border:1px solid #ddd;border-radius:10px;outline:none}
.main-btn{width:100%;padding:14px;border:none;border-radius:10px;background:linear-gradient(90deg,#6a11cb,#2575fc);color:white;font-weight:bold;cursor:pointer;margin-top:15px}
.chat-box{width:450px;max-width:95%;background:white;border-radius:20px;overflow:hidden;display:none}
.chat-header{background:linear-gradient(90deg,#6a11cb,#2575fc);color:white;padding:18px;font-weight:bold}
.online{font-size:12px;color:#00ff88}
.messages{height:400px;overflow-y:auto;padding:15px;display:flex;flex-direction:column;gap:10px}
.msg{padding:12px 15px;border-radius:15px;max-width:80%;font-size:14px}
.msg.bot{background:#eee;align-self:flex-start}
.msg.user{background:#6a11cb;color:white;align-self:flex-end}
.input-area{display:flex;padding:12px;border-top:1px solid #eee}
.input-area input{flex:1;padding:12px;border:1px solid #ddd;border-radius:10px}
.input-area button{margin-left:8px;padding:12px 18px;border:none;border-radius:10px;background:#6a11cb;color:white;font-weight:bold;cursor:pointer}
.input-area button.mic.ecoute{background:#e53935}
@media(max-width:700px){.left{display:none}.right{width:100%}}
</style>
</head>
<body>

<div class="container" id="loginPage">
  <div class="left">
    <div class="logo">💬 <span>Ellis</span></div>
    <h1>Bienvenue sur<br>Ellis</h1>
    <p>Ton assistant personnel. Parle, demande, il te répond avec la voix.</p>
  </div>
  <div class="right">
    <div class="tabs">
      <button id="btnLogin" class="active" onclick="showLogin()">LOGIN</button>
      <button id="btnRegister" onclick="showRegister()">REGISTER</button>
    </div>
    <div id="formLogin">
      <label>Email</label>
      <input type="email" id="loginEmail" placeholder="Ton email">
      <label>Mot de passe</label>
      <input type="password" id="loginPass" placeholder="Ton mot de passe">
      <button class="main-btn" onclick="login()">Se connecter →</button>
    </div>
    <div id="formRegister" style="display:none">
      <label>Nom</label>
      <input type="text" id="regName" placeholder="Ton nom">
      <label>Email</label>
      <input type="email" id="regEmail" placeholder="Ton email">
      <label>Mot de passe</label>
      <input type="password" id="regPass" placeholder="Crée un mot de passe">
      <button class="main-btn" onclick="register()">Créer mon compte →</button>
    </div>
  </div>
</div>

<div class="chat-box" id="chatPage">
  <div class="chat-header">💬 Ellis <span class="online">● En ligne</span>
    <button onclick="logout()" style="float:right;background:white;color:#6a11cb;border:none;padding:5px 10px;border-radius:10px;cursor:pointer">Quitter</button>
  </div>
  <div id="messages" class="messages">
    <div class="msg bot">Bonjour Boss, je suis Ellis. Écris-moi ou appuie sur le micro pour me parler.</div>
  </div>
  <div class="input-area">
    <input type="text" id="userInput" placeholder="Parle à Ellis...">
    <button class="mic" id="micBtn" onclick="toggleMic()">🎤</button>
    <button onclick="sendMessage()">➤</button>
  </div>
</div>

<script>
let historique = [];

function showLogin(){
  document.getElementById('formLogin').style.display='block';
  document.getElementById('formRegister').style.display='none';
  document.getElementById('btnLogin').classList.add('active');
  document.getElementById('btnRegister').classList.remove('active');
}
function showRegister(){
  document.getElementById('formLogin').style.display='none';
  document.getElementById('formRegister').style.display='block';
  document.getElementById('btnRegister').classList.add('active');
  document.getElementById('btnLogin').classList.remove('active');
}
function openChat(){
  document.getElementById('loginPage').style.display='none';
  document.getElementById('chatPage').style.display='block';
}
function login(){
  let email = document.getElementById('loginEmail').value;
  if(email==""){ alert("Mets ton email Boss"); return; }
  localStorage.setItem("ellis_user", email);
  openChat();
}
function register(){
  let name = document.getElementById('regName').value;
  if(name==""){ alert("Mets ton nom Boss"); return; }
  localStorage.setItem("ellis_user", name);
  alert("Bienvenue " + name + " !");
  openChat();
}
function logout(){
  localStorage.removeItem("ellis_user");
  historique = [];
  document.getElementById('chatPage').style.display='none';
  document.getElementById('loginPage').style.display='flex';
}

async function sendMessage(){
  let input = document.getElementById('userInput');
  let text = input.value.trim();
  if(text=="") return;
  addMsg(text, 'user');
  input.value = "";
  historique.push({role:'user', content:text});
  let attente = addMsg('...', 'bot');
  try{
    let r = await fetch('/.netlify/functions/chat', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({messages: historique.slice(-20)})
    });
    let data = await r.json();
    attente.innerText = data.reply;
    historique.push({role:'assistant', content:data.reply});
    parler(data.reply);
  }catch(e){
    attente.innerText = "Je n'arrive pas à me connecter, Boss.";
  }
}
function addMsg(t, qui){
  let d = document.createElement('div');
  d.className = 'msg ' + qui;
  d.innerText = t;
  let box = document.getElementById('messages');
  box.appendChild(d);
  box.scrollTop = 99999;
  return d;
}
function parler(texte){
  speechSynthesis.cancel();
  let voix = new SpeechSynthesisUtterance(texte);
  voix.lang = 'fr-FR';
  speechSynthesis.speak(voix);
}

let reco = null;
let enEcoute = false;
function toggleMic(){
  let SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ alert("Ton navigateur ne gère pas la reconnaissance vocale. Essaie Chrome."); return; }
  let btn = document.getElementById('micBtn');
  if(enEcoute){ reco.stop(); return; }
  reco = new SR();
  reco.lang = 'fr-FR';
  reco.interimResults = false;
  reco.onstart = ()=>{ enEcoute = true; btn.classList.add('ecoute'); };
  reco.onend = ()=>{ enEcoute = false; btn.classList.remove('ecoute'); };
  reco.onresult = (e)=>{
    document.getElementById('userInput').value = e.results[0][0].transcript;
    sendMessage();
  };
  reco.start();
}

document.getElementById('userInput').addEventListener('keypress', e=>{ if(e.key==='Enter') sendMessage(); });
if(localStorage.getItem("ellis_user")) openChat();
</script>
</body>
</html>
