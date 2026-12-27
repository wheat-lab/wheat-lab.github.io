import React, {useLayoutEffect, useRef, useState} from "react";
import {href} from "./navigation.js";
import {email} from "./content/contact.json";
import {title, subject, sections, intro, cvReminder} from "./content/application.json";
import "./application.css";

const recipient = "mailto:" + email + "?subject=" + encodeURIComponent(subject);
const fields = sections.flatMap(section => section.fields);
const wordCount = value => value.match(/\S+/g)?.length || 0;

function Prompt({field}) {
  return <>{field.label}
    {field.fewerThan && ` (fewer than ${field.fewerThan} words)`}
    {field.optional && <span> (optional)</span>}
  </>;
}

function Hint({text}) {
  return text.split("**").map((part, i) => i % 2 ? <strong key={i}>{part}</strong> : part);
}

function CvReminder() {
  return <p className="cv-reminder"><Hint text={cvReminder}/> <span>(optional)</span></p>;
}

function Field({field}) {
  const {id, type, autocomplete, rows, hint, optional, wide, options, fewerThan} = field;
  const [words, setWords] = useState(0);
  if (type === "radio") {
    return <fieldset className="field full">
      <legend><Prompt field={field}/></legend>
      <div className="commitment-options">
        {options.map(option => <label key={option}>
          <input type="radio" name={id} value={option} required={!optional}/>{option}
        </label>)}
      </div>
    </fieldset>;
  }
  const props = {
    id, name: id, required: !optional,
    "aria-describedby": hint || fewerThan ? id + "-hint" : undefined,
    onInput: event => {
      event.target.setCustomValidity("");
      if (fewerThan) setWords(wordCount(event.target.value));
    }
  };

  return <div className={wide || rows ? "field full" : "field"}>
    <label htmlFor={id}><Prompt field={field}/></label>
    {hint && <p id={id + "-hint"}><Hint text={hint}/></p>}
    {rows ? <textarea {...props} rows={rows}/> :
      options ? <select {...props} defaultValue="">
        <option value="">Select an option</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select> :
      <input {...props} type={type || "text"} autoComplete={autocomplete}/>}
    {fewerThan && <p id={id + "-hint"} className="word-count">
      {words} {words === 1 ? "word" : "words"}
      {words >= fewerThan && <strong> — Please use fewer than {fewerThan} words.</strong>}
    </p>}
  </div>;
}

function Review({answers, onEdit}) {
  const [copyStatus, setCopyStatus] = useState("");
  const manualCopy = useRef(null);
  const message = answers.map(({label, value}) => label + "\n" + value).join("\n\n");
  const draft = recipient + "&body=" + encodeURIComponent(message.replace(/\n/g, "\r\n"));
  // Some mail clients truncate long URLs. Keep the complete text available to copy.
  const fits = draft.length <= 1800;

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus("copied");
    } catch {
      // Select plain text instead of copying the formatted preview into the email.
      setCopyStatus("manual");
      manualCopy.current?.select();
    }
  }

  return <div className="review">
    <p>{fits
      ? "Check that the email draft includes all your answers before sending it to Dr. Jiang."
      : "Copy your answers and paste them into a new email to Dr. Jiang."}</p>
    <p className="review-note">Nothing has been sent yet.</p>
    <dl className="draft-header">
      <dt>To</dt><dd>{email}</dd>
      <dt>Subject</dt><dd>{subject}</dd>
    </dl>
    <dl className="draft-text">
      {answers.map(({id, label, value}) => <React.Fragment key={id}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </React.Fragment>)}
    </dl>
    <p className="cv-reminder">You can attach your CV to the email.</p>
    <div className="application-actions">
      {fits && <a className="application-primary" href={draft}>Open email draft</a>}
      <button className={fits ? "" : "application-primary"} type="button" onClick={copy}>Copy application</button>
      {!fits && <a href={recipient}>Open new email</a>}
      <button type="button" onClick={onEdit}>Edit answers</button>
    </div>
    <p className="copy-status" role="status">
      {copyStatus === "copied" && "Answers copied. Paste them into your email."}
      {copyStatus === "manual" && "Copy the selected answers and paste them into your email."}
    </p>
    {copyStatus === "manual" && <textarea className="manual-copy" aria-label="Application in plain text"
      ref={manualCopy} readOnly value={message} rows={5} autoFocus onFocus={event => event.currentTarget.select()}/>}
  </div>;
}

