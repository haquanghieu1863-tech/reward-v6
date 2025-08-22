import React, { useEffect, useRef, useState } from 'react'

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36)
const VERIFIED_KEY = "reward_verified_emails_v1"
const loadVerified = () => { try { return JSON.parse(localStorage.getItem(VERIFIED_KEY)||"[]") } catch { return [] } }
const saveVerified = (arr) => localStorage.setItem(VERIFIED_KEY, JSON.stringify(arr))

const Verified = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" className="inline-block align-[-2px]">
    <path fill="#3b82f6" d="M12 2l2.39 2.39L17 3l1 2.61L20.61 7 19 9.61 21.61 11 19 12.39 20.61 15 18 15.61 17 18l-2.61-1-1.39 2.61-1.39-2.61L7 18l-1-2.39L3.39 15 5 12.39 2.39 11 5 9.61 3.39 7 6 5.61 7 3l2.61 1L12 2z"/>
    <path fill="#fff" d="M10.6 13.8l-2.2-2.2 1.4-1.4 0.8 0.8L14 7.8l1.4 1.4z"/>
  </svg>
)

const DICT = {
  vi: {
    brand: "Reward",
    nav: { home:"Trang chủ", tasks:"Nhiệm vụ", feed:"Bản tin", balance:"Số dư" },
    auth:{ login:"Đăng nhập", register:"Đăng ký", logout:"Đăng xuất", email:"Email", password:"Mật khẩu", name:"Tên hiển thị", submit:"Xác nhận", cancel:"Hủy" },
    feed:{ title:"Bản tin cộng đồng", composerPlaceholder:"Bạn đang nghĩ gì? (hỗ trợ ảnh URL)", post:"Đăng", commentPlaceholder:"Viết bình luận…", like:"Thích", unlike:"Bỏ thích", delete:"Xóa", needLogin:"Hãy đăng nhập để đăng bài & bình luận." },
    admin:{ verified:"Quản lý tích xanh", add:"Thêm email", input:"Nhập email...", close:"Đóng" }
  },
  en: {
    brand: "Reward",
    nav: { home:"Home", tasks:"Tasks", feed:"Feed", balance:"Balance" },
    auth:{ login:"Log in", register:"Register", logout:"Log out", email:"Email", password:"Password", name:"Display name", submit:"Submit", cancel:"Cancel" },
    feed:{ title:"Community Feed", composerPlaceholder:"What's on your mind? (supports image URL)", post:"Post", commentPlaceholder:"Write a comment…", like:"Like", unlike:"Unlike", delete:"Delete", needLogin:"Please sign in to post & comment." },
    admin:{ verified:"Manage Verified", add:"Add email", input:"Enter email...", close:"Close" }
  }
}

const USERS_KEY = "reward_users_v1"
const TOKEN_KEY = "reward_token_v1"
const FEED_KEY = "reward_feed_v1"
const loadUsers = () => { try { return JSON.parse(localStorage.getItem(USERS_KEY)||"[]") } catch { return [] } }
const saveUsers = (arr) => localStorage.setItem(USERS_KEY, JSON.stringify(arr))
const loadFeed = () => { try { return JSON.parse(localStorage.getItem(FEED_KEY)||"[]") } catch { return [] } }
const saveFeed = (arr) => localStorage.setItem(FEED_KEY, JSON.stringify(arr))

