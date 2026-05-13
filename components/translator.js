const americanOnly = require('./american-only.js');
const americanToBritishSpelling = require('./american-to-british-spelling.js');
const americanToBritishTitles = require('./american-to-british-titles.js');
const britishOnly = require('./british-only.js');

class Translator {

  translate(text, locale) {
    if (locale === 'american-to-british') {
      return this.americanToBritish(text);
    } else {
      return this.britishToAmerican(text);
    }
  }

  americanToBritish(text) {
    let result = text;

    // Titles - sort by length descending to avoid partial matches (mrs. before mr.)
    const titleEntries = Object.entries(americanToBritishTitles)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [american, british] of titleEntries) {
      const escaped = american.replace('.', '\\.');
      const regex = new RegExp(escaped, 'gi');
      result = result.replace(regex, (match) => {
        const translated = this.matchCase(british, match);
        return `<span class="highlight">${translated}</span>`;
      });
    }

    // American-only terms (sort by length descending)
    const americanOnlyEntries = Object.entries(americanOnly)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [american, british] of americanOnlyEntries) {
      const escaped = american.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        return `<span class="highlight">${this.matchCase(british, match)}</span>`;
      });
    }

    // American-to-British spelling
    const spellingEntries = Object.entries(americanToBritishSpelling)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [american, british] of spellingEntries) {
      const regex = new RegExp(`\\b${american}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        return `<span class="highlight">${this.matchCase(british, match)}</span>`;
      });
    }

    // Time: 12:30 -> 12.30
    result = result.replace(/\b(\d{1,2}):(\d{2})\b/g, (match, h, m) => {
      return `<span class="highlight">${h}.${m}</span>`;
    });

    return result === text ? 'Everything looks good to me!' : result;
  }

  britishToAmerican(text) {
    let result = text;

    // Titles - British to American (mrs -> mrs., prof -> prof.)
    const britishToAmericanTitles = Object.fromEntries(
      Object.entries(americanToBritishTitles).map(([k, v]) => [v, k])
    );

    const titleEntries = Object.entries(britishToAmericanTitles)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [british, american] of titleEntries) {
      const regex = new RegExp(`\\b${british}(?=\\s+[A-Z])`, 'gi');
      result = result.replace(regex, (match) => {
        return `<span class="highlight">${this.matchCase(american, match)}</span>`;
      });
    }

    // British-only terms (sort by length descending)
    const britishOnlyEntries = Object.entries(britishOnly)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [british, american] of britishOnlyEntries) {
      const escaped = british.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        return `<span class="highlight">${this.matchCase(american, match)}</span>`;
      });
    }

    // British-to-American spelling
    const britishToAmericanSpelling = Object.fromEntries(
      Object.entries(americanToBritishSpelling).map(([k, v]) => [v, k])
    );

    const spellingEntries = Object.entries(britishToAmericanSpelling)
      .sort((a, b) => b[0].length - a[0].length);

    for (const [british, american] of spellingEntries) {
      const regex = new RegExp(`\\b${british}\\b`, 'gi');
      result = result.replace(regex, (match) => {
        return `<span class="highlight">${this.matchCase(american, match)}</span>`;
      });
    }

    // Time: 12.30 -> 12:30
    result = result.replace(/\b(\d{1,2})\.(\d{2})\b/g, (match, h, m) => {
      return `<span class="highlight">${h}:${m}</span>`;
    });

    return result === text ? 'Everything looks good to me!' : result;
  }

  matchCase(word, reference) {
    if (reference[0] === reference[0].toUpperCase() && reference[0] !== reference[0].toLowerCase()) {
      return word.charAt(0).toUpperCase() + word.slice(1);
    }
    return word;
  }
}

module.exports = Translator;