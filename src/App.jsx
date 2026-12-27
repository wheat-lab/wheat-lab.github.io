import React, {useEffect, useLayoutEffect, useRef, useState} from "react";
import {List, X} from "@phosphor-icons/react";
import home from "./content/home.json";
import Join from "./Join.jsx";
import Application from "./Application.jsx";
import contact from "./content/contact.json";
import Research from "./Research.jsx";
import {pages, pageTitle} from "./pages.js";
import {hashPage, href, media, release} from "./navigation.js";
import "./academic.css";
import Team from "./Team.jsx";

const banners = {
  research: {title: "Research Areas", photo: "research-family.webp", width: 1923, height: 818},
  team: {title: "Our Team", photo: "team-drawing.webp", width: 2115, height: 743},
  join: {title: "Join the Lab", photo: "join-high-five.webp", width: 2116, height: 743},
  contact: {title: "Let’s Get in Touch!", photo: "contact-cups.webp", width: 2116, height: 743}
};
function Header({page}) {
  const header = useRef(null);
  const toggle = useRef(null);
  const [menuReady, setMenuReady] = useState(false);
  const [mobile, openMenu] = useState(false);
  const close = () => openMenu(false);
  useEffect(()=>{
    if (!mobile) return;
    const outside = event => { if (!header.current.contains(event.target)) close() };
    const key = e => {
      if (e.key === "Escape") {
        close();
        toggle.current.focus();
      }
    };
    const narrow = matchMedia("(max-width: 760px)");
    narrow.addEventListener("change",close);
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",key);
    return ()=>{
      narrow.removeEventListener("change",close);
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",key);
    };
  },[mobile]);
  // Keep the static links usable until React has attached the menu controls.
  useLayoutEffect(() => {
    setMenuReady(true);
    if (matchMedia("(max-width: 760px)").matches && header.current.querySelector("nav:focus-within")) {
      openMenu(true);
    }
  }, []);
  return <header className={menuReady ? "mast menu-ready" : "mast"} ref={header}>
    <div className="frame mast-row">
      <a className="brand" href={href("home")} aria-label="WHEAT Lab home" onClick={close}>
        <img src={media("WHEAT-symbol.svg")} width="75" height="75" alt=""/>
        <span>WHEAT LAB</span>
      </a>
      {menuReady && <button className="mobile-menu" ref={toggle} aria-expanded={mobile} aria-controls="navigation"
        aria-label={mobile?"Close menu":"Open menu"} onClick={()=>openMenu(!mobile)}>
        {mobile?<X size={26}/>:<List size={28}/>}
      </button>}
      <nav id="navigation" className={mobile?"expanded":""} aria-label="Main">
        {Object.entries(pages).filter(([, item])=>!item.parent).map(([id, {label}])=>(
          <a key={id} href={href(id)} onClick={close} aria-current={id===page ? "page" : id===pages[page].parent ? "location" : undefined}>
            {label}
          </a>
        ))}
      </nav>
    </div>
  </header>;
}

function Hero() {
  return <section className="hero" aria-labelledby="lab-name">
    <img className="hero-photo" src={media("home-children.webp")} width="1921" height="819" alt="" fetchPriority="high" />
    <div className="frame hero-inner">
      <h1 id="lab-name">Well-being, Health, <span>Early Adaptation <span>and Thriving Lab</span></span></h1>
    </div>
  </section>;
}

function Home(){
  return <><Hero/>
    <section className="welcome frame" aria-labelledby="welcome">
      <h2 id="welcome">{home.heading}</h2>
      {home.paragraphs.map(text => <p key={text}>{text}</p>)}
    </section>
  </>;
}

function Contact() {
  return <div className="reading contact-page">
    <address className="postal-address">
      <p>
        {contact.address.map(line => <React.Fragment key={line}>{line}<br/></React.Fragment>)}
        {contact.street}, <span className="locality">{contact.locality}</span>
      </p>
    </address>
    <p className="contact-email">Email: <a href={"mailto:" + contact.email}>{contact.email}</a></p>
  </div>;
}

const details = {research: Research, join: Join, contact: Contact};

function Detail({page}){
  const {title, photo, width, height}=banners[page];
  const Content = details[page];
  return <article className={page} aria-labelledby={page+"-title"}>
    <header className="page-banner">
      <img key={photo} src={media(photo)} width={width} height={height} alt="" fetchPriority="high"/>
      <h1 id={page+"-title"}>{title}</h1>
    </header>
    {page==="team" ? <Team/> : <div className="detail frame">
      <Content/>
    </div>}
  </article>;
}
export function App({initialPage}){
  const [page,setPage]=useState(() => initialPage || hashPage() || "home");
  const main=useRef(null);
  function focusContent(){
    window.scrollTo(0,0);
    main.current.focus({preventScroll:true});
  }
  useEffect(()=>{
    if (release) return;
    function change(){
      setPage(hashPage() || "home");
      focusContent();
    }
    window.addEventListener("hashchange",change);
    return ()=>window.removeEventListener("hashchange",change);
  },[]);
  useEffect(()=>{
    document.title = pageTitle(page);
  },[page]);
  return <>
    <a className="skip-link" href="#content" onClick={e=>{e.preventDefault();main.current.focus()}}>Skip to content</a>
    <Header page={page}/>
    <main tabIndex="-1" id="content" ref={main}>
      {page === "home" ? <Home/> : page === "apply" ? <Application/> : <Detail page={page}/>}
    </main>
    <footer className="site-footer frame">
      <span>WHEAT Lab · University of Idaho</span>
      <a href={href("contact")} aria-current={page==="contact"?"page":undefined}
        onClick={page==="contact" ? e=>{e.preventDefault(); focusContent()} : undefined}>Contact</a>
    </footer>
  </>;
}
