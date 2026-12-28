import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import publications from "../src/content/publications.json" with {type: "json"};
import research from "../src/content/research.json" with {type: "json"};
import members from "../src/content/team.json" with {type: "json"};
import alumni from "../src/content/alumni.json" with {type: "json"};
import application from "../src/content/application.json" with {type: "json"};
import contact from "../src/content/contact.json" with {type: "json"};
import recruitment from "../src/content/join.json" with {type: "json"};

const areas = new Set(research.areas.map(area => area.id));
assert.equal(areas.size, research.areas.length, "Duplicate id in research.json");
for (const [id, papers] of Object.entries(publications)) {
  assert(areas.has(id), `Unknown research area in publications.json: ${id}`);
  const seen = new Set();
  for (const [i, paper] of papers.entries()) {
    const where = `publications.json, ${id}, item ${i + 1}`;
    for (const key of ["authors", "year", "title", "journal", "volume", "doi"]) {
      assert(String(paper[key] ?? "").trim(), `${where} needs a value for ${key}`);
    }
    assert(/^10\.\d{4,9}\/\S+$/.test(paper.doi), `${where} needs a DOI starting with 10. and no URL prefix`);
    assert(!seen.has(paper.doi), `${where} has a duplicate DOI`);
    seen.add(paper.doi);
  }
}
assert.equal(new Set(members.map(m => m.id)).size, members.length, "Duplicate id in team.json");
for (const [i, member] of members.entries()) {
  for (const key of ["id", "name", "role", "bio"]) {
    const value = member[key];
    assert(typeof value === "string" && value.trim(), `team.json, item ${i + 1} needs a value for ${key}`);
  }
  const {name, photo} = member;
  if (photo) assert(existsSync(new URL("../public/media/" + photo, import.meta.url)), `Missing portrait for ${name}: ${photo}`);
}
for (const {name, years} of alumni) {
  assert(name?.trim() && years?.trim(), "Each entry in alumni.json needs a name and years");
}

assert(contact.street?.trim() && contact.locality?.trim(), "Check the street and locality in contact.json");
assert(/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(contact.email), "Check the application email in contact.json");
for (const degree of [recruitment.graduate.masters, recruitment.graduate.doctoral]) {
  const url = new URL(degree.url);
  assert(url.protocol === "https:" && url.hostname.endsWith(".uidaho.edu"), "Check the graduate program URL in join.json");
}
const fields = application.sections.flatMap(section => section.fields);
assert(application.cvReminder?.trim(), "Include the optional CV reminder");
assert(!fields.some(field => field.type === "file"), "Students attach files in their own email application");
assert.equal(new Set(fields.map(field => field.id)).size, fields.length, "Duplicate field id in application.json");
for (const field of fields) {
  assert(field.id?.trim() && field.label?.trim(), "Application fields need an id and label");
  if (field.fewerThan !== undefined) {
    assert(Number.isInteger(field.fewerThan) && field.fewerThan > 1 && field.rows, "Check the application word limit");
  }
  if (field.type === "radio") assert(field.options?.length >= 2, "Radio questions need options");
}
