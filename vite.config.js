import { defineConfig } from 'vite';
import { basename } from 'node:path';

const pages = ['index.html', 'story.html', 'classroom.html', 'course.html', 'plan.html', 'how.html'];
const menu = [['./', 'Lesson', 'index.html'], ['./story', 'Case study', 'story.html'], ['./classroom', 'Teacher lab', 'classroom.html'], ['./plan', 'Product plan', 'plan.html'], ['./how', 'How it was made', 'how.html']];
const mark = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%23ffd338'/><path d='M8 21h16M8 12h16' stroke='%2312132b' stroke-width='4' stroke-linecap='round'/></svg>";

// One head, menu and footer for all six pages, written into the HTML at build time.
const shell = {
  name: 'shared-shell',
  transformIndexHtml: {
    order: 'pre',
    handler(html, ctx) {
      const page = basename(ctx.filename);
      return html
        .replace('<!--head-->', `<script>if(/[?&]view=student/.test(location.search))document.documentElement.classList.add('student')</script><meta name="theme-color" content="#0c0d22"><meta property="og:image" content="https://more-ways-in-sheila-tran.vercel.app/og.jpg"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="data:image/svg+xml,${mark}">`)
        .replace('<!--nav-->', `<a class="skip" href="#main">Skip to content</a><nav aria-label="Main"><a class="brand" href="./"><svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#ffd338"/><path d="M8 21h16M8 12h16" stroke="#12132b" stroke-width="4" stroke-linecap="round"/></svg>More Ways In</a><button type="button" class="menuBtn" popovertarget="menu">Menu</button><div id="menu" popover>${menu.map(([href, name, file]) => `<a href="${href}"${file === page ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</div></nav><noscript><p class="noscript">The interactive parts of this page need JavaScript.</p></noscript>`)
        .replace('<!--footer-->', `<footer><div class="in"><div><b>More Ways In</b><p>A concept for Amplify Desmos Math by Sheila Tran, high school math teacher. Independent work, not affiliated with or endorsed by Amplify. It has not been tested with students.</p></div><div class="links">${menu.map(([href, name]) => `<a href="${href}">${name}</a>`).join('')}<a href="https://github.com/sheilatran09/amplify">Code on GitHub</a></div></div></footer>`);
    },
  },
};

export default defineConfig({
  base: './',
  plugins: [shell],
  build: { target: 'es2022', chunkSizeWarningLimit: 700, rollupOptions: { input: pages } },
});
