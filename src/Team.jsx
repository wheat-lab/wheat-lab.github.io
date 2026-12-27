import React from "react";
import {User} from "@phosphor-icons/react";
import {media} from "./navigation.js";
import members from "./content/team.json";
import alumni from "./content/alumni.json";
import "./team.css";

function Member({member}) {
  const {id, name, role, photo, initials, bio, links} = member;
  const {zoom = 100, x = 50, y = 50, inset} = member.crop || {};
  return <section className="member" aria-labelledby={id}>
    {photo ? <div className={inset ? "member-photo photo-inset" : "member-photo"}
      style={inset ? {"--portrait": `url("${media(photo)}")`} : undefined}>
      <img src={media(photo)} alt={`Portrait of ${name}`}
        style={{width: `${zoom}%`, transform: `translate(-${x}%, -${y}%)`}}/>
    </div> :
      <div className="member-photo photo-slot" role="img" aria-label="Portrait placeholder">
        {initials || <User size="42%" weight="thin" aria-hidden="true"/>}
      </div>}
    <div className="member-copy">
      <h2 id={id}>{name || "[Team member name]"}</h2>
      <p className="member-role">{role || "[Lab role]"}</p>
      <p className={bio ? undefined : "member-placeholder"}>{bio || "[Short biography and research interests]"}</p>
      {links?.length > 0 && <ul className="member-links" aria-label={name + " professional links"}>
        {links.map(({label, href}) =>
          <li key={label}><a href={href}>{label}</a></li>
        )}
      </ul>}
    </div>
  </section>;
}

export default function Team() {
  return <div className="frame team-list">
    {members.map(member => <Member key={member.id} member={member}/>)}
    {alumni.length > 0 && <section className="alumni" aria-labelledby="alumni">
      <h2 id="alumni">Lab Alumni</h2>
      <ul role="list">
        {alumni.map(({name, years}) =>
          <li key={name}>{name} <span>({years})</span></li>
        )}
      </ul>
    </section>}
  </div>;
}
