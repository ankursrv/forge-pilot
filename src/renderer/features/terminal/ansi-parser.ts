import React, { useEffect, useRef, useState } from 'react';

// ANSI escape sequence parser for terminal output
// Converts terminal escape codes to HTML-styled spans

type AnsiiColorMap = {
  [key: string]: string;
};

const COLOR_MAP: AnsiiColorMap = {
  '30': 'black',
  '31': 'red',
  '32': 'green',
  '33': 'yellow',
  '34': 'blue',
  '35': 'magenta',
  '36': 'cyan',
  '37': 'white',
  '90': 'bright-black',
  '91': 'bright-red',
  '92': 'bright-green',
  '93': 'bright-yellow',
  '94': 'bright-blue',
  '95': 'bright-magenta',
  '96': 'bright-cyan',
  '97': 'bright-white',
};

const STYLE_MAP: {
  [key: string]: {
    fontWeight?: string;
    textDecoration?: string;
  };
} = {
  '1': { fontWeight: 'bold' },
  '2': { textDecoration: 'underline' },
  '3': { textDecoration: 'line-through' },
  '4': {},
  '5': {},
  '7': {},
};

function parseAnsi(output: string): string {
  // Better approach: track current color and style
  let currentColor = '';
  let currentBold = false;
  let resultStr = '';

  // Process the output character by character, tracking ANSI states
  let i = 0;
  while (i < output.length) {
    const char = output[i];

    if (char === '\x1b') {
      // Escape sequence starts
      const end = output.indexOf('m', i);
      if (end !== -1) {
        const seq = output.substring(i + 1, end);
        const codes = seq.split(';').map(Number);

        // Apply each code
        codes.forEach((code) => {
          if (COLOR_MAP[code as keyof AnsiiColorMap]) {
            currentColor = COLOR_MAP[code as keyof AnsiiColorMap];
          }
          if (code === 1) {
            currentBold = true;
          }
        });

        i = end + 1;
        continue;
      }
    }

    // Regular character - add with current styling
    const style: Record<string, string> = {};
    if (currentColor) {
      style.color = currentColor;
    }
    if (currentBold) {
      style.fontWeight = 'bold';
    }

    resultStr += `<span style="${Object.entries(style)
      .filter(([k, v]) => v)
      .map(([k]) => k + ':' + v)
      .join(';')}">${char}</span>`;
    i++;
  }

  // Close any remaining open spans
  resultStr += `</span>`.repeat(Math.max(0, currentBold ? 1 : 0));

  return resultStr;
}

export { parseAnsi };