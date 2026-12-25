// test_actor_track.mjs — test that ActorTrack/PoseTrack/HandTarget/blocking/action library.
// Chay: node tools/test_actor_track.mjs   (tu thu muc kit/)
import assert from 'node:assert/strict';
import {
  ActorTrack, PoseTrack, handTarget, forwardHand, poseEase, drawActor,
  measureMotion, checkBlocking, separateActors, safeZoneFor, DEFAULT_POSES,
} from '../engine/actor-track.js';
import { ACTIONS, ACTION_NAMES, handshakePair, actionState } from '../packs/danhnhan/actor-actions.js';

let n = 0;
const ok = (name, cond, extra = '') => { assert.ok(cond, `${name} ${extra}`); console.log(`ok ${++n} - ${name}${extra ? ' ' + extra : ''}`); };
const near = (a, b, eps) => Math.abs(a - b) <= eps;

// 1. walk: displacement, quang duong tich luy, walkPhase theo distance, walkMode side
const walk = new ActorTrack({
  id: 'hero', preset: 'lincolnYoung', h: 460,
  keys: [
    { t: 0, x: 300, y: 950, pose: 'walk', look: 0.75 },
    { t: 2, x: 1100, y: 950, pose: 'stand', look: 0.3 },
    { t: 3, x: 1100, y: 950, pose: 'point', talk: true },
  ],
});
const w0 = walk.at(0), wMid = walk.at(1), wEnd = walk.at(2);
ok('walk displacement > 0', walk.displacement === 800, `disp=${walk.displacement}`);
ok('walk totalDistance ~ duong thang', near(walk.totalDistance, 800, 1), `dist=${walk.totalDistance.toFixed(1)}`);
ok('walk giua duong: moving + walkMode side', wMid.moving && wMid.walkMode === 'side', `x=${wMid.x.toFixed(0)} phase=${wMid.walkPhase.toFixed(2)}`);
ok('walkPhase tang theo quang duong', w0.walkPhase === 0 && wMid.walkPhase > 1 && wEnd.walkPhase > wMid.walkPhase,
  `${w0.walkPhase} -> ${wMid.walkPhase.toFixed(2)} -> ${wEnd.walkPhase.toFixed(2)}`);
ok('walkPhase dung chuan STEP: dist/(2*17*u)', near(wEnd.walkPhase, 800 / (2 * 17 * 4.6), 0.02));
ok('dung yen thi walkMode null (khong buoc tai cho)', walk.at(2.5).walkMode === null);
const walkLeft = new ActorTrack({ h: 460, keys: [{ t: 0, x: 1100, y: 950, pose: 'walk' }, { t: 2, x: 300, y: 950, pose: 'stand' }] });
ok('di sang trai: facing=-1 flip', walkLeft.at(1).facing === -1 && walkLeft.at(1).flip === true);

// 2. PoseTrack blend + anticipation/overshoot/settle + lean/headTilt
ok('poseEase anticipation dip < 0', poseEase(0.09) < 0, `f=${poseEase(0.09).toFixed(3)}`);
ok('poseEase overshoot > 1 truoc settle', poseEase(0.78) > 1, `f=${poseEase(0.78).toFixed(3)}`);
ok('poseEase f(0)=0 f(1)=1', poseEase(0) === 0 && poseEase(1) === 1);
const poses = new PoseTrack([
  { t: 0, pose: 'stand', lean: 0, headTilt: 0 },
  { t: 1, pose: 'point', lean: 8, headTilt: -6, blend: 0.5 },
], { anticipation: 0, overshoot: 0 });
const pMid = poses.at(0.75); // giua cua so blend [0.5, 1.0]
const expectRsh = (DEFAULT_POSES.stand[2] + DEFAULT_POSES.point[2]) / 2;
ok('pose blend armsAng o giua ~ trung binh', near(pMid.armsAng[2], expectRsh, 6), `rsh=${pMid.armsAng[2].toFixed(1)} expect~${expectRsh}`);
ok('pose blend lean/headTilt', near(pMid.lean, 4, 1.5) && near(pMid.headTilt, -3, 1.2), `lean=${pMid.lean.toFixed(1)} tilt=${pMid.headTilt.toFixed(1)}`);
ok('pose toi dich dung tai key time', near(poses.at(1).armsAng[2], DEFAULT_POSES.point[2], 0.01) && poses.at(1).pose === 'point');