export default function App() {
  const [lang, setLang] = useState("vi"); const T = DICT[lang]
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem(TOKEN_KEY) || "null") } catch { return null } })
  const [active, setActive] = useState("feed")
  const tabs = [{id:"home",label:T.nav.home},{id:"tasks",label:T.nav.tasks},{id:"feed",label:T.nav.feed},{id:"balance",label:T.nav.balance}]

  // Verified list
  const [verified, setVerified] = useState(loadVerified())
  useEffect(()=> saveVerified(verified), [verified])
  const isVerified = (email="") => verified.includes((email||"").toLowerCase())

  // Auth modals
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [authForm, setAuthForm] = useState({ email:"", password:"", name:"" })
  const login = () => {
    const users = loadUsers()
    const found = users.find(u => u.email===authForm.email && u.password===authForm.password)
    if (!found) { alert("Sai thông tin đăng nhập"); return }
    const token = { email: found.email, name: found.name }
    localStorage.setItem(TOKEN_KEY, JSON.stringify(token)); setUser(token); setShowLogin(false)
  }
  const register = () => {
    const users = loadUsers()
    if (users.some(u=>u.email===authForm.email)) { alert("Email đã tồn tại"); return }
    users.push({ email:authForm.email, password:authForm.password, name:authForm.name }); saveUsers(users)
    const token = { email: authForm.email, name: authForm.name }
    localStorage.setItem(TOKEN_KEY, JSON.stringify(token)); setUser(token); setShowRegister(false)
  }
  const logout = () => { localStorage.removeItem(TOKEN_KEY); setUser(null) }

  // Feed
  const [feed, setFeed] = useState(loadFeed())
  useEffect(()=> saveFeed(feed), [feed])
  const [postText, setPostText] = useState(""); const [imageURL, setImageURL] = useState("")
  const canPost = !!user && (postText.trim() || imageURL.trim())
  const submitPost = () => {
    if (!canPost) return
    setFeed([{ id:uid(), author:{email:user.email, name:user.name||user.email}, text:postText.trim(), image:imageURL.trim()||null, likes:[], comments:[], createdAt:Date.now() }, ...feed])
    setPostText(""); setImageURL("")
  }
  const toggleLike = (postId) => {
    if (!user) return
    setFeed(feed.map(p => p.id!==postId? p : ({...p, likes: p.likes.includes(user.email) ? p.likes.filter(e=>e!==user.email) : [user.email, ...p.likes]})))
  }
  const addComment = (postId, text) => {
    if (!user || !text.trim()) return
    setFeed(feed.map(p => p.id!==postId? p : ({...p, comments:[...p.comments, {id:uid(), author:{email:user.email,name:user.name||user.email}, text:text.trim(), createdAt:Date.now()}]})))
  }

  // Admin: Verified manager
  const isUserAdmin = (user?.email||"").toLowerCase().includes("admin")
  const [showVerifyMgr, setShowVerifyMgr] = useState(false)
  const [newVerify, setNewVerify] = useState("")

  const Header = () => (
    <header className="sticky top-0 bg-white/80 backdrop-blur border-b border-slate-200 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">🎁</div>
          <span className="font-semibold text-lg">{T.brand}</span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {tabs.map(tb => (
            <a key={tb.id} onClick={()=>setActive(tb.id)} className={"cursor-pointer " + (active===tb.id?"text-blue-600 font-medium":"hover:text-blue-600")}>{tb.label}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button className={"px-3 py-1.5 rounded-xl text-sm border " + (lang==="vi"?"bg-blue-600 text-white border-blue-600":"bg-white")} onClick={()=>setLang("vi")}>VI</button>
          <button className={"px-3 py-1.5 rounded-xl text-sm border " + (lang==="en"?"bg-blue-600 text-white border-blue-600":"bg-white")} onClick={()=>setLang("en")}>EN</button>
          {user ? (
            <>
              <span className="ml-2 text-sm text-slate-600 flex items-center gap-1">
                {user.name||user.email}
                {isVerified(user.email) && <Verified/>}
              </span>
              {isUserAdmin && <button onClick={()=>setShowVerifyMgr(true)} className="px-3 py-1.5 rounded-xl text-sm border bg-emerald-50 text-emerald-700">Quản lý tích xanh</button>}
              <button onClick={logout} className="px-3 py-1.5 rounded-xl text-sm border">{T.auth.logout}</button>
            </>
          ) : (
            <>
              <button onClick={()=>setShowLogin(true)} className="px-3 py-1.5 rounded-xl text-sm border">{T.auth.login}</button>
              <button onClick={()=>setShowRegister(true)} className="px-3 py-1.5 rounded-xl text-sm border bg-blue-600 text-white">{T.auth.register}</button>
            </>
          )}
        </div>
      </div>
    </header>
  )

  const Hero = () => (
    <section className="text-white">
      <div className="animated-gradient">
        <div className="max-w-6xl mx-auto px-4 py-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight drop-shadow">Reward – Feed + Verified</h1>
          <p className="mt-2 opacity-95 text-white/95 transition-all">Admin có thể gán/bỏ tích xanh theo email</p>
        </div>
      </div>
    </section>
  )

  const FeedUI = () => {
    const [drafts, setDrafts] = useState({})
    return (
      <div className="rounded-2xl bg-white shadow-sm border border-slate-200 p-5 mt-6">
        <h2 className="font-semibold mb-4">{T.feed.title}</h2>
        {user ? (
          <div className="rounded-xl border border-slate-200 p-3 mb-4">
            <textarea rows="3" className="w-full outline-none resize-y" placeholder={T.feed.composerPlaceholder}
              value={postText} onChange={e=>setPostText(e.target.value)} />
            <div className="flex items-center gap-2 mt-2">
              <input className="flex-1 border rounded px-3 py-2" placeholder="Image URL (optional)" value={imageURL} onChange={e=>setImageURL(e.target.value)} />
              <button disabled={!canPost} onClick={submitPost} className={"px-3 py-2 rounded-xl text-white " + (canPost?"bg-blue-600":"bg-slate-300 cursor-not-allowed")}>{T.feed.post}</button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 p-3 mb-4 text-slate-600">{T.feed.needLogin}</div>
        )}

        <div className="space-y-4">
          {feed.map(p => (
            <div key={p.id} className="rounded-XL border border-slate-200 rounded-xl">
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-semibold">{(p.author.name||p.author.email).slice(0,1).toUpperCase()}</div>
                  <div className="flex-1">
                    <div className="font-medium flex items-center gap-1">
                      <span>{p.author.name||p.author.email}</span>
                      {isVerified(p.author.email) && <Verified/>}
                      <span className="text-xs text-slate-400">· {new Date(p.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="whitespace-pre-wrap mt-1">{p.text}</div>
                    {p.image && <img src={p.image} className="mt-2 rounded-lg max-h-72 object-cover" alt="post" />}
                  </div>
                </div>
                <div className="flex items-center gap-4 mt-3 text-sm">
                  <button onClick={()=>toggleLike(p.id)} className="px-2 py-1 rounded border">
                    {p.likes.includes(user?.email||"") ? "Bỏ thích" : "Thích"} ({p.likes.length})
                  </button>
                  <div className="text-slate-500">{p.comments.length} comments</div>
                </div>
              </div>

              <div className="border-t border-slate-200 p-3 space-y-3">
                {p.comments.map(c => (
                  <div key={c.id} className="flex items-start gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">{(c.author.name||c.author.email).slice(0,1).toUpperCase()}</div>
                    <div className="bg-slate-50 rounded-xl px-3 py-2 flex-1">
                      <div className="text-sm flex items-center gap-1">
                        <b>{c.author.name||c.author.email}</b>
                        {isVerified(c.author.email) && <Verified/>}
                        <span className="text-xs text-slate-400">· {new Date(c.createdAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="text-sm">{c.text}</div>
                    </div>
                  </div>
                ))}
                {user && (
                  <div className="flex items-center gap-2">
                    <input className="flex-1 border rounded px-3 py-2 text-sm" placeholder="Viết bình luận…"
                      value={drafts[p.id]||""} onChange={e=>setDrafts({...drafts, [p.id]:e.target.value})} />
                    <button onClick={()=>{ addComment(p.id, drafts[p.id]||""); setDrafts({...drafts, [p.id]:""}) }} className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white">OK</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Verified Manager Modal
  const VerifyManager = () => !showVerifyMgr? null : (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <h2 className="font-semibold mb-3">Quản lý tích xanh</h2>
        <div className="flex gap-2 mb-3">
          <input className="flex-1 border rounded px-3 py-2" placeholder="Nhập email..." value={newVerify} onChange={e=>setNewVerify(e.target.value)} />
          <button onClick={()=>{ const e=(newVerify||"").trim().toLowerCase(); if(!e) return; if(!verified.includes(e)) setVerified([e, ...verified]); setNewVerify(""); }} className="px-3 py-2 rounded bg-emerald-600 text-white">Thêm email</button>
        </div>
        <div className="max-h-60 overflow-auto divide-y border rounded">
          {verified.map((e,i)=>(
            <div key={e+i} className="flex items-center justify-between px-3 py-2">
              <div className="flex items-center gap-2"><Verified/><span>{e}</span></div>
              <button onClick={()=> setVerified(verified.filter(x=>x!==e))} className="text-sm px-2 py-1 rounded bg-slate-100">Bỏ</button>
            </div>
          ))}
        </div>
        <div className="mt-3 text-right">
          <button onClick={()=>setShowVerifyMgr(false)} className="px-3 py-1.5 rounded border">Đóng</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 bg-white/80 backdrop-blur border-b border-slate-200 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold">🎁</div>
            <span className="font-semibold text-lg">{T.brand}</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            {tabs.map(tb => (
              <a key={tb.id} onClick={()=>setActive(tb.id)} className={"cursor-pointer " + (active===tb.id?"text-blue-600 font-medium":"hover:text-blue-600")}>{tb.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button className={"px-3 py-1.5 rounded-xl text-sm border " + (lang==="vi"?"bg-blue-600 text-white border-blue-600":"bg-white")} onClick={()=>setLang("vi")}>VI</button>
            <button className={"px-3 py-1.5 rounded-xl text-sm border " + (lang==="en"?"bg-blue-600 text-white border-blue-600":"bg-white")} onClick={()=>setLang("en")}>EN</button>
            {user ? (
              <>
                <span className="ml-2 text-sm text-slate-600 flex items-center gap-1">
                  {user.name||user.email}
                  {isVerified(user.email) && <Verified/>}
                </span>
                {isUserAdmin && <button onClick={()=>setShowVerifyMgr(true)} className="px-3 py-1.5 rounded-xl text-sm border bg-emerald-50 text-emerald-700">Quản lý tích xanh</button>}
                <button onClick={()=>localStorage.removeItem('reward_feed_v1')} className="px-3 py-1.5 rounded-xl text-sm border">Xóa feed (demo)</button>
                <button onClick={logout} className="px-3 py-1.5 rounded-xl text-sm border">{T.auth.logout}</button>
              </>
            ) : (
              <>
                <button onClick={()=>setShowLogin(true)} className="px-3 py-1.5 rounded-xl text-sm border">{T.auth.login}</button>
                <button onClick={()=>setShowRegister(true)} className="px-3 py-1.5 rounded-xl text-sm border bg-blue-600 text-white">{T.auth.register}</button>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="text-white">
        <div className="animated-gradient">
          <div className="max-w-6xl mx-auto px-4 py-10 text-center">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight drop-shadow">Reward – Feed + Verified</h1>
            <p className="mt-2 opacity-95 text-white/95 transition-all">Admin có thể gán/bỏ tích xanh theo email</p>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 -mt-8">
        {active==="feed" && (<FeedUI/>)}
        {active==="home" && (<div className="rounded-2xl bg-white border p-6 mt-6">Trang chủ (demo)</div>)}
        {active==="tasks" && (<div className="rounded-2xl bg-white border p-6 mt-6">Nhiệm vụ (demo)</div>)}
        {active==="balance" && (<div className="rounded-2xl bg-white border p-6 mt-6">Số dư (demo)</div>)}
      </main>

      {/* Auth Modals */}
      {showLogin && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-semibold mb-4">{T.auth.login}</h2>
            <input className="w-full border rounded px-3 py-2 mb-2" placeholder={T.auth.email} value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/>
            <input type="password" className="w-full border rounded px-3 py-2 mb-2" placeholder={T.auth.password} value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={()=>setShowLogin(false)} className="px-3 py-1.5 rounded border">{T.auth.cancel}</button>
              <button onClick={login} className="px-3 py-1.5 rounded bg-blue-600 text-white">{T.auth.submit}</button>
            </div>
          </div>
        </div>
      )}
      {showRegister && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="font-semibold mb-4">{T.auth.register}</h2>
            <input className="w-full border rounded px-3 py-2 mb-2" placeholder={T.auth.name} value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})}/>
            <input className="w-full border rounded px-3 py-2 mb-2" placeholder={T.auth.email} value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/>
            <input type="password" className="w-full border rounded px-3 py-2 mb-2" placeholder={T.auth.password} value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})}/>
            <div className="flex justify-end gap-2 mt-2">
              <button onClick={()=>setShowRegister(false)} className="px-3 py-1.5 rounded border">{T.auth.cancel}</button>
              <button onClick={register} className="px-3 py-1.5 rounded bg-blue-600 text-white">{T.auth.submit}</button>
            </div>
          </div>
        </div>
      )}

      {VerifyManager()}
    </div>
  )
}
