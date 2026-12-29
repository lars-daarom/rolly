const nl = (navigator.language || 'en').toLowerCase().startsWith('nl');
const T = {
  play: ['Play', 'Spelen'], again: ['Play again', 'Nog een keer'], menu: ['Menu', 'Menu'], resume: ['Resume', 'Verder'], paused: ['Paused', 'Pauze'], quit: ['Stop game', 'Stoppen'],
  best: ['Best', 'Record'], score: ['Score', 'Score'], garden: ['Garden', 'Tuin'], over: ['The garden is asleep', 'De tuin slaapt'], newbest: ['New record!', 'Nieuw record!'],
  music: ['Music', 'Muziek'], sound: ['Sound', 'Geluid'], how: ['How to play', 'Uitleg'], scores: ['Top five', 'Top vijf'], close: ['Close', 'Sluiten'], none: ['Your first score will be here.', 'Hier komt je eerste score.'],
  install: ['Add to home screen', 'Zet op beginscherm'],
  inst1: ['Open this page in Safari and tap the share button.', 'Open deze pagina in Safari en tik op de deelknop.'], inst2: ['Choose Add to Home Screen.', 'Kies Zet op beginscherm.'], inst3: ['Start Rolly from the new icon. It also works offline.', 'Start Rolly via het nieuwe icoon. Dat werkt ook offline.'],
  how1: ['Tap left or right for the flippers.', 'Tik links of rechts voor de flippers.'], how2: ['Hold and release to launch Rolly. Release in the yellow zone for a bonus.', 'Houd vast en laat los om Rolly te lanceren. Laat los in het gele vak voor een bonus.'], how3: ['Follow the lights to finish four tasks. Then Bufo the toad wakes up.', 'Volg de lampjes en doe vier taken. Dan wordt Bufo de pad wakker.'], how4: ['Shoot Rolly into Bufo\'s mouth until he gives up.', 'Schiet Rolly in Bufo\'s bek tot hij opgeeft.'],
  hold: ['Hold, then release', 'Vasthouden en loslaten'], flip: ['Tap left and right', 'Tik links en rechts'], rotate: ['Rolly only plays upright', 'Rolly speel je rechtop'], rotate2: ['Turn your device back.', 'Draai je scherm terug.'],
  bugs: ['Wake the ladybirds', 'Wek de lieveheersbeestjes'], mush: ['Bounce on the mushrooms', 'Stuiter op de paddenstoelen'], pipe: ['Shoot up the rain pipe', 'Schiet door de regenpijp'], spin: ['Spin the dragonfly', 'Laat de libel draaien'], boss: ['Shoot into Bufo\'s mouth', 'Schiet in Bufo\'s bek'],
  done: ['Task done', 'Taak klaar'], awake: ['Bufo is awake!', 'Bufo is wakker!'], beaten: ['Bufo gives up!', 'Bufo geeft op!'], multi: ['Three Rollys!', 'Drie Rolly\'s!'], saved: ['Saved!', 'Gered!'], kicked: ['Snail kick!', 'Slakkentrap!'], skill: ['Perfect launch', 'Perfecte lancering'], orbit: ['Full circle', 'Rondje tuin'], extra: ['Extra ball', 'Extra bal'], last: ['Last ball', 'Laatste bal'],
  w0: ['Golden hour', 'Gouden uur'], w1: ['Night shift', 'Nachtdienst'], w2: ['First light', 'Ochtendgloren'], w3: ['High noon', 'Volle zon'], loading: ['Waking the garden', 'De tuin wordt wakker'], nogl: ['This device cannot show the 3D garden. Try a recent Safari or Chrome.', 'Dit apparaat kan de 3D-tuin niet tonen. Probeer een recente Safari of Chrome.'],
};
export const t = k => T[k] ? T[k][nl ? 1 : 0] : k;
export const fmt = n => Math.round(n).toLocaleString(nl ? 'nl-NL' : 'en-US');
export const lang = nl ? 'nl' : 'en';