function EmailInstructions() {
  return <>
    <p>Email your answers to <a href={recipient}>{email}</a> with the subject “{subject}”. You may skip any question marked optional.</p>
    {sections.map(({heading, fields}) => <section key={heading}>
      <h2>{heading}</h2>
      <ul>{fields.map(field => <li key={field.id}>
        <Prompt field={field}/>{field.hint && <> <Hint text={field.hint}/></>}
      </li>)}</ul>
    </section>)}
    <CvReminder/>
  </>;
}

function readAnswers(form) {
  if (!form.reportValidity()) return null;
  const data = new FormData(form);
  const answers = [];
  for (const {id, label, emailLabel, optional, fewerThan} of fields) {
    const value = (data.get(id) || "").trim();
    const tooLong = fewerThan && wordCount(value) >= fewerThan;
    if ((!optional && !value) || tooLong) {
      const input = form.elements.namedItem(id);
      input.setCustomValidity(tooLong ? `Please use fewer than ${fewerThan} words.` : "Please enter a response.");
      input.reportValidity();
      return null;
    }
    if (value) answers.push({id, label: emailLabel || label, value});
  }
  return answers;
}

export default function Application() {
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState(null);
  const heading = useRef(null);
  const form = useRef(null);

  useLayoutEffect(() => {
    setReady(true);
    // Each step focuses its heading. Do not restore the other step's scroll offset.
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    // A reload can leave a review marker without the original form.
    if (history.state?.applicationReview) history.replaceState(null, "");
    function changeStep(event) {
      if (!event.state?.applicationReview) {
        setAnswers(null);
        return;
      }
      // Forward must use the latest edits, including changes made after Back.
      const updated = readAnswers(form.current);
      if (updated) setAnswers(updated);
      else history.back();
    }
    window.addEventListener("popstate", changeStep);
    return () => {
      window.removeEventListener("popstate", changeStep);
      history.scrollRestoration = previousRestoration;
    };
  }, []);
  useLayoutEffect(() => {
    if (ready) {
      heading.current.focus({preventScroll:true});
      window.scrollTo(0, 0);
    }
  }, [answers]);

  function review(event) {
    event.preventDefault();
    const updated = readAnswers(event.currentTarget);
    if (!updated) return;
    // Only the step belongs in history. The mounted form holds the answers.
    history.pushState({applicationReview: true}, "");
    setAnswers(updated);
  }

  function edit() {
    history.back();
  }

  return <article className="application frame" aria-labelledby="application-title">
    {answers
      ? <button className="application-back" type="button" onClick={edit}><span aria-hidden="true">←&nbsp;</span>Edit answers</button>
      : <a className="application-back" href={href("join")}>← Back to Join Us</a>}
    <h1 tabIndex="-1" ref={heading} id="application-title">{answers ? "Review your application" : title}</h1>
    {!ready ? <EmailInstructions/> : <>
      <form ref={form} onSubmit={review} hidden={!!answers} method="post">
        <p>{intro}</p>
        <p className="application-note">All fields are required unless marked optional. This site does <strong>not</strong> save your answers.</p>
        {sections.map(({heading, fields}) => <section key={heading}>
          <h2>{heading}</h2>
          <div className="application-fields">{fields.map(field => <Field key={field.id} field={field}/>)}</div>
        </section>)}
        <CvReminder/>
        <button className="application-primary" type="submit">Review application</button>
      </form>
      {answers && <Review answers={answers} onEdit={edit}/>}
    </>}
  </article>;
}
