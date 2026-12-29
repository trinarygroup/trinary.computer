import { JSDOM } from 'jsdom';

// Reuse one window for its parser; each input gets a separate, inert document.
const { DOMParser } = new JSDOM().window;
const parser = new DOMParser();

export function parseHTML(html) {
  return parser.parseFromString(html, 'text/html');
}

export function parseXML(xml) {
  const doc = parser.parseFromString(xml, 'application/xml');
  const error = doc.querySelector('parsererror');
  if (error) throw new Error(error.textContent);
  return doc;
}
