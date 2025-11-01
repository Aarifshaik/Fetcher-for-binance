// package.json must have: { "type": "module" }
import { exec } from 'child_process';
import os from 'os';

export function harshBeep() {
  if (os.platform() === 'win32') {
    // Sequence of beeps with short pauses to make it more jarring
    const psCommand = `
      [console]::beep(1200,150);
      Start-Sleep -Milliseconds 40;
      [console]::beep(600,100);
      Start-Sleep -Milliseconds 40;
      [console]::beep(1000,200);
      Start-Sleep -Milliseconds 40;
      [console]::beep(800,100);
    `;
    exec(`powershell -NoProfile -Command "${psCommand.replace(/\n/g, ' ')}"`, { windowsHide: true }, (err) => {
      if (err) {
        console.error('Beep failed:', err);
      }
    });
  } else {
    // Fallback: rapid BELs (may be soft or ignored in some terminals)
    process.stdout.write('\x07\x07\x07\x07');
    process.stdout.flush?.();
  }
}