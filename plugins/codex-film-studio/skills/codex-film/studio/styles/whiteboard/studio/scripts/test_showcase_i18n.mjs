import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname, join} from 'node:path'
import {
  messages,
  chineseSources,
  japaneseSources,
  hindiSources,
  localizedSources,
  resolveLanguage,
} from '../showcase-i18n.mjs'

const studioRoot = join(dirname(fileURLToPath(import.meta.url)), '..')

test('resolveLanguage resolves en, zh, ja and hi from query, storage and browser preference', () => {
  assert.equal(resolveLanguage('?lang=ja', null, 'en-US'), 'ja')
  assert.equal(resolveLanguage('?lang=ja-JP', null, 'en-US'), 'ja')
  assert.equal(resolveLanguage('?lang=hi', null, 'en-US'), 'hi')
  assert.equal(resolveLanguage('?lang=hi-IN', null, 'en-US'), 'hi')
  assert.equal(resolveLanguage('?lang=zh-CN', null, 'en-US'), 'zh')
  assert.equal(resolveLanguage('?lang=en-GB', 'ja', 'hi'), 'en')

  // Falls back to stored when explicit query is absent or unsupported
  assert.equal(resolveLanguage('', 'ja', 'en'), 'ja')
  assert.equal(resolveLanguage('?lang=fr', 'hi', 'en'), 'hi')
  assert.equal(resolveLanguage('?edition=long', 'zh-Hans', 'en'), 'zh')

  // Falls back to preferred navigator language, then English
  assert.equal(resolveLanguage('', null, 'ja-JP'), 'ja')
  assert.equal(resolveLanguage('', null, 'hi-IN'), 'hi')
  assert.equal(resolveLanguage('', null, 'zh-TW'), 'zh')
  assert.equal(resolveLanguage('', null, 'de-DE'), 'en')
  assert.equal(resolveLanguage('', '', ''), 'en')
})

test('all four languages provide complete UI copy, chapters and C01-C12 research sources', () => {
  const expectedKeys = Object.keys(messages.en).sort()
  const expectedChapters = Object.keys(messages.en.chapters).sort()
  const shortSources = JSON.parse(readFileSync(join(studioRoot, 'content/sources.json'), 'utf8')).claims
  const longSources = JSON.parse(readFileSync(join(studioRoot, 'editions/long/content/sources.json'), 'utf8')).claims
  const allClaimIds = [...new Set([...shortSources, ...longSources].map(c => c.id))]

  for (const lang of ['en', 'zh', 'ja', 'hi']) {
    assert.deepEqual(Object.keys(messages[lang]).sort(), expectedKeys, `keys for ${lang}`)
    assert.deepEqual(Object.keys(messages[lang].chapters).sort(), expectedChapters, `chapters for ${lang}`)
    for (const key of expectedKeys) {
      if (key === 'chapters') continue
      assert.equal(typeof messages[lang][key], 'string', `${lang}.${key} should be string`)
      assert.ok(messages[lang][key].length > 0, `${lang}.${key} should be non-empty`)
    }
  }

  assert.equal(localizedSources.zh, chineseSources)
  assert.equal(localizedSources.ja, japaneseSources)
  assert.equal(localizedSources.hi, hindiSources)

  for (const lang of ['zh', 'ja', 'hi']) {
    for (const id of allClaimIds) {
      const entry = localizedSources[lang][id]
      assert.ok(Array.isArray(entry) && entry.length === 2, `${lang} source ${id}`)
      assert.ok(entry[0].length > 0 && entry[1].length > 0, `${lang} source ${id} text`)
    }
  }
})
