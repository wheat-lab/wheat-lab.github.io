import React, {useEffect, useRef, useState} from "react";
import {List, X} from "@phosphor-icons/react";
import content from "./content.json";
import "./academic.css";
import Team from "./Team.jsx";

const routes = {
  home: "Home",
  research: "Research",
  team: "Our Team",
  join: "Join Us",
  contact: "Contact"
};
const banners = {
  research: {title: "Research Areas", photo: "./media/research-family.webp", width: 1923, height: 818},
  team: {title: "Our Team", photo: "./media/team-drawing.webp", width: 2115, height: 743},
  join: {title: "Join the Lab!", photo: "./media/join-high-five.webp", width: 2116, height: 743},
  contact: {title: "Let’s Get in Touch!", photo: "./media/contact-cups.webp", width: 2116, height: 743}
};
function current() {
  const id = location.hash.slice(1);
  // Old bookmarks go to the corresponding top-level page.
  if (id === "projects") return "research";
  if (id === "alumni") return "team";
  return Object.hasOwn(routes, id) ? id : "home";
}

function Header({page}) {
  const header = useRef(null);
  const toggle = useRef(null);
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
  useEffect(close,[page]);
  return <header className="mast" ref={header}>
    <div className="frame mast-row">
      <a className="brand" href="#home" aria-label="WHEAT Lab home" onClick={close}>
        <img src="./media/WHEAT-symbol.png" width="75" height="75" alt=""/>
        <span>WHEAT LAB</span>
      </a>
      <button className="mobile-menu" ref={toggle} aria-expanded={mobile} aria-controls="navigation"
        aria-label={mobile?"Close menu":"Open menu"} onClick={()=>openMenu(!mobile)}>
        {mobile?<X size={26}/>:<List size={28}/>}
      </button>
      <nav id="navigation" className={mobile?"expanded":""} aria-label="Main">
        {Object.entries(routes).map(([id, name])=>(
          <a key={id} href={"#"+id} onClick={close} aria-current={id===page?"page":undefined}>
            {name}
          </a>
        ))}
      </nav>
    </div>
  </header>;
}

function Hero() {
  return <section className="hero" aria-labelledby="lab-name">
    <img className="hero-photo" src="./media/home-children.webp" width="1921" height="819" alt="" fetchPriority="high" />
    <div className="frame hero-inner">
      <h1 id="lab-name">Well-being, Health, <span>Early Adaptation <span>and Thriving Lab</span></span></h1>
    </div>
  </section>;
}

function Home(){
  return <><Hero/>
    <section className="welcome frame" aria-labelledby="welcome">
      <h2 id="welcome">Welcome</h2>
      <p>Based at the University of Idaho, the WHEAT Lab studies how family relationships and community conditions shape children’s development from pregnancy through adolescence. We examine how caregivers cope with stress and how their well-being relates to the ways children learn, express emotions, and connect with others.</p>
      <p>We also ask why parents turn to generative AI for advice, whether that guidance is reliable, and how it may influence everyday parenting decisions. Our goal is to help families get support that fits their needs, especially when access to services is limited.</p>
    </section>
  </>;
}

// Only render trusted HTML maintained in src/content.json.
const Copy = ({html}) => <div dangerouslySetInnerHTML={{__html:html}}/>;
function Detail({page}){
  const {title, photo, width, height}=banners[page];
  return <article className={page} aria-labelledby={page+"-title"}>
    <header className="page-banner">
      <img key={photo} src={photo} width={width} height={height} alt="" fetchPriority="high"/>
      <h1 id={page+"-title"}>{title}</h1>
    </header>
    {page==="team" ? <Team/> : <div className="detail frame">
      <Copy html={page==="research" ? content.areas : content[page]}/>
      {page==="join" && <p className="area-link"><a href="#contact">Contact Dr. Jiang</a></p>}
    </div>}
  </article>;
}
export function App(){
  const [page,setPage]=useState(current);
  const main=useRef(null);
  useEffect(()=>{
    function change(){
      setPage(current());
      window.scrollTo(0,0);
      main.current.focus({preventScroll:true});
    }
    window.addEventListener("hashchange",change);
    return ()=>window.removeEventListener("hashchange",change);
  },[]);
  useEffect(()=>{
    document.title=(page==="home"?"":routes[page]+" | ")+"WHEAT Lab | University of Idaho";
  },[page]);
  return <>
    <a className="skip-link" href="#content" onClick={e=>{e.preventDefault();main.current.focus()}}>Skip to content</a>
    <Header page={page}/>
    <main tabIndex="-1" id="content" ref={main}>
      {page==="home"?<Home/>:<Detail page={page}/>}
    </main>
  </>;
}
