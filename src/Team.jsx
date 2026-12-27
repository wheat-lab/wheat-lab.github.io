import React from "react";
import {User} from "@phosphor-icons/react";
import content from "./content.json";
import members from "./team.json";
import "./team.css";

function Member({member}) {
  const {id, name, role, photo, initials, bio} = member;
  const {zoom = 100, x = 50, y = 50, inset} = member.crop || {};
  return <section className="member" aria-labelledby={id}>
    {photo ? <div className={inset ? "member-photo photo-inset" : "member-photo"}
      style={inset ? {"--portrait": `url("${new URL(photo, document.baseURI).href}")`} : undefined}>
      <img src={photo} alt={`Portrait of ${name}`}
        style={{width: `${zoom}%`, transform: `translate(-${x}%, -${y}%)`}}/>
    </div> :
      <div className="member-photo photo-slot" role="img" aria-label="Portrait placeholder">
        {initials || <User size="42%" weight="thin" aria-hidden="true"/>}
      </div>}
    <div className="member-copy">
      <h2 id={id}>{name || "[Team member name]"}</h2>
      <p className="member-role">{role || "[Lab role]"}</p>
      <p className={bio ? undefined : "member-placeholder"}>{bio || "[Short biography and research interests]"}</p>
      {id === "qingyu-jiang" && <ul className="member-links" aria-label="Qingyu Jiang’s professional links">
        {content.profileLinks.map(({label, href}) =>
          <li key={label}><a href={href}>{label}</a></li>
        )}
      </ul>}
    </div>
  </section>;
}

export default function Team() {
  return <div className="frame team-list">
    {members.map(member => <Member key={member.id} member={member}/>)}
  </div>;
}
