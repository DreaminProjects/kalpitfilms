import { test } from 'node:test';
import assert from 'node:assert';
import { validateWebsiteContent, validateTheme, validateBlockStyle, DEFAULT_THEME }
  from '../src/lib/websiteContent.js';

const block = (over = {}) => ({ id: 'b1', type: 'text', visible: true, eyebrow: '',
  title: 'Hi', body: '', imageUrl: '', linkLabel: '', linkUrl: '', items: [], ...over });

test('theme defaults preserve current look for old payloads', () => {
  const out = validateWebsiteContent({ version: 2, blocks: [block()] });
  assert.deepEqual(out.theme, DEFAULT_THEME);
  assert.equal(out.blocks[0].style.alignment, '');
  assert.equal(out.blocks[0].style.paddingTop, null);
});
test('valid theme + section style pass through', () => {
  const out = validateWebsiteContent({ blocks: [block({ style: {
    backgroundColor: '#123A2F', headingFont: 'oswald', headingSize: 64,
    paddingTop: 40, marginBottom: 24, alignment: 'center' } })],
    theme: { primaryColor: '#0c2b23', accentColor: '#c9a45c', headingFont: 'playfair',
      bodyFont: 'inter', textScale: 1.15, sectionGap: 48 } });
  assert.equal(out.theme.headingFont, 'playfair');
  assert.equal(out.blocks[0].style.backgroundColor, '#123a2f');
  assert.equal(out.blocks[0].style.alignment, 'center');
});
test('unsafe theme/style values reject payload (static fallback stays)', () => {
  for (const theme of [{ primaryColor: 'red' }, { primaryColor: 'url(evil)' },
    { headingFont: 'x; } body{display:none' }, { textScale: 3 }, { sectionGap: -4 }]) {
    assert.equal(validateTheme(theme), null, JSON.stringify(theme));
    assert.equal(validateWebsiteContent({ blocks: [block()], theme }), null);
  }
  for (const style of [{ backgroundColor: 'expression(x)' }, { bodyFont: 'nope' },
    { headingSize: 999 }, { paddingBottom: -1 }, { alignment: 'justify' }]) {
    assert.equal(validateBlockStyle(style), null, JSON.stringify(style));
    assert.equal(validateWebsiteContent({ blocks: [block({ style })] }), null);
  }
});