// 3. HandTarget IK: tay toi dung grip (ca flip + lean), ngoai tam voi thi bao reachable=false
for (const [label, state, grip, side] of [
  ['tay phai', { x: 800, y: 950, h: 460, facing: 1, lean: 0, pose: 'stand' }, [940, 760], 'R'],
  ['tay trai', { x: 800, y: 950, h: 460, facing: 1, lean: 0, pose: 'stand' }, [680, 790], 'L'],
  ['flip+lean', { x: 800, y: 950, h: 460, facing: -1, lean: 7, pose: 'stand' }, [660, 740], 'R'],
]) {
  const ik = handTarget(state, grip, { side });
  const fwd = forwardHand(state, side, ik.armsAng).hand;
  ok(`handTarget ${label} gan grip`, ik.reachable && ik.error < 1 && Math.hypot(fwd[0] - grip[0], fwd[1] - grip[1]) < 1,
    `err=${ik.error.toFixed(3)}px sh=${ik.shoulderAng.toFixed(1)} el=${ik.elbowAng.toFixed(1)}`);
}
const far = handTarget({ x: 800, y: 950, h: 460, facing: 1, pose: 'stand' }, [1500, 400], { side: 'R' });
ok('handTarget ngoai tam voi: reachable=false, error>0', !far.reachable && far.error > 100, `err=${far.error.toFixed(0)} maxReach=${far.maxReach.toFixed(0)}`);

// 4. Blocking: overlap / too_close / graphic_over_face / out_of_safe + ca sach
const mk = (id, x, y = 950, h = 460) => new ActorTrack({ id, h, keys: [{ t: 0, x, y, pose: 'stand' }] }).at(0);
const overlap = checkBlocking([mk('A', 800), mk('B', 880)]);
ok('blocking phat hien overlap', !overlap.ok && overlap.violations.some((v) => v.type === 'overlap'));
const close = checkBlocking([mk('A', 700), mk('B', 935)]); // dx=235 > bbox w=221 (khong cham) nhung < minDist 0.55*460=253
ok('blocking phat hien too_close', close.violations.some((v) => v.type === 'too_close' && !close.violations.some((v) => v.type === 'overlap')),
  JSON.stringify(close.violations.map((v) => v.type)));
const aState = mk('A', 800);
const overFace = checkBlocking([aState], { nodes: [{ id: 'portrait-node', box: { x: aState.faceBox.x + 10, y: aState.faceBox.y + 10, w: 200, h: 160 } }] });
ok('blocking phat hien graphic_over_face', overFace.violations.some((v) => v.type === 'graphic_over_face' && v.b === 'portrait-node'));
const outSafe = checkBlocking([mk('A', 60)]);
ok('blocking phat hien out_of_safe', outSafe.violations.some((v) => v.type === 'out_of_safe' && v.sides.includes('left')));
const clean = checkBlocking([mk('A', 500), mk('B', 1200)], { nodes: [{ id: 'map-node', box: { x: 1450, y: 120, w: 340, h: 240 } }] });
ok('blocking sach khi bo cuc dung', clean.ok, JSON.stringify(clean.violations));
const separated = separateActors([mk('A', 800), mk('B', 880)]);
ok('separateActors day du minDist', Math.abs(separated[1].x - separated[0].x) >= 253 - 1,
  `dx=${Math.abs(separated[1].x - separated[0].x).toFixed(0)}`);
ok('safeZoneFor 1920x1080', safeZoneFor().x === 96 && safeZoneFor().w === 1728);

