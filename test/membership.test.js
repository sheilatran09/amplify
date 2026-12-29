import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Blender short ships with a complete, fast-start H.264 file and accessible controls', () => {
  const asset = extension => readFileSync(new URL('../public/video/membership.'+extension, import.meta.url));
  const movie=asset('mp4');
  assert.equal(movie.toString('ascii',4,8),'ftyp');
  assert.ok(movie.indexOf('moov')>0 && movie.indexOf('moov')<movie.indexOf('mdat'));
  assert.ok(movie.includes('avc1') && movie.includes('mp4a') && movie.includes('soun'));
  assert.equal(asset('jpg').readUInt16BE(0),0xffd8);
  const track=asset('vtt').toString();
  assert.match(track,/^WEBVTT/);
  const page=readFileSync(new URL('../story.html',import.meta.url),'utf8');
  for(const ext of ['mp4','vtt','jpg'])assert.ok(page.includes('video/membership.'+ext));
  for(const second of [0,4,8,12,16,20]){
    const stamp=n=>'00:00:'+String(n).padStart(2,'0')+'.000';
    assert.ok(track.includes(stamp(second)+' --> '+stamp(second+4)));
    assert.ok(page.includes('data-scene="'+second+'"'));
  }
});
