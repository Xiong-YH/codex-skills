'use strict';
const path = require('node:path');
const assert = require('node:assert/strict');
const {createCanvas, GlobalFonts, loadImage} = require('@napi-rs/canvas');
const foundation = '../../../skills/pixel-game-video/modules';
const impact = require(foundation + '/motion/impact-reference.js');
const {depthSlamCaption} = require(foundation + '/text/impact-caption.js');

async function createFilm(board) {
  const file = process.env.WHITEBOX_CJK_FONT || '/System/Library/Fonts/STHeiti Medium.ttc';
  for (const family of ['FilmSans','Microsoft YaHei']) assert(GlobalFonts.registerFromPath(file, family), '缺少中文字体');
  const art = path.join(__dirname, '../whitebox-r3/media');
  const [reviewer, maker] = await Promise.all(['reader.png', 'maker.png'].map(f => loadImage(path.join(art, f))));
  const {createRenderer} = await import('./stage.mjs');
  const {createCaptionPainter} = await import('./captions.mjs');
  const {measureSoftCaption} = await import(foundation + '/text/soft-highlight.mjs');
  const canvas = createCanvas(960, 540);
  return createRenderer(board, {
    canvas, reviewer, maker, impact, slam: depthSlamCaption(6, {fps:board.fps}),
    paintCaption: createCaptionPainter(canvas.getContext('2d'), board, measureSoftCaption)
  });
}
module.exports = {createFilm};