// 5. Action library: du 11 action, state hop le, grip dung cho action cam dao cu
ok('du 11 action', ACTION_NAMES.length === 11, ACTION_NAMES.join(','));
for (const name of ACTION_NAMES) {
  const s = ACTIONS[name]({ seed: 2 });
  for (const t of [0, s.duration / 2, s.duration]) {
    const st = s.at(t);
    assert.ok([st.x, st.y, st.h, ...st.armsAng].every(Number.isFinite), `${name}@${t} state khong hop le`);
    assert.ok(st.faceBox && st.bbox && st.handR && st.handL, `${name}@${t} thieu hinh hoc`);
  }
  console.log(`ok ${++n} - action ${name} duration=${s.duration.toFixed(2)}s state hop le o 0/giua/cuoi`);
}
const enterEnd = actionState('enter', { side: 'left', to: [620, 950] }, 99);
ok('enter ket thuc dung diem den', near(enterEnd.x, 620, 1) && enterEnd.walkMode === null);
ok('sit_read pose sit + prop book', (() => { const s = actionState('sit_read', {}, 1); return s.pose === 'sit' && s.prop.kind === 'book'; })());
const writeS = actionState('write', {}, 1.3);
ok('write tay phai cam but (grip=handR)', Math.hypot(writeS.handR[0] - writeS.prop.grip[0], writeS.handR[1] - writeS.prop.grip[1]) < 1);
const hammerStrike = ACTIONS.hammer({ period: 0.8 }).at(0.8 * 0.58); // cuoi nhip dap
ok('hammer cham de o nhip dap', hammerStrike.prop.strike || hammerStrike.prop.raise < 0.05,
  `raise=${hammerStrike.prop.raise.toFixed(3)} gripY=${hammerStrike.prop.grip[1].toFixed(0)} anvilY=${hammerStrike.prop.anvil[1].toFixed(0)}`);
const pull0 = ACTIONS.pull_map({}).at(0), pull1 = ACTIONS.pull_map({}).at(2.25);
ok('pull_map mep ban do di chuyen + tay bam mep', pull1.prop.grip[0] > pull0.prop.grip[0] + 150 && pull1.prop.reachable !== false
  && Math.abs(pull1.handR[0] - pull1.prop.grip[0]) < 2, `edge ${pull0.prop.grip[0].toFixed(0)} -> ${pull1.prop.grip[0].toFixed(0)}`);
const pointS = actionState('point_board', { board: [1010, 640] }, 1.2);
ok('point_board tay toi diem bang', Math.hypot(pointS.handR[0] - 1010, pointS.handR[1] - 640) < 12,
  `hand=${pointS.handR.map((v) => v.toFixed(0))}`);
const pair = handshakePair({});
const [ha, hb] = pair.at(pair.duration * 0.85);
ok('handshakePair hai tay gap nhau', Math.hypot(ha.handR[0] - hb.handR[0], ha.handR[1] - hb.handR[1]) < 2,
  `A=${ha.handR.map((v) => v.toFixed(0))} B=${hb.handR.map((v) => v.toFixed(0))}`);
const crowd = ACTIONS.crowd_react({ seed: 1 });
const crowdYs = crowd.sample(1 / 24).map((s) => s.y);
ok('crowd_react nhay len (y thay doi)', Math.max(...crowdYs) - Math.min(...crowdYs) > 12);
const vote = actionState('vote_raise', {}, 2.4);
ok('vote_raise tay phai gio cao', vote.armsAng[2] > 140, `rsh=${vote.armsAng[2].toFixed(0)}`);
const debateM = ACTIONS.debate({}).measure();
ok('debate pose diversity >= 3 + co noi', debateM.poseDiversity >= 3 && debateM.talkTime > 1,
  `poses=${debateM.poses.join('/')} talk=${debateM.talkTime.toFixed(1)}s`);

// 6. measureMotion + drawActor tuong thich soldier()
const m = measureMotion(walk);
ok('measureMotion displacement/pose diversity', m.displacement === 800 && m.poseDiversity >= 3 && m.movingRatio > 0.4,
  `disp=${m.displacement} poses=${m.poses.join('/')} moving=${(m.movingRatio * 100).toFixed(0)}%`);
let captured = null;
const fakeSoldier = (g, x, y, h, o) => { captured = { x, y, h, o }; return { head: [x, y - h * 0.78], R: h * 0.19 }; };
drawActor(null, wMid, fakeSoldier, { preset: 'lincolnYoung' });
ok('drawActor truyen walkMode side + walkPhase cho soldier',
  captured.o.walkMode === 'side' && near(captured.o.walkPhase, wMid.walkPhase, 1e-9) && captured.o.armsAng.length === 4 && captured.h === 460);
drawActor(null, writeS, fakeSoldier);
ok('drawActor khoa swing khi co grip', captured.o.noSwing === true);

console.log(`\nPASS ${n}/${n} — actor-track engine OK`);
