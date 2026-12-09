 "use client";
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, CheckCheck, CircleHelp, Clock3, LayoutDashboard, ListTodo, LogOut, Moon, Plus, Search, Settings2, Sun, Trash2, Zap, X, Languages } from "lucide-react";

type User = { id: string; name: string; email: string; locale: "uz" | "ru"; theme: "dark" | "light" };
type Task = { id: string; title: string; category: string; completed: boolean; dueDate: string | null; createdAt: string };
const copy = {
  uz: { greeting:"Xayrli kun", subtitle:"Bugungi rejalaringizni boshqaring", tasks:"Vazifalar", calendar:"Kalendar", settings:"Sozlamalar", help:"Yordam", total:"Jami vazifalar", completed:"Bajarilgan", progress:"Kunlik natija", today:"Bugungi vazifalar", todaySub:"Kuningizni reja bilan boshqaring.", add:"Yangi vazifa", placeholder:"Yangi vazifa kiriting...", all:"Barchasi", open:"Bajarilmagan", done:"Bajarilgan", coming:"Oldinda", left:"Bugun bajarilishi kerak", empty:"Hozircha vazifalar yo‘q. Birinchisini qo‘shing.", personal:"Shaxsiy", create:"Yaratish", cancel:"Bekor qilish", taskName:"Vazifa nomi", category:"Kategoriya", save:"Saqlash", account:"Hisob", logout:"Chiqish", language:"Til", theme:"Mavzu", dark:"Qorong‘i", light:"Yorug‘", login:"Kirish", register:"Ro‘yxatdan o‘tish", name:"Ism", email:"Email", password:"Parol", welcome:"DAYLINK’ga xush kelibsiz", authDesc:"Kundalik hayotingizni tartibga soling.", noAccount:"Hisobingiz yo‘qmi?", hasAccount:"Hisobingiz bormi?", loading:"Yuklanmoqda...", invalid:"Ma’lumotlarni tekshiring.", due:"Muddat (ixtiyoriy)", todayLabel:"Bugun", footer:"Kuningiz — o‘z nazoratingizda." },
  ru: { greeting:"Добрый день", subtitle:"Управляйте планами на сегодня", tasks:"Задачи", calendar:"Календарь", settings:"Настройки", help:"Помощь", total:"Всего задач", completed:"Выполнено", progress:"Прогресс дня", today:"Задачи на сегодня", todaySub:"Планируйте день с ясной головой.", add:"Новая задача", placeholder:"Введите новую задачу...", all:"Все", open:"Активные", done:"Готово", coming:"Далее", left:"Осталось на сегодня", empty:"Пока задач нет. Добавьте первую.", personal:"Личное", create:"Создать", cancel:"Отмена", taskName:"Название задачи", category:"Категория", save:"Сохранить", account:"Аккаунт", logout:"Выйти", language:"Язык", theme:"Тема", dark:"Тёмная", light:"Светлая", login:"Войти", register:"Регистрация", name:"Имя", email:"Email", password:"Пароль", welcome:"Добро пожаловать в DAYLINK", authDesc:"Организуйте свою повседневную жизнь.", noAccount:"Нет аккаунта?", hasAccount:"Уже есть аккаунт?", loading:"Загрузка...", invalid:"Проверьте введённые данные.", due:"Срок (необязательно)", todayLabel:"Сегодня", footer:"Ваш день — под вашим контролем." }
};
export default function Home() {
  const [user,setUser] = useState<User|null>(null);
  const [tasks,setTasks] = useState<Task[]>([]);
  const [loading,setLoading] = useState(true);
  const [authMode,setAuthMode] = useState<"login"|"register">("register");
  const [auth,setAuth] = useState({name:"",email:"",password:""});
  const [authError,setAuthError] = useState("");
  const [busy,setBusy] = useState(false);
  const [locale,setLocale] = useState<"uz"|"ru">("uz");
  const [theme,setTheme] = useState<"dark"|"light">("dark");
  const [filter,setFilter] = useState<"all"|"open"|"done">("all");
  const [query,setQuery] = useState("");
  const [modal,setModal] = useState(false);
  const [taskTitle,setTaskTitle] = useState("");
  const [category,setCategory] = useState("Personal");
  const [dueDate,setDueDate] = useState("");
  const [page,setPage] = useState<"dashboard"|"tasks"|"calendar"|"settings">("dashboard");
  const [notice,setNotice] = useState("");
  const t = copy[locale];

  async function loadTasks() {
    const response = await fetch("/api/tasks");
    if (response.ok) { const data = await response.json(); setTasks(data.tasks); }
  }
  useEffect(() => {
    fetch("/api/me").then(r=>r.json()).then(async data => {
      if (data.user) {
        const u = data.user as User; setUser(u); setLocale(u.locale); setTheme(u.theme);
        document.documentElement.dataset.theme = u.theme; await loadTasks();
      }
    }).catch(()=>undefined).finally(()=>setLoading(false));
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(()=>undefined);
  }, []);
  useEffect(()=>{ document.documentElement.dataset.theme = theme; },[theme]);

  async function authenticate(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setAuthError("");
    try {
      const response = await fetch(`/api/auth/${authMode}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(auth)});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t.invalid);
      const u = data.user as User; setUser(u); setLocale(u.locale); setTheme(u.theme); document.documentElement.dataset.theme=u.theme; await loadTasks();
    } catch(err) { setAuthError(err instanceof Error ? err.message : t.invalid); }
    finally { setBusy(false); }
  }
  async function updateSettings(next: {locale?: "uz"|"ru";theme?: "dark"|"light"}) {
    const response = await fetch("/api/me",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)});
    if (response.ok) {
      const data=await response.json(); setUser(data.user); if(next.locale)setLocale(next.locale); if(next.theme)setTheme(next.theme);
    }
  }
  async function logout() {
    await fetch("/api/auth/logout",{method:"POST"}); setUser(null); setTasks([]); setAuth({name:"",email:"",password:""});
  }
  async function addTask() {
    if (!taskTitle.trim()) return;
    const response=await fetch("/api/tasks",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:taskTitle,category,dueDate:dueDate||null})});
    const data=await response.json();
    if(response.ok){setTasks(prev=>[data.task,...prev]);setTaskTitle("");setDueDate("");setCategory("Personal");setModal(false);setNotice(locale==="uz"?"Vazifa qo‘shildi":"Задача добавлена");setTimeout(()=>setNotice(""),2200);}
    else setNotice(data.error||"Error");
  }
  async function toggle(task:Task) {
    const response=await fetch(`/api/tasks/${task.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({completed:!task.completed})});
    if(response.ok){const data=await response.json();setTasks(prev=>prev.map(x=>x.id===task.id?data.task:x));}
  }
  async function removeTask(id:string) {
    const response=await fetch(`/api/tasks/${id}`,{method:"DELETE"});
    if(response.ok)setTasks(prev=>prev.filter(x=>x.id!==id));
  }
  const completed=tasks.filter(x=>x.completed).length;
  const percent=tasks.length?Math.round(completed/tasks.length*100):0;
  const visible=useMemo(()=>tasks.filter(x=>(filter==="all"||(filter==="open"?!x.completed:x.completed))&&x.title.toLowerCase().includes(query.toLowerCase())),[tasks,filter,query]);
  const date=new Intl.DateTimeFormat(locale==="uz"?"uz-UZ":"ru-RU",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
  const today=new Date().toLocaleDateString(locale==="uz"?"uz-UZ":"ru-RU",{day:"numeric"});
  if(loading)return <div className="auth-wrap"><div className="muted">{t.loading}</div></div>;
  if(!user)return <div className="auth-wrap"><div className="auth-card">
    <div className="auth-logo"><span className="brand-icon">D</span> DAYLINK <button className="icon-btn" style={{marginLeft:"auto"}} onClick={()=>setLocale(locale==="uz"?"ru":"uz")}><Languages size={17}/></button></div>
    <div className="muted">{t.welcome}</div><h1>{authMode==="register"?t.register:t.login}</h1><div className="muted">{t.authDesc}</div>
    <form className="auth-form" onSubmit={authenticate}>
      {authMode==="register"&&<label>{t.name}<input className="field" required minLength={2} maxLength={50} value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder={t.name}/></label>}
      <label>{t.email}<input className="field" required type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="name@example.com"/></label>
      <label>{t.password}<input className="field" required minLength={8} type="password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="••••••••"/></label>
      {authError&&<div className="error">{authError}</div>}
      <button className="primary" disabled={busy}>{busy?t.loading:authMode==="register"?t.register:t.login}</button>
    </form>
    <div className="auth-switch">{authMode==="register"?t.hasAccount:t.noAccount} <button className="text-btn" onClick={()=>{setAuthMode(authMode==="register"?"login":"register");setAuthError("");}}>{authMode==="register"?t.login:t.register}</button></div>
  </div></div>;

  const taskRows=visible.map(task=><div className="task" key={task.id}>
    <button className={`check ${task.completed?"checked":""}`} onClick={()=>toggle(task)} aria-label="Toggle task">{task.completed&&<Check size={13}/>}</button>
    <div><div className={`task-title ${task.completed?"done":""}`}>{task.title}</div><div className="task-sub">{task.category}{task.dueDate?` · ${new Date(task.dueDate).toLocaleDateString()}`:""}</div></div>
    <div className="task-grow"/><button className="delete" onClick={()=>removeTask(task.id)} aria-label="Delete"><Trash2 size={16}/></button>
  </div>);
  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">D</span><span className="brand-word">DAYLINK</span></div>
      <div className="nav-label">WORKSPACE</div>
      <button className={`nav-item ${page==="dashboard"?"active":""}`} onClick={()=>setPage("dashboard")}><LayoutDashboard size={18}/><span className="nav-text">{locale==="uz"?"Bosh sahifa":"Обзор"}</span></button>
      <button className={`nav-item ${page==="tasks"?"active":""}`} onClick={()=>setPage("tasks")}><ListTodo size={18}/><span className="nav-text">{t.tasks}</span></button>
      <button className={`nav-item ${page==="calendar"?"active":""}`} onClick={()=>setPage("calendar")}><CalendarDays size={18}/><span className="nav-text">{t.calendar}</span></button>
      <div className="nav-label">{locale==="uz"?"BOSHQA":"ДРУГОЕ"}</div>
      <button className={`nav-item ${page==="settings"?"active":""}`} onClick={()=>setPage("settings")}><Settings2 size={18}/><span className="nav-text">{t.settings}</span></button>
      <button className="nav-item" onClick={()=>setNotice(locale==="uz"?"Yordam bo‘limi tez orada":"Раздел помощи скоро появится")}><CircleHelp size={18}/><span className="nav-text">{t.help}</span></button>
      <div className="sidebar-bottom"><div style={{display:"flex",gap:8,alignItems:"center",fontWeight:800,fontSize:12}}><Zap size={16} color="var(--accent)"/> DAYLINK</div><p className="muted">{t.footer}</p><div className="muted">{user.email}</div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">{date} · {t.subtitle}</div><h1>{t.greeting}, {user.name.split(" ")[0]}<span style={{color:"var(--accent)"}}>.</span></h1></div>
        <div className="top-actions"><button className="icon-btn" onClick={()=>setPage("tasks")} aria-label="Search"><Search size={17}/></button><button className="icon-btn" onClick={()=>updateSettings({theme:theme==="dark"?"light":"dark"})} aria-label="Theme">{theme==="dark"?<Sun size={17}/>:<Moon size={17}/>}</button><button className="primary" onClick={()=>setModal(true)}><Plus size={17}/><span>{t.add}</span></button></div>
      </header>
      {page!=="settings"&&<section className="stats">
        <div className="stat"><div className="stat-label">{t.total}<ListTodo size={16}/></div><div className="stat-value">{String(tasks.length).padStart(2,"0")}</div><div className="stat-hint">{locale==="uz"?"Barcha vazifalaringiz":"Все ваши задачи"}</div></div>
        <div className="stat"><div className="stat-label">{t.completed}<CheckCheck size={16}/></div><div className="stat-value">{String(completed).padStart(2,"0")}</div><div className="stat-hint">{locale==="uz"?"Muvaffaqiyatli bajarildi":"Успешно выполнено"}</div></div>
        <div className="stat"><div className="stat-label">{t.progress}<Zap size={16}/></div><div className="stat-value">{percent}%</div><div className="stat-hint">{locale==="uz"?"Bugungi natija":"Результат за сегодня"}</div></div>
      </section>}
      {page==="settings"?<section className="card"><div className="card-head"><div className="card-title">{t.settings}</div><Settings2 size={18}/></div><div className="muted">{t.account}</div><h2 style={{fontFamily:"Manrope"}}>{user.name}</h2><div className="muted">{user.email}</div><hr style={{border:0,borderTop:"1px solid var(--line)",margin:"22px 0"}}/><div className="card-head"><div><div className="task-title">{t.language}</div><div className="task-sub">Uzbek / Русский</div></div><div style={{display:"flex",gap:8}}><button className={`filter ${locale==="uz"?"active":""}`} onClick={()=>updateSettings({locale:"uz"})}>O‘zbekcha</button><button className={`filter ${locale==="ru"?"active":""}`} onClick={()=>updateSettings({locale:"ru"})}>Русский</button></div></div><div className="card-head"><div><div className="task-title">{t.theme}</div><div className="task-sub">{theme==="dark"?t.dark:t.light}</div></div><button className="secondary" onClick={()=>updateSettings({theme:theme==="dark"?"light":"dark"})}>{theme==="dark"?<Sun size={15}/>:<Moon size={15}/>} {theme==="dark"?t.light:t.dark}</button></div><button className="secondary" onClick={logout} style={{marginTop:18,display:"inline-flex",gap:8,alignItems:"center"}}><LogOut size={15}/>{t.logout}</button></section>
      :page==="calendar"?<section className="card"><div className="card-head"><div className="card-title">{t.calendar}</div><CalendarDays size={18}/></div><div className="day-box"><div className="muted">{t.todayLabel}</div><div className="day-num">{today}</div><div className="muted">{date}</div></div><h3 style={{fontFamily:"Manrope",fontSize:14,marginTop:22}}>{t.tasks}</h3><div className="task-list">{tasks.filter(x=>!x.completed).length?tasks.filter(x=>!x.completed).map(task=><div className="task" key={task.id}><Clock3 size={15} color="var(--accent)"/><span className="task-title">{task.title}</span></div>):<div className="empty">{t.empty}</div>}</div><div className="muted" style={{marginTop:14}}>{locale==="uz"?"Kengaytirilgan haftalik kalendar keyingi versiyada.":"Расширенный календарь появится в следующей версии."}</div></section>
      :<section className="grid"><div className="card"><div className="card-head"><div><div className="card-title">{page==="tasks"?t.tasks:t.today}</div><div className="muted" style={{marginTop:5}}>{t.todaySub}</div></div><span className="pill">{completed}/{tasks.length} DONE</span></div>{page==="tasks"&&<input className="field" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.placeholder} style={{marginBottom:12}}/>}<div className="task-list">{taskRows.length?taskRows:<div className="empty">{t.empty}</div>}</div><div className="quick-add"><input className="field" value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder={t.placeholder}/><button className="primary" onClick={addTask}><Plus size={17}/></button></div><div className="filters">{(["all","open","done"] as const).map(f=><button key={f} className={`filter ${filter===f?"active":""}`} onClick={()=>setFilter(f)}>{t[f]}</button>)}</div></div>
      <div style={{display:"grid",gap:15,alignContent:"start"}}><div className="card"><div className="card-head"><div className="card-title">{t.progress}</div><Zap size={17} color="var(--accent)"/></div><div style={{display:"flex",alignItems:"baseline",gap:8}}><span style={{font:"800 35px Manrope"}}>{percent}%</span><span className="muted">{t.completed.toLowerCase()}</span></div><div className="progress"><span style={{width:`${percent}%`}}/></div><div className="muted">{tasks.length-completed} {t.left.toLowerCase()}</div></div><div className="card"><div className="card-head"><div className="card-title">{t.coming}</div><CalendarDays size={17} color="var(--muted)"/></div><div className="day-box"><div className="muted">{t.todayLabel}</div><div className="day-num">{today}</div><div className="muted">{date}</div></div><div className="muted" style={{marginTop:12}}>{locale==="uz"?"Rejalaringiz shu yerda jamlanadi.":"Ваши планы будут собраны здесь."}</div></div></div></section>}
      <div className="footer">DAYLINK · {t.footer}</div>
    </main>
    <nav className="mobile-nav"><button className={page==="dashboard"?"active":""} onClick={()=>setPage("dashboard")}><LayoutDashboard size={19}/>{locale==="uz"?"Bosh sahifa":"Обзор"}</button><button className={page==="tasks"?"active":""} onClick={()=>setPage("tasks")}><ListTodo size={19}/>{t.tasks}</button><button className={page==="calendar"?"active":""} onClick={()=>setPage("calendar")}><CalendarDays size={19}/>{t.calendar}</button><button className={page==="settings"?"active":""} onClick={()=>setPage("settings")}><Settings2 size={19}/>{t.settings}</button></nav>
    {notice&&<div style={{position:"fixed",right:18,bottom:85,zIndex:15,background:"var(--panel)",border:"1px solid var(--line)",borderRadius:12,padding:"12px 16px",boxShadow:"var(--shadow)",fontSize:12,animation:"fadeUp .2s"}}>{notice}</div>}
    {modal&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(false)}><div className="modal"><div className="card-head"><div className="card-title">{t.add}</div><button className="icon-btn" onClick={()=>setModal(false)}><X size={17}/></button></div><label className="muted">{t.taskName}<input className="field" autoFocus value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder={t.placeholder} style={{marginTop:7}}/></label><label className="muted" style={{display:"block",marginTop:13}}>{t.category}<input className="field" value={category} onChange={e=>setCategory(e.target.value)} style={{marginTop:7}}/></label><label className="muted" style={{display:"block",marginTop:13}}>{t.due}<input className="field" type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} style={{marginTop:7}}/></label><div className="modal-actions"><button className="secondary" onClick={()=>setModal(false)}>{t.cancel}</button><button className="primary" onClick={addTask}>{t.create}</button></div></div></div>}
  </div>;
}