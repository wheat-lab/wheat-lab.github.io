import React from "react";
import research from "./content/research.json";
import publications from "./content/publications.json";

function Citation({paper}) {
  const {authors, year, title, journal, volume, issue, pages, doi} = paper;
  const url = "https://doi.org/" + doi;
  return <div className="publication">
    <p className="citation-details">
      {authors} ({year}). {title}{/[.?!]$/.test(title) ? "" : "."}{" "}
      <em>{journal}, {volume}</em>{issue && `(${issue})`}{pages && `, ${pages}`}. {url}{" "}
      [<a href={url} title="Open the publisher page" className="publication-pdf"
        aria-label={"PDF: " + title + " — publisher page"}>PDF</a>]
    </p>
  </div>;
}

export default function Research() {
  return <div className="reading research-page">
    {research.areas.map(({id, title, description, workInProgress}) => {
      const papers = publications[id];
      return <section key={id} className="research-area" aria-labelledby={id}>
        <h2 id={id}>{title}</h2>
        <p>{description}</p>
        {papers?.length > 0 && <div className="selected-publication">
          <h3>Selected Publications</h3>
          {papers.map(paper => <Citation key={paper.doi} paper={paper}/>)}
        </div>}
        {workInProgress?.length > 0 && <div className="current-projects">
          <h3 id="work-in-progress">Work in Progress</h3>
          {workInProgress.map(item => <p key={item} className="project-title">{item}</p>)}
        </div>}
      </section>;
    })}
  </div>;
}
