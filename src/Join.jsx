import React from "react";
import {graduate, undergraduate, inquiry} from "./content/join.json";
import {href} from "./navigation.js";

export default function Join() {
  const {masters, doctoral} = graduate;
  return <div className="reading join-page">
    <section aria-labelledby="graduate-students">
      <h2 id="graduate-students">{graduate.heading}</h2>
      <p>{graduate.intro} <a href={masters.url}>{masters.label}</a> and{" "}
        <a href={doctoral.url}>{doctoral.label}</a> programs.</p>
    </section>
    <section aria-labelledby="undergraduate-students">
      <h2 id="undergraduate-students">{undergraduate.heading}</h2>
      <p>{undergraduate.intro} <a href={href("apply")}>{undergraduate.linkLabel}</a>.</p>
    </section>
    <hr/>
    <p><strong>{inquiry.heading}</strong> {inquiry.intro} <a className="inquiry-link" href={href("contact")}>{inquiry.linkLabel}</a>.</p>
  </div>;
}
